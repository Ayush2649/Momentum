using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Identity;
using System.Security.Claims;

namespace Momentum.Api.Features;

public sealed record LoginInput(string Email, string Password);
public sealed record PasswordInput(string CurrentPassword, string NewPassword);
public static class Authentication
{
    public static void MapAuthentication(this WebApplication app)
    {
        app.MapGet("/api/auth/csrf", (HttpContext context, IAntiforgery antiforgery) =>
            Results.Ok(new { token = antiforgery.GetAndStoreTokens(context).RequestToken })).AllowAnonymous();
        app.MapPost("/api/auth/register", async (LoginInput input, UserManager<IdentityUser> users) =>
        {
            var email = input.Email?.Trim();
            if (string.IsNullOrEmpty(email) || email.Length > 256 ||
                !new System.ComponentModel.DataAnnotations.EmailAddressAttribute().IsValid(email) ||
                string.IsNullOrEmpty(input.Password) || input.Password.Length is < 12 or > 256)
                return Results.BadRequest(new { message = "Enter a valid email and a password between 12 and 256 characters." });
            // Identity hashes the password. New accounts never inherit another owner's or legacy records.
            var result = await users.CreateAsync(new IdentityUser { UserName = email, Email = email }, input.Password);
            if (!result.Succeeded)
                return Results.BadRequest(new { message = "Unable to create this account. Check your details or sign in if you already have an account." });
            return Results.Json(new { message = "Account created. You can now sign in." }, statusCode: 201);
        }).AllowAnonymous().RequireRateLimiting("login");
        app.MapPost("/api/auth/login", async (LoginInput input, UserManager<IdentityUser> users, SignInManager<IdentityUser> signIn) =>
        {
            if (string.IsNullOrWhiteSpace(input.Email) || input.Email.Length > 256 || string.IsNullOrEmpty(input.Password) || input.Password.Length > 256)
                return Results.BadRequest(new { message = "Enter a valid email and password." });
            var user = await users.FindByEmailAsync(input.Email);
            if (user is null)
            {
                // Perform password hashing work even for unknown accounts.
                new PasswordHasher<IdentityUser>().HashPassword(new IdentityUser(), input.Password);
                return Results.Json(new { message = "Unable to sign in. Check your details or try again later." }, statusCode: 401);
            }
            var result = await signIn.PasswordSignInAsync(user, input.Password, false, lockoutOnFailure: true);
            return result.Succeeded ? Results.Ok(new { email = user.Email }) :
                Results.Json(new { message = "Unable to sign in. Check your details or try again later." }, statusCode: 401);
        }).AllowAnonymous().RequireRateLimiting("login");
        app.MapGet("/api/auth/me", (ClaimsPrincipal user) =>
            Results.Ok(new { email = user.FindFirstValue(ClaimTypes.Email) ?? user.Identity?.Name })).RequireAuthorization();
        app.MapPost("/api/auth/logout", async (SignInManager<IdentityUser> signIn) =>
        { await signIn.SignOutAsync(); return Results.NoContent(); }).RequireAuthorization();
        app.MapPost("/api/auth/revoke-sessions", async (ClaimsPrincipal principal, UserManager<IdentityUser> users, SignInManager<IdentityUser> signIn) =>
        {
            var user = await users.GetUserAsync(principal);
            if (user is null) return Results.Unauthorized();
            await users.UpdateSecurityStampAsync(user);
            await signIn.SignOutAsync();
            return Results.NoContent();
        }).RequireAuthorization();
        app.MapPost("/api/auth/password", async (PasswordInput input, ClaimsPrincipal principal, UserManager<IdentityUser> users, SignInManager<IdentityUser> signIn) =>
        {
            if (string.IsNullOrEmpty(input.NewPassword) || input.NewPassword.Length > 256 || string.IsNullOrEmpty(input.CurrentPassword) || input.CurrentPassword.Length > 256)
                return Results.BadRequest(new { message = "Check the password fields." });
            var user = await users.GetUserAsync(principal);
            if (user is null) return Results.Unauthorized();
            var result = await users.ChangePasswordAsync(user, input.CurrentPassword, input.NewPassword);
            if (!result.Succeeded) return Results.BadRequest(new { message = "Password change failed. Check your current password and use at least 12 characters." });
            await signIn.SignOutAsync(); // All old cookies fail security-stamp validation.
            return Results.NoContent();
        }).RequireAuthorization().RequireRateLimiting("login");
    }
}
