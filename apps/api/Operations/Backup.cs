using System.Security.AccessControl;
using System.Security.Principal;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.Data.SqlClient;

namespace Momentum.Api.Operations;

public static class Backup
{
    private static string Quote(string value) => "'" + value.Replace("'", "''") + "'";
    private static string Identifier(string value) => "[" + value.Replace("]", "]]") + "]";
    public static void PrivateDirectory(string path)
    {
        Directory.CreateDirectory(path);
        if (!OperatingSystem.IsWindows()) throw new PlatformNotSupportedException("Local backup encryption currently requires Windows.");
        var security = new DirectorySecurity();
        security.SetAccessRuleProtection(true, false);
        security.AddAccessRule(new FileSystemAccessRule(WindowsIdentity.GetCurrent().User!,
            FileSystemRights.FullControl, InheritanceFlags.ContainerInherit | InheritanceFlags.ObjectInherit,
            PropagationFlags.None, AccessControlType.Allow));
        new DirectoryInfo(path).SetAccessControl(security);
    }
    public static async Task Execute(string connection, string sql)
    {
        await using var conn = new SqlConnection(connection);
        await conn.OpenAsync();
        await using var command = new SqlCommand(sql, conn) { CommandTimeout = 300 };
        await command.ExecuteNonQueryAsync();
    }
    public static async Task<string> Create(string connection, string folder, IDataProtectionProvider protection)
    {
        PrivateDirectory(folder);
        var database = new SqlConnectionStringBuilder(connection).InitialCatalog;
        if (string.IsNullOrEmpty(database)) throw new InvalidOperationException("A database must be specified.");
        var stem = Path.Combine(folder, database + "-" + DateTime.UtcNow.ToString("yyyyMMdd-HHmmss") + "-" + Guid.NewGuid().ToString("N"));
        var raw = stem + ".bak";
        var encrypted = stem + ".mbackup";
        var temporary = encrypted + ".partial";
        try
        {
            await Execute(connection, $"BACKUP DATABASE {Identifier(database)} TO DISK={Quote(raw)} WITH COPY_ONLY, CHECKSUM;");
            await Execute(connection, $"RESTORE VERIFYONLY FROM DISK={Quote(raw)} WITH CHECKSUM;");
            var bytes = await File.ReadAllBytesAsync(raw);
            try { await File.WriteAllBytesAsync(temporary, protection.CreateProtector("Momentum.DatabaseBackup.v1").Protect(bytes)); }
            finally { System.Security.Cryptography.CryptographicOperations.ZeroMemory(bytes); }
            File.Move(temporary, encrypted);
            return encrypted;
        }
        finally { if (File.Exists(raw)) File.Delete(raw); if (File.Exists(temporary)) File.Delete(temporary); }
    }
    public static async Task Restore(string connection, string backup, string target, string folder, IDataProtectionProvider protection)
    {
        if (!System.Text.RegularExpressions.Regex.IsMatch(target, "^MomentumRestore_[A-Za-z0-9_]{1,60}$"))
            throw new InvalidOperationException("Restore targets must start with MomentumRestore_. Live databases cannot be overwritten.");
        PrivateDirectory(folder);
        var raw = Path.Combine(folder, Guid.NewGuid().ToString("N") + ".bak");
        var master = new SqlConnectionStringBuilder(connection) { InitialCatalog = "master" }.ConnectionString;
        try
        {
            var bytes = protection.CreateProtector("Momentum.DatabaseBackup.v1").Unprotect(await File.ReadAllBytesAsync(backup));
            try { await File.WriteAllBytesAsync(raw, bytes); }
            finally { System.Security.Cryptography.CryptographicOperations.ZeroMemory(bytes); }
            await using var conn = new SqlConnection(master);
            await conn.OpenAsync();
            await using (var exists = new SqlCommand("SELECT DB_ID(@name)", conn))
            {
                exists.Parameters.AddWithValue("@name", target);
                if (await exists.ExecuteScalarAsync() is not DBNull) throw new InvalidOperationException("Restore target already exists. No data was overwritten.");
            }
            var moves = new List<string>();
            await using (var list = new SqlCommand($"RESTORE FILELISTONLY FROM DISK={Quote(raw)}", conn))
            await using (var reader = await list.ExecuteReaderAsync())
            {
                while (await reader.ReadAsync())
                {
                    var logical = reader.GetString(reader.GetOrdinal("LogicalName"));
                    var type = reader.GetString(reader.GetOrdinal("Type"));
                    var file = Path.Combine(folder, target + "-" + moves.Count + (type == "L" ? ".ldf" : ".mdf"));
                    moves.Add($"MOVE {Quote(logical)} TO {Quote(file)}");
                }
            }
            await Execute(master, $"RESTORE DATABASE {Identifier(target)} FROM DISK={Quote(raw)} WITH CHECKSUM, {string.Join(", ", moves)};");
            await Execute(master, $"DBCC CHECKDB ({Identifier(target)}) WITH NO_INFOMSGS;");
        }
        finally { if (File.Exists(raw)) File.Delete(raw); }
    }
}
