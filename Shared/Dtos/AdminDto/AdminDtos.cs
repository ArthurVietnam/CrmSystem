using Shared.Enums;

namespace Shared.Dtos.AdminDto;

public class AdminCompanySummaryDto
{
    public Guid Id { get; init; }
    public string Name { get; init; } = string.Empty;
    public string Location { get; init; } = string.Empty;
    public string Email { get; init; } = string.Empty;
    public Subscribes Subscribe { get; init; }
    public DateTime SubscriptionEnd { get; init; }
    public bool IsActive { get; init; }
    public bool IsBlocked { get; init; }
    public int ClientsCount { get; init; }
    public int UsersCount { get; init; }
    public int OrdersCount { get; init; }
    public int AppointmentsCount { get; init; }
}

public class AdminExtendRequestDto
{
    public int Days { get; set; }
}

public class AdminSetPlanRequestDto
{
    public Subscribes Subscribe { get; set; }
}

public class AdminBlockRequestDto
{
    public string? Reason { get; set; }
}

public class AdminAuditEntryDto
{
    public DateTime TimestampUtc { get; init; }
    public string Action { get; init; } = string.Empty;
    public string Actor { get; init; } = string.Empty;
    public Guid? TargetCompanyId { get; init; }
    public string? TargetCompanyName { get; init; }
    public string? TargetCompanyEmail { get; init; }
    public string Details { get; init; } = string.Empty;
}

public class AdminVerificationTicketDto
{
    public Guid Id { get; init; }
    public Guid CompanyId { get; init; }
    public string CompanyName { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string ClientIp { get; init; } = string.Empty;
    public string Status { get; set; } = "pending";
    public string? Note { get; set; }
    public DateTime CreatedAtUtc { get; init; }
    public DateTime? ReviewedAtUtc { get; set; }
    public string? ReviewedBy { get; set; }
}

public class AdminTicketUpdateRequestDto
{
    public string Status { get; set; } = "pending";
    public string? Note { get; set; }
}
