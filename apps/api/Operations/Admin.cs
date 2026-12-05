using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Momentum.Api.Data;

namespace Momentum.Api.Operations;

public static class Admin
{
    public static async Task Run(string operation, IServiceProvider services, IConfiguration config, string root)
    {
        var db = services.GetRequiredService<MomentumDb>();
        var connection = db.Database.GetConnectionString()!;
        var protection = services.GetRequiredService<IDataProtectionProvider>();
        var folder = config["Admin:BackupDirectory"] ?? Path.Combine(root, "Backups");
        switch (operation)
        {
            case "--admin-migrate":
                if (await db.Database.CanConnectAsync())
                    Console.WriteLine("Pre-migration encrypted backup: " + await Backup.Create(connection, folder, protection));
                await db.Database.MigrateAsync();
                Console.WriteLine("Migrations applied. LegacyDays, if present, remains quarantined until an explicit claim.");
                break;
            case "--admin-backup":
                Console.WriteLine(await Backup.Create(connection, folder, protection));
                break;
            case "--admin-restore":
                await Backup.Restore(connection, Required(config, "Admin:BackupFile"), Required(config, "Admin:RestoreDatabase"),
                    Path.Combine(root, "Restore"), protection);
                Console.WriteLine("Isolated restore and DBCC CHECKDB completed.");
                break;
            case "--admin-create-user":
            case "--admin-reset-password":
                var users = services.GetRequiredService<UserManager<IdentityUser>>();
                Console.Write("Account email: ");
                var email = Console.ReadLine()?.Trim();
                if (string.IsNullOrEmpty(email) || email.Length > 256 || !new System.ComponentModel.DataAnnotations.EmailAddressAttribute().IsValid(email))
                    throw new InvalidOperationException("Valid email required.");
                Console.Write("Password (at least 12 characters): ");
                var password = ReadPassword();
                if (password.Length > 256) throw new InvalidOperationException("Password must not exceed 256 characters.");
                IdentityResult result;
                if (operation == "--admin-create-user")
                    result = await users.CreateAsync(new IdentityUser { UserName = email, Email = email }, password);
                else
                {
                    var user = await users.FindByEmailAsync(email) ?? throw new InvalidOperationException("Account not found.");
                    result = await users.ResetPasswordAsync(user, await users.GeneratePasswordResetTokenAsync(user), password);
                    if (result.Succeeded) { await users.SetLockoutEndDateAsync(user, null); await users.ResetAccessFailedCountAsync(user); }
                }
                if (!result.Succeeded) throw new InvalidOperationException(string.Join("; ", result.Errors.Select(e => e.Description)));
                Console.WriteLine("Account operation completed. Existing sessions are invalid after a password reset.");
                break;
            case "--admin-claim-legacy":
                var owner = await services.GetRequiredService<UserManager<IdentityUser>>().FindByEmailAsync(Required(config, "Admin:OwnerEmail"))
                    ?? throw new InvalidOperationException("Create the owner account first.");
                Console.WriteLine("Pre-claim encrypted backup: " + await Backup.Create(connection, folder, protection));
                // A transaction copies only after ownership is explicitly selected, then clears the quarantine.
                await using (var transaction = await db.Database.BeginTransactionAsync())
                {
                    await db.Database.ExecuteSqlInterpolatedAsync($"""
                        INSERT INTO Days (OwnerId, Date, Rest, Module, Reflection, Version)
                        SELECT {owner.Id}, Date, Rest, Module, Reflection, Version FROM LegacyDays;
                        DELETE FROM LegacyDays;
                        """);
                    await transaction.CommitAsync();
                }
                Console.WriteLine("Legacy records assigned to the selected account.");
                break;
            default: throw new InvalidOperationException("Unknown admin operation.");
        }
    }
    private static string Required(IConfiguration config, string key) =>
        config[key] ?? throw new InvalidOperationException("Missing configuration: " + key);
    private static string ReadPassword()
    {
        if (Console.IsInputRedirected) return Console.ReadLine() ?? "";
        var value = new System.Text.StringBuilder();
        while (true)
        {
            var key = Console.ReadKey(true);
            if (key.Key == ConsoleKey.Enter) { Console.WriteLine(); return value.ToString(); }
            if (key.Key == ConsoleKey.Backspace) { if (value.Length > 0) value.Length--; }
            else if (!char.IsControl(key.KeyChar) && value.Length < 256) value.Append(key.KeyChar);
        }
    }
}
