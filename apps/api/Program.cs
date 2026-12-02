using Microsoft.EntityFrameworkCore;
using System.Net;
var builder = WebApplication.CreateBuilder(args);
if (!builder.Environment.IsDevelopment()) throw new InvalidOperationException("Production requires the identity milestone.");
builder.WebHost.UseUrls(builder.Configuration["LocalUrl"] ?? "http://127.0.0.1:5099");
builder.Services.AddProblemDetails();
builder.Services.AddDbContext<MomentumDb>(o => o.UseSqlServer(builder.Configuration.GetConnectionString("Momentum") ?? @"Server=(localdb)\MSSQLLocalDB;Database=MomentumDevelopment;Integrated Security=true;TrustServerCertificate=true"));
var app = builder.Build();
app.UseExceptionHandler();
app.Use(async (c, next) => {
 if (c.Connection.RemoteIpAddress is not {} ip || !IPAddress.IsLoopback(ip) || c.Request.Host.Host is not ("localhost" or "127.0.0.1") || (c.Request.Method != "GET" && c.Request.Headers["X-Momentum-Client"] != "web")) { c.Response.StatusCode = 403; return; }
 c.Response.Headers.CacheControl = "no-store"; await next();
});
app.MapGet("/api/health", () => new { status = "ok", mode = "local-development" });
app.MapGet("/api/days/{year:int}", async (int year, MomentumDb db) =>
 year is < 1900 or > 2200 ? Results.BadRequest() : Results.Ok(await db.Days.AsNoTracking().Where(d => d.Date.Year == year).OrderBy(d => d.Date).ToListAsync()));
app.MapPut("/api/days/{date}", async (DateOnly date, DayInput input, MomentumDb db) => {
 if (date.Year is < 1900 or > 2200 || input.Reflection is null || input.Reflection.Length != 8 || input.Reflection.Any(x => x is null || x.Length > 10000) || input.Module is not ("personal" or "bit-by-bit" or "teliorhythm" or "growth")) return Results.BadRequest();
 TimeZoneInfo zone;
 try { zone = TimeZoneInfo.FindSystemTimeZoneById(input.Timezone); } catch (Exception e) when (e is TimeZoneNotFoundException or InvalidTimeZoneException or ArgumentException) { return Results.BadRequest(); }
 var today = DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, zone).DateTime);
 if (date > today && input.Reflection.Any(x => !string.IsNullOrWhiteSpace(x))) return Results.BadRequest();
 var day = await db.Days.FindAsync(date);
 if ((day?.Version ?? 0) != input.Version) return Results.Conflict();
 if (day is null) { day = new DayRecord { Date = date }; db.Days.Add(day); }
 day.Rest = input.Rest; day.Reflection = input.Reflection; day.Module = input.Module; day.Version++;
 try { await db.SaveChangesAsync(); } catch (DbUpdateException) { return Results.Conflict(); }
 return Results.Ok(day);
});
using (var scope = app.Services.CreateScope()) await scope.ServiceProvider.GetRequiredService<MomentumDb>().Database.EnsureCreatedAsync();
app.Run();
public sealed class DayRecord {
 public DateOnly Date { get; set; }
 public bool Rest { get; set; }
 public string Module { get; set; } = "personal";
 public string[] Reflection { get; set; } = [];
 public int Version { get; set; }
}
public sealed record DayInput(bool Rest, string Module, string[] Reflection, int Version, string Timezone);
public sealed class MomentumDb(DbContextOptions<MomentumDb> options) : DbContext(options) {
 public DbSet<DayRecord> Days => Set<DayRecord>();
 protected override void OnModelCreating(ModelBuilder m) {
 m.Entity<DayRecord>().HasKey(d => d.Date);
 m.Entity<DayRecord>().Property(d => d.Version).IsConcurrencyToken();
 m.Entity<DayRecord>().Property(d => d.Module).HasMaxLength(40);
 }
}

