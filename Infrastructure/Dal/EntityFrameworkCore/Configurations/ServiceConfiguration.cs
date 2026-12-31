using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CrmPridnestrovye.Dal.EntityFrameworkCore.Configurations;

public class ServiceConfiguration : IEntityTypeConfiguration<Service>
{
    public void Configure(EntityTypeBuilder<Service> builder)
    {
        builder.HasKey(x => x.Id);
        
        builder.Property(x => x.ServiceName)
            .HasMaxLength(100)
            .IsRequired();

        builder.Property(x => x.Barcode)
            .HasMaxLength(64);

        builder.Property(x => x.Unit)
            .HasMaxLength(20);

        builder.Property(x => x.StockQty)
            .HasPrecision(14, 3)
            .HasDefaultValue(0m);

        builder.Property(x => x.TrackStock)
            .HasDefaultValue(false);

        builder.HasIndex(x => new { x.CompanyId, x.Barcode })
            .IsUnique()
            .HasFilter("\"Barcode\" IS NOT NULL");
            
        builder.HasOne(x => x.Company)
            .WithMany(c => c.Services)
            .HasForeignKey(x => x.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}