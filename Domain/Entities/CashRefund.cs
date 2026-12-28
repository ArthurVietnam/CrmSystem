using Shared.Enums;

namespace Domain.Entities;

public class CashRefund : BaseEntity
{
    public Guid CompanyId { get; private set; }
    public Guid ShiftId { get; private set; }
    public Guid? OriginalShiftId { get; private set; }
    public Guid? OrderId { get; private set; }
    public Guid? AppointmentId { get; private set; }

    public decimal Amount { get; private set; }
    public PaymentMethod Method { get; private set; }
    public string Reason { get; private set; } = string.Empty;

    public Guid? CreatedByActorId { get; private set; }
    public string CreatedByName { get; private set; } = string.Empty;
    public DateTime CreatedAtUtc { get; private set; }

    public ICollection<CashRefundItem> Items { get; } = new List<CashRefundItem>();

    private CashRefund() { }

    public CashRefund(
        Guid companyId,
        Guid shiftId,
        Guid? originalShiftId,
        Guid? orderId,
        Guid? appointmentId,
        decimal amount,
        PaymentMethod method,
        string reason,
        Guid? createdByActorId,
        string createdByName)
    {
        if (amount <= 0)
            throw new ArgumentOutOfRangeException(nameof(amount), "Refund amount must be positive.");

        CompanyId = companyId;
        ShiftId = shiftId;
        OriginalShiftId = originalShiftId;
        OrderId = orderId;
        AppointmentId = appointmentId;
        Amount = Math.Round(amount, 2);
        Method = method;
        var cleanReason = (reason ?? string.Empty).Trim();
        Reason = cleanReason.Length > 300 ? cleanReason[..300] : cleanReason;
        CreatedByActorId = createdByActorId;
        CreatedByName = createdByName.Length > 150 ? createdByName[..150] : createdByName;
        CreatedAtUtc = DateTime.UtcNow;
    }
}

public class CashRefundItem : BaseEntity
{
    public Guid RefundId { get; private set; }
    public CashRefund? Refund { get; private set; }
    public Guid? OrderServiceId { get; private set; }
    public Guid? AppointmentServiceId { get; private set; }
    public string ServiceNameSnapshot { get; private set; } = string.Empty;
    public uint Quantity { get; private set; }
    public decimal UnitPrice { get; private set; }
    public decimal Amount { get; private set; }

    private CashRefundItem() { }

    public CashRefundItem(
        Guid refundId,
        Guid? orderServiceId,
        Guid? appointmentServiceId,
        string serviceNameSnapshot,
        uint quantity,
        decimal unitPrice,
        decimal amount)
    {
        RefundId = refundId;
        OrderServiceId = orderServiceId;
        AppointmentServiceId = appointmentServiceId;
        ServiceNameSnapshot = serviceNameSnapshot.Length > 200 ? serviceNameSnapshot[..200] : serviceNameSnapshot;
        Quantity = quantity;
        UnitPrice = Math.Round(unitPrice, 2);
        Amount = Math.Round(amount, 2);
    }
}
