using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos.UserDto;

public class UserUpdatePasswordDto
{
    [Required]
    [MinLength(8)]
    [MaxLength(72)]
    public string NewPassword { get; set; } = string.Empty;
}
