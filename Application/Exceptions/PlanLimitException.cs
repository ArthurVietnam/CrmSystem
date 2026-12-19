using Shared.Enums;

namespace Aplication.Exceptions;

public class PlanLimitException : Exception
{
    public string Resource { get; }
    public int Current { get; }
    public int Limit { get; }
    public Subscribes Plan { get; }

    public PlanLimitException(string resource, int current, int limit, Subscribes plan)
        : base($"Plan limit reached for {resource} ({current}/{limit}) on {plan} plan. Contact gera.gde.dom@list.ru to upgrade.")
    {
        Resource = resource;
        Current = current;
        Limit = limit;
        Plan = plan;
    }

    public object ToPayload() => new
    {
        code = "PLAN_LIMIT_REACHED",
        resource = Resource,
        current = Current,
        limit = Limit,
        plan = Plan.ToString(),
        message = Message
    };
}
