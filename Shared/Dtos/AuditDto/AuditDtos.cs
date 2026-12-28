namespace Shared.Dtos.AuditDto;

public class AuditChangedFieldDto
{
    public string Field { get; init; } = string.Empty;
    public object? From { get; init; }
    public object? To { get; init; }
}

public class AuditEventListItemDto
{
    public Guid Id { get; init; }
    public Guid CompanyId { get; init; }
    public string EntityType { get; init; } = string.Empty;
    public Guid EntityId { get; init; }
    public Guid? ParentEntityId { get; init; }
    public string Action { get; init; } = string.Empty;
    public string ActorType { get; init; } = string.Empty;
    public Guid? ActorId { get; init; }
    public string ActorName { get; init; } = string.Empty;
    public string TraceId { get; init; } = string.Empty;
    public string Summary { get; init; } = string.Empty;
    public List<string> ChangedFields { get; init; } = new();
    public DateTime CreatedAtUtc { get; init; }
}

public class AuditEventDetailDto : AuditEventListItemDto
{
    public string? BeforeJson { get; init; }
    public string? AfterJson { get; init; }
    public List<AuditChangedFieldDto> Diff { get; init; } = new();
    public List<AuditEventListItemDto> TraceEvents { get; init; } = new();
}

public class AuditEventPageDto
{
    public int Total { get; init; }
    public int Page { get; init; }
    public int PageSize { get; init; }
    public List<AuditEventListItemDto> Items { get; init; } = new();
}

public class AdminAuditEventItemDto
{
    public Guid Id { get; init; }
    public Guid CompanyId { get; init; }
    public string CompanyName { get; init; } = string.Empty;
    public string EntityType { get; init; } = string.Empty;
    public Guid EntityId { get; init; }
    public Guid? ParentEntityId { get; init; }
    public string Action { get; init; } = string.Empty;
    public string ActorType { get; init; } = string.Empty;
    public string ActorName { get; init; } = string.Empty;
    public string TraceId { get; init; } = string.Empty;
    public List<string> ChangedFields { get; init; } = new();
    public DateTime CreatedAtUtc { get; init; }
}

public class AdminAuditEventPageDto
{
    public int Total { get; init; }
    public int Page { get; init; }
    public int PageSize { get; init; }
    public List<AdminAuditEventItemDto> Items { get; init; } = new();
}
