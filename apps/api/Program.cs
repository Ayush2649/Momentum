using System.Net;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Momentum.Api.Data;
using Momentum.Api.Features;
using Momentum.Api.Operations;

if (!OperatingSystem.IsWindows()) throw new PlatformNotSupportedException("Local encrypted backups require Windows; configure managed key storage for hosted deployment.");
var builder = WebApplication.CreateBuilder(args);
var operation = args.FirstOrDefault(a => a.StartsWith("--admin-"));
if (!builder.Environment.IsDevelopment())
    throw new InvalidOperationException("Hosted deployment remains gated on managed secrets, HTTPS configuration, and off-device recovery.");
builder.WebHost.UseUrls(builder.Configuration["LocalUrl"] ?? "http://127.0.0.1:5099");
builder.Services.AddProblemDetails();
builder.Services.AddDbContext<MomentumDb>(options => options.UseSqlServer(builder.Configuration.GetConnectionString("Momentum") ??
    @"Server=(localdb)\MSSQLLocalDB;Database=MomentumDevelopment;Integrated Security=true;TrustServerCertificate=true"));
builder.Services.AddIdentity<IdentityUser, IdentityRole>(options =>
{
    options.User.RequireUniqueEmail = true;
    options.Password.RequiredLength = 12;
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequireUppercase = false;
    options.Password.RequireLowercase = false;
    options.Password.RequireDigit = false;
    options.Lockout.MaxFailedAccessAttempts = 5;
    options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
}).AddEntityFrameworkStores<MomentumDb>().AddDefaultTokenProviders();
builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.Name = "Momentum.Session";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Strict;
    options.Cookie.SecurePolicy = builder.Environment.IsDevelopment() ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always;
    options.ExpireTimeSpan = TimeSpan.FromHours(8);
    options.SlidingExpiration = false;
    options.Events.OnRedirectToLogin = c => { c.Response.StatusCode = 401; return Task.CompletedTask; };
    options.Events.OnRedirectToAccessDenied = c => { c.Response.StatusCode = 403; return Task.CompletedTask; };
});
builder.Services.Configure<SecurityStampValidatorOptions>(o => o.ValidationInterval = TimeSpan.Zero);
builder.Services.AddAuthorization();
builder.Services.AddAntiforgery(o => { o.HeaderName = "X-CSRF-TOKEN"; o.Cookie.Name = "Momentum.Antiforgery"; o.Cookie.SameSite = SameSiteMode.Strict; });
var privateRoot = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Momentum");
Backup.PrivateDirectory(privateRoot);
Backup.PrivateDirectory(Path.Combine(privateRoot, "Keys"));
builder.Services.AddDataProtection().SetApplicationName("Momentum")
    .PersistKeysToFileSystem(new DirectoryInfo(Path.Combine(privateRoot, "Keys"))).ProtectKeysWithDpapi();
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = 429;
    options.AddPolicy("login", context => RateLimitPartition.GetFixedWindowLimiter(
        context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 20, Window = TimeSpan.FromMinutes(1), QueueLimit = 0 }));
});
var app = builder.Build();
if (operation is not null)
{
    using var scope = app.Services.CreateScope();
    await Admin.Run(operation, scope.ServiceProvider, builder.Configuration, privateRoot);
    return;
}
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<MomentumDb>();
    if ((await db.Database.GetPendingMigrationsAsync()).Any())
        throw new InvalidOperationException("Run --admin-migrate before starting the API. Existing data will be preserved.");
}
app.UseExceptionHandler(new ExceptionHandlerOptions
{
    // Minimal API binding failures are client errors even when Development throws them.
    StatusCodeSelector = exception => exception is BadHttpRequestException request
        ? request.StatusCode : StatusCodes.Status500InternalServerError
});
app.Use(async (context, next) =>
{
    if (context.Connection.RemoteIpAddress is not { } ip || !IPAddress.IsLoopback(ip) ||
        context.Request.Host.Host is not ("localhost" or "127.0.0.1"))
    { context.Response.StatusCode = 403; return; }
    context.Response.Headers.CacheControl = "no-store";
    context.Response.Headers["X-Content-Type-Options"] = "nosniff";
    await next();
});
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.Use(async (context, next) =>
{
    if (HttpMethods.IsPost(context.Request.Method) || HttpMethods.IsPut(context.Request.Method) || HttpMethods.IsDelete(context.Request.Method))
    {
        try { await context.RequestServices.GetRequiredService<IAntiforgery>().ValidateRequestAsync(context); }
        catch (AntiforgeryValidationException) { context.Response.StatusCode = 400; await context.Response.WriteAsJsonAsync(new { message = "Refresh your session and retry." }); return; }
    }
    await next();
});
app.MapGet("/api/health", () => new { status = "ok", mode = "local-development" }).AllowAnonymous();
app.MapAuthentication();
app.MapDays();
app.Run();
