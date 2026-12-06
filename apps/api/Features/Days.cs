using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using Momentum.Api.Data;

namespace Momentum.Api.Features;

public sealed record DayInput(bool Rest, string Module, string[] Reflection, int Version, string Timezone);
public sealed record DayView(DateOnly Date, bool Rest, string Module, string[] Reflection, int Version);

public static class Days
{
    public static void MapDays(this WebApplication app)
    {
        var group = app.MapGroup("/api/days").RequireAuthorization();
        group.MapGet("/{year:int}", async (int year, ClaimsPrincipal user, MomentumDb db) =>
        {
            if (year is < 1900 or > 2200) return Results.BadRequest();
            var owner = user.FindFirstValue(ClaimTypes.NameIdentifier)!;
            return Results.Ok(await db.Days.AsNoTracking().Where(d => d.OwnerId == owner && d.Date.Year == year)
                .OrderBy(d => d.Date).Select(d => new DayView(d.Date, d.Rest, d.Module, d.Reflection, d.Version)).ToListAsync());
        });
        group.MapPut("/{date}", async (DateOnly date, DayInput input, ClaimsPrincipal user, MomentumDb db) =>
        {
            if (date.Year is < 1900 or > 2200 || input.Reflection is null || input.Reflection.Length != 8 ||
                input.Reflection.Any(x => x is null || x.Length > 10000) ||
                input.Module is not ("personal" or "bit-by-bit" or "teliorhythm" or "teleotales" or "growth")) return Results.BadRequest();
            TimeZoneInfo zone;
            try { zone = TimeZoneInfo.FindSystemTimeZoneById(input.Timezone); }
            catch (Exception e) when (e is TimeZoneNotFoundException or InvalidTimeZoneException or ArgumentException)
            { return Results.BadRequest(); }
            var today = DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, zone).DateTime);
            if (date > today && input.Reflection.Any(x => !string.IsNullOrWhiteSpace(x))) return Results.BadRequest();
            // Identity comes exclusively from the verified session, never a client field or URL.
            var owner = user.FindFirstValue(ClaimTypes.NameIdentifier)!;
            var day = await db.Days.FindAsync(owner, date);
            if ((day?.Version ?? 0) != input.Version) return Results.Conflict();
            if (day is null) { day = new DayRecord { OwnerId = owner, Date = date }; db.Days.Add(day); }
            day.Rest = input.Rest; day.Reflection = input.Reflection; day.Module = input.Module; day.Version++;
            try { await db.SaveChangesAsync(); }
            catch (DbUpdateException) { return Results.Conflict(); }
            return Results.Ok(new DayView(day.Date, day.Rest, day.Module, day.Reflection, day.Version));
        });
    }
}
