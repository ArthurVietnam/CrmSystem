using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CrmPridnestrovye.Dal.EntityFrameworkCore.Configurations;

public class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder.HasKey(x => x.Id);
        
        builder.HasOne(x => x.Company)
            .WithMany(c => c.Orders)
            .HasForeignKey(x => x.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);
            
        builder.HasOne(x => x.Client)
            .WithMany(c => c.Orders)
            .HasForeignKey(x => x.ClientId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.Property(x => x.PaymentStatus).HasDefaultValue(Shared.Enums.PaymentStatus.Unpaid);
        builder.Property(x => x.CashAmount).HasPrecision(18, 2);
        builder.Property(x => x.CardAmount).HasPrecision(18, 2);
        builder.Property(x => x.CashTendered).HasPrecision(18, 2);
        builder.Property(x => x.ChangeDue).HasPrecision(18, 2);
        builder.Property(x => x.RefundedAmount).HasPrecision(18, 2).HasDefaultValue(0m);
        builder.HasIndex(x => x.ShiftId);
    }
}