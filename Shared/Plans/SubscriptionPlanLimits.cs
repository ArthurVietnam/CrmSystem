using Shared.Enums;

namespace Shared.Plans;

public sealed record SubscriptionPlanLimits(
    Subscribes Plan,
    int? MaxUsers,
    int? MaxClients,
    int? MaxServices,
    int? MaxOrdersPerMonth,
    int? MaxAppointmentsPerMonth,
    bool AllowExcelReports);

public static class SubscriptionPlanCatalog
{
    public static readonly SubscriptionPlanLimits Free = new(
        Plan: Subscribes.Free,
        MaxUsers: 2,
        MaxClients: 50,
        MaxServices: 20,
        MaxOrdersPerMonth: 50,
        MaxAppointmentsPerMonth: 50,
        AllowExcelReports: true);

    public static readonly SubscriptionPlanLimits Basic = new(
        Plan: Subscribes.Basic,
        MaxUsers: 5,
        MaxClients: 500,
        MaxServices: 100,
        MaxOrdersPerMonth: 500,
        MaxAppointmentsPerMonth: 500,
        AllowExcelReports: true);

    public static readonly SubscriptionPlanLimits Pro = new(
        Plan: Subscribes.Pro,
        MaxUsers: null,
        MaxClients: null,
        MaxServices: null,
        MaxOrdersPerMonth: null,
        MaxAppointmentsPerMonth: null,
        AllowExcelReports: true);

    public static SubscriptionPlanLimits GetLimits(Subscribes plan) => plan switch
    {
        Subscribes.Basic => Basic,
        Subscribes.Pro => Pro,
        _ => Free
    };

    public static IReadOnlyList<SubscriptionPlanLimits> All => new[] { Free, Basic, Pro };
}
