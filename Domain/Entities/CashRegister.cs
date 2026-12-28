namespace Domain.Entities;

public class CashRegister : BaseEntity
{
    public Guid CompanyId { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public bool IsActive { get; private set; } = true;
    public string? DeviceTokenHash { get; private set; }
    public string? BoundByName { get; private set; }
    public DateTime? BoundAtUtc { get; private set; }
    public DateTime CreatedAtUtc { get; private set; }

    private CashRegister() { }

    public CashRegister(Guid companyId, string name)
    {
        CompanyId = companyId;
        Name = string.IsNullOrWhiteSpace(name) ? "Основная касса" : name.Trim();
        IsActive = true;
        CreatedAtUtc = DateTime.UtcNow;
    }

    public void BindDevice(string tokenHash, string actorName)
    {
        DeviceTokenHash = tokenHash;
        BoundByName = actorName.Length > 150 ? actorName[..150] : actorName;
        BoundAtUtc = DateTime.UtcNow;
    }

    public void UnbindDevice()
    {
        DeviceTokenHash = null;
        BoundByName = null;
        BoundAtUtc = null;
    }

    public void Rename(string name)
    {
        if (!string.IsNullOrWhiteSpace(name))
        {
            Name = name.Trim();
        }
    }
}
