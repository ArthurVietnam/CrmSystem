namespace Shared.Dtos.ServiceDto;

public class ServiceReadDto
{
    public Guid Id { get; init; }
    public string ServiceName { get; init; }
    public decimal Price { get; init; }
    public string? Barcode { get; init; }
    public bool TrackStock { get; init; }
    public decimal StockQty { get; init; }
    public string? Unit { get; init; }
}