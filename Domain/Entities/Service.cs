using Domain.Validations.Validators;
using FluentValidation;

namespace Domain.Entities;
public class Service : BaseEntity
{
    public string ServiceName { get; private set; }
    public decimal Price { get; private set; }
    public string? Barcode { get; private set; }
    public bool TrackStock { get; private set; }
    public decimal StockQty { get; private set; }
    public string? Unit { get; private set; }
    public Company Company { get; private set; }
    public Guid CompanyId { get; private set; }
    
    public ICollection<Appointment> Appointments { get; } = new List<Appointment>();

    private Service() { }

    public Service(string serviceName, decimal price, Guid companyId)
    {
        ServiceName = serviceName;
        Price = price;
        CompanyId = companyId;
        Validate();
    }

    public static string? NormalizeBarcode(string? raw)
    {
        var trimmed = raw?.Trim();
        return string.IsNullOrEmpty(trimmed) ? null : trimmed;
    }

    public void SetBarcodeAndStock(string? barcode, bool trackStock, decimal stockQty, string? unit)
    {
        Barcode = NormalizeBarcode(barcode);
        TrackStock = trackStock;
        StockQty = Math.Round(stockQty, 3);
        var trimmedUnit = unit?.Trim();
        Unit = string.IsNullOrEmpty(trimmedUnit) ? null : trimmedUnit;
    }

    public void AdjustStock(decimal delta)
    {
        if (!TrackStock) return;
        StockQty = Math.Round(StockQty + delta, 3);
    }
    
    private void Validate()
    {
        var validator = new ServiceValidator();
        var result = validator.Validate(this);
        if (!result.IsValid)
        {
            throw new ValidationException(
                $"Error occured validation {nameof(Service)}:\n" +
                string.Join("\n", result.Errors.Select(e => e.ErrorMessage))
            );
        }
    }

    public void Update(Service updated)
    {
        ServiceName = updated.ServiceName;
        Price = updated.Price;
        Validate();
    }

    public void UpdateCId(Guid cid)
    {
        CompanyId = cid;
    }
}