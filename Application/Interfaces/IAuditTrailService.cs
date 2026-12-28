namespace Aplication.Interfaces;

public sealed record AuditEntryInput(
    Guid CompanyId,
    string EntityType,
    Guid EntityId,
    string Action,
    string Summary,
    object? Before = null,
    object? After = null,
    Guid? ParentEntityId = null);

public interface IAuditTrailService
{
    Task RecordAsync(AuditEntryInput entry);
}
