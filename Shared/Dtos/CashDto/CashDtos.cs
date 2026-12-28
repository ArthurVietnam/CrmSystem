using Shared.Enums;

namespace Shared.Dtos.CashDto;

public sealed class CashRegisterDto
{
    public Guid Id { get; init; }
    public string Name { get; init; } = string.Empty;
    public bool IsActive { get; init; }
    public bool IsDeviceBound { get; init; }
    public string? BoundByName { get; init; }
    public DateTime? BoundAtUtc { get; init; }
}

public sealed class BindDeviceResponseDto
{
    public CashRegisterDto Register { get; init; } = new();
    public string DeviceToken { get; init; } = string.Empty;
}

public sealed class OpenShiftRequestDto
{
    public decimal OpeningFloat { get; set; }
}

public sealed class PayRequestDto
{
    public PaymentMethod PaymentMethod { get; set; } = PaymentMethod.Cash;
    public decimal? CashAmount { get; set; }
    public decimal? CardAmount { get; set; }
    public decimal? CashTendered { get; set; }
}

public sealed class RefundItemInputDto
{
    public Guid? OrderServiceId { get; set; }
    public Guid? AppointmentServiceId { get; set; }
    public uint Quantity { get; set; }
}

public sealed class CreateRefundRequestDto
{
    public Guid? OrderId { get; set; }
    public Guid? AppointmentId { get; set; }
    public PaymentMethod Method { get; set; } = PaymentMethod.Cash;
    public decimal? Amount { get; set; }
    public string Reason { get; set; } = string.Empty;
    public List<RefundItemInputDto>? Items { get; set; }
}

public class CashShiftSummaryDto
{
    public Guid Id { get; init; }
    public Guid RegisterId { get; init; }
    public string RegisterName { get; init; } = string.Empty;
    public CashShiftStatus Status { get; init; }
    public bool IsExpired { get; init; }
    public DateTime OpenedAtUtc { get; init; }
    public DateTime ExpiresAtUtc { get; init; }
    public DateTime? ClosedAtUtc { get; init; }
    public string OpenedByName { get; init; } = string.Empty;
    public string? ClosedByName { get; init; }
    public decimal OpeningFloat { get; init; }
    public decimal CashSalesTotal { get; init; }
    public decimal CardSalesTotal { get; init; }
    public decimal CashRefundsTotal { get; init; }
    public decimal CardRefundsTotal { get; init; }
    public decimal ExpectedCashInDrawer { get; init; }
    public decimal NetRevenue { get; init; }
    public int SalesCount { get; init; }
    public int RefundsCount { get; init; }
}

public sealed class ShiftSoldItemDto
{
    public string SourceType { get; init; } = string.Empty; // "Order" | "Appointment"
    public Guid SourceId { get; init; }
    public Guid LineId { get; init; }
    public string ServiceNameSnapshot { get; init; } = string.Empty;
    public uint Quantity { get; init; }
    public decimal UnitPrice { get; init; }
    public decimal TotalPrice { get; init; }
    public PaymentMethod? PaymentMethod { get; init; }
    public DateTime PaidAtUtc { get; init; }
}

public sealed class ShiftRefundLineDto
{
    public Guid Id { get; init; }
    public Guid? OrderId { get; init; }
    public Guid? AppointmentId { get; init; }
    public Guid? OriginalShiftId { get; init; }
    public bool IsFromPreviousShift { get; init; }
    public decimal Amount { get; init; }
    public PaymentMethod Method { get; init; }
    public string Reason { get; init; } = string.Empty;
    public string CreatedByName { get; init; } = string.Empty;
    public DateTime CreatedAtUtc { get; init; }
    public List<ShiftRefundItemDetailDto> Items { get; init; } = new();
}

public sealed class ShiftRefundItemDetailDto
{
    public string ServiceNameSnapshot { get; init; } = string.Empty;
    public uint Quantity { get; init; }
    public decimal UnitPrice { get; init; }
    public decimal Amount { get; init; }
}

public sealed class CashShiftDetailDto : CashShiftSummaryDto
{
    public List<ShiftSoldItemDto> SoldItems { get; init; } = new();
    public List<ShiftRefundLineDto> Refunds { get; init; } = new();
}

public sealed class CurrentShiftStatusDto
{
    public CashRegisterDto Register { get; init; } = new();
    public bool DeviceMatches { get; init; }
    public bool CardPaymentsEnabled { get; init; }
    public CashShiftSummaryDto? Shift { get; init; }
    public DateTime ServerTimeUtc { get; init; }
}
