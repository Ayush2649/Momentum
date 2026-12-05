using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Momentum.Api.Data;

public sealed class DayRecord
{
    public string OwnerId { get; set; } = "";
    public DateOnly Date { get; set; }
    public bool Rest { get; set; }
    public string Module { get; set; } = "personal";
    public string[] Reflection { get; set; } = [];
    public int Version { get; set; }
}

public sealed class MomentumDb(DbContextOptions<MomentumDb> options) : IdentityDbContext<IdentityUser>(options)
{
    public DbSet<DayRecord> Days => Set<DayRecord>();
    protected override void OnModelCreating(ModelBuilder model)
    {
        base.OnModelCreating(model);
        model.Entity<DayRecord>().HasKey(d => new { d.OwnerId, d.Date });
        model.Entity<DayRecord>().Property(d => d.Version).IsConcurrencyToken();
        model.Entity<DayRecord>().Property(d => d.Module).HasMaxLength(40);
        model.Entity<DayRecord>().HasOne<IdentityUser>().WithMany().HasForeignKey(d => d.OwnerId).OnDelete(DeleteBehavior.Restrict);
    }
}
public sealed class DesignFactory : IDesignTimeDbContextFactory<MomentumDb>
{
    public MomentumDb CreateDbContext(string[] args) => new(new DbContextOptionsBuilder<MomentumDb>()
        .UseSqlServer(Environment.GetEnvironmentVariable("ConnectionStrings__Momentum") ??
            @"Server=(localdb)\MSSQLLocalDB;Database=MomentumDevelopment;Integrated Security=true;TrustServerCertificate=true").Options);
}
