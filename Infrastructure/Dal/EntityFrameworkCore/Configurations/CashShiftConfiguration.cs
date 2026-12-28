using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CrmPridnestrovye.Dal.EntityFrameworkCore.Configurations;

public class CashShiftConfiguration : IEntityTypeConfiguration<CashShift>
{
    public void Configure(EntityTypeBuilder<CashShift> builder)
    {
        builder.ToTable("CashShifts");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.OpenedByName).HasMaxLength(150).IsRequired();
        builder.Property(x => x.ClosedByName).HasMaxLength(150);
        builder.Property(x => x.OpeningFloat).HasPrecision(18, 2);
        builder.Property(x => x.CashSalesTotal).HasPrecision(18, 2);
        builder.Property(x => x.CardSalesTotal).HasPrecision(18, 2);
        builder.Property(x => x.CashRefundsTotal).HasPrecision(18, 2);
        builder.Property(x => x.CardRefundsTotal).HasPrecision(18, 2);

        builder.HasOne(x => x.Register)
            .WithMany()
            .HasForeignKey(x => x.RegisterId)
            .OnDelete(DeleteBehavior.Restrict);

        // Enforce at database level: at most one Open shift (Status == 0) per cash register.
        builder.HasIndex(x => x.RegisterId)
            .IsUnique()
            .HasFilter("\"Status\" = 0");

        builder.HasIndex(x => new { x.CompanyId, x.OpenedAtUtc });
    }
}
