using System.Security.Claims;
using Aplication.Attributes.Authorization;
using Aplication.Exceptions;
using Aplication.Services;
using CrmPridnestrovye.Caching;
using CrmPridnestrovye.Security;
using Microsoft.AspNetCore.Mvc;
using Shared.Dtos.UserDto;
using Shared.Enums;

namespace CrmPridnestrovye.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UserController : ControllerBase
{
    private readonly UserService _userService;
    private readonly ILogger<UserController> _logger;
    private readonly ICacheService _cacheService;

    public UserController(UserService userService, ILogger<UserController> logger, ICacheService cacheService)
    {
        _userService = userService;
        _logger = logger;
        _cacheService = cacheService;
    }

    [AuthorizeByCompany]
    [HttpPost("UserCreate")]
    public async Task<IActionResult> UserCreate([FromBody] UserCreateDto dto)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var user = await _userService.CreateAsync(dto, companyId);
            await _cacheService.RemoveAsync($"users:{companyId}:all");
            return CreatedAtAction(
                actionName: nameof(GetById),
                controllerName: "User",
                routeValues: new { id = user.Id },
                value: user);
        }
        catch (PlanLimitException ex)
        {
            return StatusCode(403, ex.ToPayload());
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while creating user");
            return StatusCode(500, "Failed to create user.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("Get/{id}")]
    public async Task<IActionResult> GetById([FromRoute] Guid id)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var cacheKey = $"users:{companyId}:{id}";
            var cached = await _cacheService.GetAsync<UserReadDto>(cacheKey);
            if (cached != null)
                return Ok(cached);

            var user = await _userService.GetByIdAsync(id, companyId);
            await _cacheService.SetAsync(cacheKey, user);
            return Ok(user);
        }
        catch (NotFoundException)
        {
            return NotFound("User not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching user with id {UserId}", id);
            return StatusCode(500, "Failed to fetch user.");
        }
    }

    [AuthorizeByCompany]
    [HttpPut("Update")]
    public async Task<IActionResult> Update([FromBody] UserUpdateDto dto)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            await _userService.UpdateAsync(dto, companyId);
            await _cacheService.RemoveAsync($"users:{companyId}:{dto.Id}");
            await _cacheService.RemoveAsync($"users:{companyId}:all");
            return Ok();
        }
        catch (NotFoundException)
        {
            return NotFound("User not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while updating user with id {UserId}", dto.Id);
            return StatusCode(500, "Failed to update user.");
        }
    }

    [AuthorizeByCompany]
    [HttpDelete("Delete/{id}")]
    public async Task<IActionResult> Delete([FromRoute] Guid id)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            await _userService.DeleteAsync(id, companyId);
            await _cacheService.RemoveAsync($"users:{companyId}:{id}");
            await _cacheService.RemoveAsync($"users:{companyId}:all");
            return Ok();
        }
        catch (NotFoundException)
        {
            return NotFound("User not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while deleting user with id {UserId}", id);
            return StatusCode(500, "Failed to delete user.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("GetByCompany")]
    public async Task<IActionResult> GetByCompany()
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var cacheKey = $"users:{companyId}:all";
            var cached = await _cacheService.GetAsync<IReadOnlyList<UserReadDto>>(cacheKey);
            if (cached != null)
                return Ok(cached);

            var users = await _userService.GetByCompanyAsync(companyId);
            await _cacheService.SetAsync(cacheKey, users);
            return Ok(users);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching users for company");
            return StatusCode(500, "Failed to fetch users.");
        }
    }

    [AuthorizeByCompany]
    [HttpPut("UpdatePassword/{userId}")]
    public async Task<IActionResult> UpdatePassword([FromRoute] Guid userId, [FromBody] UserUpdatePasswordDto request)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            await _userService.UpdatePasswordAsync(userId, companyId, request.NewPassword);
            await _cacheService.RemoveAsync($"users:{companyId}:{userId}");
            return Ok();
        }
        catch (NotFoundException)
        {
            return NotFound("User not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while updating password for user {UserId}", userId);
            return StatusCode(500, "Failed to update password.");
        }
    }

    [AuthorizeByCompany]
    [HttpPut("UpdateRole/{id}")]
    public async Task<IActionResult> UpdateStatus([FromRoute] Guid id, [FromQuery] UserRole role)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            await _userService.UpdateRoleAsync(id, companyId, role);
            await _cacheService.RemoveAsync($"users:{companyId}:{id}");
            await _cacheService.RemoveAsync($"users:{companyId}:all");
            return Ok();
        }
        catch (NotFoundException)
        {
            return NotFound("User not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while updating role of user with id {UserId}", id);
            return StatusCode(500, "Failed to update user role.");
        }
    }

    [AuthorizeByUser]
    [HttpGet("GetMyProfile")]
    public async Task<IActionResult> GetMyProfile()
    {
        if (!User.TryGetCompanyId(out var companyId) || !User.TryGetUserId(out var userId))
            return Unauthorized();

        var role = User.FindFirst(ClaimTypes.Role)?.Value;
        if (role != "User")
            return Forbid();

        try
        {
            var cacheKey = $"users:{companyId}:{userId}";
            var cached = await _cacheService.GetAsync<UserReadDto>(cacheKey);
            if (cached != null)
                return Ok(cached);

            var user = await _userService.GetByIdAsync(userId, companyId);
            await _cacheService.SetAsync(cacheKey, user);
            return Ok(user);
        }
        catch (NotFoundException)
        {
            return NotFound("User not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while getting user profile");
            return StatusCode(500, "Failed to fetch user profile.");
        }
    }
}
