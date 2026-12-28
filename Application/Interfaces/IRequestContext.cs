namespace Aplication.Interfaces;

public interface IRequestContext
{
    string ActorType { get; }
    Guid? ActorId { get; }
    string ActorName { get; }
    string TraceId { get; }
}
