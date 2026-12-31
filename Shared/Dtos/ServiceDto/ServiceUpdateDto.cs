using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos.ServiceDto;

public class ServiceUpdateDto
{
    [Required]
    public Guid Id { get; set; }

    [MaxLength(100)]
    public string? ServiceName { get; set; }

    [Range(0.01, double.MaxValue)]
    public decimal? Price { get; set; }

    [MaxLength(64)]
    public string? Barcode { get; set; }

    public bool ClearBarcode { get; set; }

    public bool? TrackStock { get; set; }

    public decimal? StockQty { get; set; }

    [MaxLength(20)]
    public string? Unit { get; set; }
}