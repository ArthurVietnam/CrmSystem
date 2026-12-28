using Shared.Enums;

namespace Shared.Dtos.AppointmentDto;

public class AppointmentReadDto
{
    public Guid Id { get; init; }
    public Guid ClientId { get; init; }
    public DateTime DateTime { get; init; }
    public string? Comment { get; init; }
    public StatusOfWork Status { get; init; }
    public decimal Sum { get; init; }
    public Guid? ShiftId { get; init; }
    public PaymentStatus PaymentStatus { get; init; }
    public PaymentMethod? PaymentMethod { get; init; }
    public decimal? CashAmount { get; init; }
    public decimal? CardAmount { get; init; }
    public decimal? CashTendered { get; init; }
    public decimal? ChangeDue { get; init; }
    public decimal RefundedAmount { get; init; }
    public DateTime? PaidAtUtc { get; init; }
}
