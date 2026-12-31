using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos.ServiceDto;

public class ServiceStockAdjustDto
{
    [Required]
    public decimal Delta { get; set; }

    [MaxLength(200)]
    public string? Reason { get; set; }
}
