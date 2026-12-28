using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CrmPridnestrovye.Dal.EntityFrameworkCore.Configurations;

public class AuditEventConfiguration : IEntityTypeConfiguration<AuditEvent>
{
    public void Configure(EntityTypeBuilder<AuditEvent> builder)
    {
        builder.ToTable("AuditEvents");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.EntityType).HasMaxLength(40).IsRequired();
        builder.Property(x => x.Action).HasMaxLength(40).IsRequired();
        builder.Property(x => x.ActorType).HasMaxLength(20).IsRequired();
        builder.Property(x => x.ActorName).HasMaxLength(150).IsRequired();
        builder.Property(x => x.TraceId).HasMaxLength(64).IsRequired();
        builder.Property(x => x.Summary).HasMaxLength(300).IsRequired();
        builder.Property(x => x.BeforeJson).HasColumnType("jsonb");
        builder.Property(x => x.AfterJson).HasColumnType("jsonb");
        builder.Property(x => x.ChangedFieldsJson).HasColumnType("jsonb");
        builder.Property(x => x.CreatedAtUtc).IsRequired();

        builder.HasIndex(x => new { x.CompanyId, x.CreatedAtUtc });
        builder.HasIndex(x => new { x.CompanyId, x.EntityType, x.EntityId, x.CreatedAtUtc });
        builder.HasIndex(x => new { x.CompanyId, x.ParentEntityId, x.CreatedAtUtc });
        builder.HasIndex(x => x.TraceId);
    }
}
