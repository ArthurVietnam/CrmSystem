using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CrmPridnestrovye.Dal.EntityFrameworkCore.Configurations;

public class CashRefundConfiguration : IEntityTypeConfiguration<CashRefund>
{
    public void Configure(EntityTypeBuilder<CashRefund> builder)
    {
        builder.ToTable("CashRefunds");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Amount).HasPrecision(18, 2);
        builder.Property(x => x.Reason).HasMaxLength(300).IsRequired();
        builder.Property(x => x.CreatedByName).HasMaxLength(150).IsRequired();
        builder.Property(x => x.CreatedAtUtc).IsRequired();

        builder.HasMany(x => x.Items)
            .WithOne(i => i.Refund)
            .HasForeignKey(i => i.RefundId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(x => new { x.CompanyId, x.ShiftId });
        builder.HasIndex(x => x.OrderId);
        builder.HasIndex(x => x.AppointmentId);
    }
}

public class CashRefundItemConfiguration : IEntityTypeConfiguration<CashRefundItem>
{
    public void Configure(EntityTypeBuilder<CashRefundItem> builder)
    {
        builder.ToTable("CashRefundItems");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.ServiceNameSnapshot).HasMaxLength(200).IsRequired();
        builder.Property(x => x.UnitPrice).HasPrecision(18, 2);
        builder.Property(x => x.Amount).HasPrecision(18, 2);
    }
}
