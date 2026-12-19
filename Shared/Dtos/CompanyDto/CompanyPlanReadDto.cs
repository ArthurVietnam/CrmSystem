using Shared.Enums;

namespace Shared.Dtos.CompanyDto;

public class CompanyPlanLimitsDto
{
    public int? MaxUsers { get; init; }
    public int? MaxClients { get; init; }
    public int? MaxServices { get; init; }
    public int? MaxOrdersPerMonth { get; init; }
    public int? MaxAppointmentsPerMonth { get; init; }
    public bool AllowExcelReports { get; init; }
}

public class CompanyPlanUsageDto
{
    public int Users { get; init; }
    public int Clients { get; init; }
    public int Services { get; init; }
    public int OrdersThisMonth { get; init; }
    public int AppointmentsThisMonth { get; init; }
}

public class CompanyPlanReadDto
{
    public Subscribes Subscribe { get; init; }
    public DateTime SubscriptionEnd { get; init; }
    public bool IsActive { get; init; }
    public CompanyPlanLimitsDto Limits { get; init; } = new();
    public CompanyPlanUsageDto Usage { get; init; } = new();
}
