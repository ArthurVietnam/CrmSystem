using System.ComponentModel.DataAnnotations;
using Shared.Enums;

namespace Shared.Dtos.UserDto;

public class UserCreateDto
{
    [Required]
    [MaxLength(50)]
    public string Name { get; set; }

    [Required]
    [EmailAddress]
    public string Email { get; set; }

    [Required]
    [MinLength(8)]
    [MaxLength(72)]
    public string Password { get; set; }

    public string? Phone { get; set; }

    public UserRole Role { get; set; } = UserRole.Employee;
}