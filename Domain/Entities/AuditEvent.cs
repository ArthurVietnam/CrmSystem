namespace Domain.Entities;

public class AuditEvent : BaseEntity
{
    public Guid CompanyId { get; private set; }
    public string EntityType { get; private set; } = string.Empty;
    public Guid EntityId { get; private set; }
    public Guid? ParentEntityId { get; private set; }
    public string Action { get; private set; } = string.Empty;
    public string ActorType { get; private set; } = "System";
    public Guid? ActorId { get; private set; }
    public string ActorName { get; private set; } = string.Empty;
    public string TraceId { get; private set; } = string.Empty;
    public string Summary { get; private set; } = string.Empty;
    public string? BeforeJson { get; private set; }
    public string? AfterJson { get; private set; }
    public string? ChangedFieldsJson { get; private set; }
    public DateTime CreatedAtUtc { get; private set; }

    private AuditEvent() { }

    public AuditEvent(
        Guid companyId,
        string entityType,
        Guid entityId,
        Guid? parentEntityId,
        string action,
        string actorType,
        Guid? actorId,
        string actorName,
        string traceId,
        string summary,
        string? beforeJson,
        string? afterJson,
        string? changedFieldsJson)
    {
        CompanyId = companyId;
        EntityType = entityType;
        EntityId = entityId;
        ParentEntityId = parentEntityId;
        Action = action;
        ActorType = actorType;
        ActorId = actorId;
        ActorName = actorName.Length > 150 ? actorName[..150] : actorName;
        TraceId = traceId.Length > 64 ? traceId[..64] : traceId;
        Summary = summary.Length > 300 ? summary[..300] : summary;
        BeforeJson = beforeJson;
        AfterJson = afterJson;
        ChangedFieldsJson = changedFieldsJson;
        CreatedAtUtc = DateTime.UtcNow;
    }
}
