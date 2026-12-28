using Shared.Enums;

namespace Domain.Entities;

public class CashShift : BaseEntity
{
    public const int MaxDurationHours = 12;

    public Guid CompanyId { get; private set; }
    public Guid RegisterId { get; private set; }
    public CashRegister? Register { get; private set; }
    public CashShiftStatus Status { get; private set; } = CashShiftStatus.Open;

    public DateTime OpenedAtUtc { get; private set; }
    public DateTime ExpiresAtUtc { get; private set; }
    public DateTime? ClosedAtUtc { get; private set; }

    public Guid? OpenedByActorId { get; private set; }
    public string OpenedByName { get; private set; } = string.Empty;
    public Guid? ClosedByActorId { get; private set; }
    public string? ClosedByName { get; private set; }

    /// <summary>Optional change float placed in drawer at shift open. Never counted as revenue.</summary>
    public decimal OpeningFloat { get; private set; }

    public decimal CashSalesTotal { get; private set; }
    public decimal CardSalesTotal { get; private set; }
    public decimal CashRefundsTotal { get; private set; }
    public decimal CardRefundsTotal { get; private set; }

    public decimal ExpectedCashInDrawer => OpeningFloat + CashSalesTotal - CashRefundsTotal;
    public decimal NetRevenue => (CashSalesTotal + CardSalesTotal) - (CashRefundsTotal + CardRefundsTotal);

    private CashShift() { }

    public CashShift(
        Guid companyId,
        Guid registerId,
        decimal openingFloat,
        Guid? openedByActorId,
        string openedByName,
        DateTime? nowUtc = null)
    {
        if (openingFloat < 0)
            throw new ArgumentOutOfRangeException(nameof(openingFloat), "Opening float cannot be negative.");

        var opened = nowUtc ?? DateTime.UtcNow;
        CompanyId = companyId;
        RegisterId = registerId;
        Status = CashShiftStatus.Open;
        OpenedAtUtc = opened;
        ExpiresAtUtc = opened.AddHours(MaxDurationHours);
        OpeningFloat = Math.Round(openingFloat, 2);
        OpenedByActorId = openedByActorId;
        OpenedByName = openedByName.Length > 150 ? openedByName[..150] : openedByName;
    }

    public bool IsExpired(DateTime? nowUtc = null) =>
        Status == CashShiftStatus.Open && (nowUtc ?? DateTime.UtcNow) >= ExpiresAtUtc;

    public void AddSale(decimal cashAmount, decimal cardAmount)
    {
        if (cashAmount < 0 || cardAmount < 0)
            throw new ArgumentOutOfRangeException(nameof(cashAmount), "Sale amounts cannot be negative.");
        CashSalesTotal = Math.Round(CashSalesTotal + cashAmount, 2);
        CardSalesTotal = Math.Round(CardSalesTotal + cardAmount, 2);
    }

    public void AddRefund(PaymentMethod method, decimal amount)
    {
        if (amount <= 0)
            throw new ArgumentOutOfRangeException(nameof(amount), "Refund amount must be positive.");
        if (method == PaymentMethod.Cash)
        {
            CashRefundsTotal = Math.Round(CashRefundsTotal + amount, 2);
        }
        else
        {
            CardRefundsTotal = Math.Round(CardRefundsTotal + amount, 2);
        }
    }

    public void Close(Guid? closedByActorId, string closedByName, DateTime? nowUtc = null)
    {
        Status = CashShiftStatus.Closed;
        ClosedAtUtc = nowUtc ?? DateTime.UtcNow;
        ClosedByActorId = closedByActorId;
        ClosedByName = closedByName.Length > 150 ? closedByName[..150] : closedByName;
    }
}
