using Domain.Validations.Validators;
using FluentValidation;
using Shared.Enums;

namespace Domain.Entities;

public class Appointment : BaseEntity
{
    public DateTime Date { get; private set; }

    public Guid ClientId { get; private set; }
    public Client Client { get; private set; }
    public decimal Sum => AppointmentServices.Sum(os => os.TotalPrice);

    public Guid CompanyId { get; private set; }
    public Company Company { get; private set; }

    public DateTime DateTime { get; private set; }
    public string? Comment { get; private set; }
    public StatusOfWork Status { get; private set; } = StatusOfWork.Sheduled;
    public Guid? ShiftId { get; private set; }
    public PaymentStatus PaymentStatus { get; private set; } = PaymentStatus.Unpaid;
    public PaymentMethod? PaymentMethod { get; private set; }
    public decimal? CashAmount { get; private set; }
    public decimal? CardAmount { get; private set; }
    public decimal? CashTendered { get; private set; }
    public decimal? ChangeDue { get; private set; }
    public decimal RefundedAmount { get; private set; }
    public DateTime? PaidAtUtc { get; private set; }

    public ICollection<AppointmentService> AppointmentServices { get; } = new List<AppointmentService>();

    private Appointment() { }

    public Appointment(Guid clientId, Guid companyId, DateTime dateTime, string? comment = null)
    {
        Date = DateTime.UtcNow;
        ClientId = clientId;
        CompanyId = companyId;
        DateTime = dateTime;
        Comment = comment;
        Validate();
    }

    private void Validate()
    {
        var validator = new AppointmentValidator();
        var result = validator.Validate(this);
        if (!result.IsValid)
        {
            throw new ValidationException(
                $"Error occured validation {nameof(Appointment)}:\n" +
                string.Join("\n", result.Errors.Select(e => e.ErrorMessage))
            );
        }
    }

    public void Update(Appointment updated)
    {
        DateTime = updated.DateTime;
        Comment = updated.Comment;
        Validate();
    }

    public void UpdateStatus(StatusOfWork status) => Status = status;

    public void RecordPayment(
        Guid shiftId,
        PaymentMethod method,
        decimal cashAmount,
        decimal cardAmount,
        decimal? cashTendered,
        decimal? changeDue,
        DateTime? nowUtc = null)
    {
        ShiftId = shiftId;
        PaymentStatus = PaymentStatus.Paid;
        PaymentMethod = method;
        CashAmount = Math.Round(cashAmount, 2);
        CardAmount = Math.Round(cardAmount, 2);
        CashTendered = cashTendered.HasValue ? Math.Round(cashTendered.Value, 2) : null;
        ChangeDue = changeDue.HasValue ? Math.Round(changeDue.Value, 2) : null;
        PaidAtUtc = nowUtc ?? DateTime.UtcNow;
    }

    public void RecordRefund(decimal amount)
    {
        RefundedAmount = Math.Round(RefundedAmount + amount, 2);
    }

    public void UpdateCId(Guid cid)
    {
        CompanyId = cid;
    }
}
