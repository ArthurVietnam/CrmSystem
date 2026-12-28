using System.Security.Cryptography;
using System.Text;
using Aplication.Exceptions;
using CrmPridnestrovye.Security;
using CrmPridnestrovye.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.RateLimiting;
using Shared.Dtos.AdminDto;

namespace CrmPridnestrovye.Api.Controllers;

[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public sealed class AdminApiKeyAttribute : Attribute, IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var headers = context.HttpContext.Request.Headers;

        // Defense in depth: never allow Admin API requests coming through Cloudflare Tunnel.
        if (headers.ContainsKey("CF-Connecting-IP") || headers.ContainsKey("CF-Ray"))
        {
            context.Result = new ObjectResult("Admin API is restricted to internal Tailscale access.")
            {
                StatusCode = StatusCodes.Status403Forbidden
            };
            return;
        }

        var config = context.HttpContext.RequestServices.GetRequiredService<IConfiguration>();
        var configuredKey = config["AdminSettings:ApiKey"];

        if (string.IsNullOrWhiteSpace(configuredKey) || configuredKey.Length < 16)
        {
            context.Result = new ObjectResult("Admin API is not configured.")
            {
                StatusCode = StatusCodes.Status503ServiceUnavailable
            };
            return;
        }

        var protection = context.HttpContext.RequestServices.GetRequiredService<ILoginProtectionService>();
        var ip = ClientIpResolver.GetClientIp(context.HttpContext);
        var lockout = protection.CheckAdminKeyLockout(ip);
        if (lockout.IsLocked)
        {
            context.HttpContext.Response.Headers.RetryAfter = lockout.RetryAfterSeconds.ToString();
            context.Result = new ObjectResult(new
            {
                code = "ACCOUNT_LOCKED",
                retryAfterSeconds = lockout.RetryAfterSeconds,
                message = "Too many invalid admin key attempts.",
            })
            {
                StatusCode = StatusCodes.Status429TooManyRequests
            };
            return;
        }

        var providedKey = headers["X-Admin-Key"].ToString();
        var expectedBytes = Encoding.UTF8.GetBytes(configuredKey);
        var actualBytes = Encoding.UTF8.GetBytes(providedKey);

        var valid = expectedBytes.Length == actualBytes.Length
                    && CryptographicOperations.FixedTimeEquals(expectedBytes, actualBytes);

        if (!valid)
        {
            var nextStatus = protection.RecordAdminKeyFailure(ip);
            if (nextStatus.IsLocked)
            {
                context.HttpContext.Response.Headers.RetryAfter = nextStatus.RetryAfterSeconds.ToString();
                context.Result = new ObjectResult(new
                {
                    code = "ACCOUNT_LOCKED",
                    retryAfterSeconds = nextStatus.RetryAfterSeconds,
                    message = "Too many invalid admin key attempts.",
                })
                {
                    StatusCode = StatusCodes.Status429TooManyRequests
                };
                return;
            }
            context.Result = new UnauthorizedObjectResult("Invalid admin key.");
            return;
        }

        protection.ClearAdminKeyFailures(ip);
        await next();
    }
}

[ApiController]
[Route("api/admin")]
[AdminApiKey]
[EnableRateLimiting(RateLimitingSetup.AdminPolicy)]
public class AdminController : ControllerBase
{
    private readonly IAdminCompanyService _adminCompanyService;
    private readonly IAdminVerificationTicketService _tickets;
    private readonly IAdminAuditLogService _auditLog;
    private readonly IAuditEventQueryService _auditEvents;
    private readonly ILogger<AdminController> _logger;

    public AdminController(
        IAdminCompanyService adminCompanyService,
        IAdminVerificationTicketService tickets,
        IAdminAuditLogService auditLog,
        IAuditEventQueryService auditEvents,
        ILogger<AdminController> logger)
    {
        _adminCompanyService = adminCompanyService;
        _tickets = tickets;
        _auditLog = auditLog;
        _auditEvents = auditEvents;
        _logger = logger;
    }

    private string GetActor()
    {
        var actor = Request.Headers["X-Admin-Actor"].ToString().Trim();
        if (!string.IsNullOrEmpty(actor)) return actor;
        return HttpContext.Connection.RemoteIpAddress?.ToString() ?? "tailscale-admin";
    }

    [HttpGet("companies")]
    public async Task<IActionResult> GetCompanies()
    {
        var companies = await _adminCompanyService.GetSummariesAsync();
        return Ok(companies);
    }

    [HttpPost("companies/{id:guid}/extend")]
    public async Task<IActionResult> ExtendCompany([FromRoute] Guid id, [FromBody] AdminExtendRequestDto request)
    {
        try
        {
            var updated = await _adminCompanyService.ExtendByDaysAsync(id, request.Days, GetActor());
            return Ok(updated);
        }
        catch (ArgumentOutOfRangeException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (NotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Admin extend failed for company {CompanyId}", id);
            return StatusCode(500, "Failed to extend company subscription.");
        }
    }

    [HttpPost("companies/{id:guid}/plan")]
    public async Task<IActionResult> SetCompanyPlan([FromRoute] Guid id, [FromBody] AdminSetPlanRequestDto request)
    {
        try
        {
            var updated = await _adminCompanyService.SetPlanAsync(id, request.Subscribe, GetActor());
            return Ok(updated);
        }
        catch (NotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Admin plan update failed for company {CompanyId}", id);
            return StatusCode(500, "Failed to update company plan.");
        }
    }

    [HttpPost("companies/{id:guid}/restrict")]
    public async Task<IActionResult> RestrictCompany([FromRoute] Guid id)
    {
        try
        {
            var updated = await _adminCompanyService.RestrictAccessAsync(id, GetActor());
            return Ok(updated);
        }
        catch (NotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Admin restrict failed for company {CompanyId}", id);
            return StatusCode(500, "Failed to restrict company access.");
        }
    }

    [HttpPost("companies/{id:guid}/block")]
    public async Task<IActionResult> BlockCompany([FromRoute] Guid id, [FromBody] AdminBlockRequestDto? request = null)
    {
        try
        {
            var updated = await _adminCompanyService.BlockCompanyAsync(id, GetActor(), request?.Reason);
            return Ok(updated);
        }
        catch (NotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Admin block failed for company {CompanyId}", id);
            return StatusCode(500, "Failed to block company.");
        }
    }

    [HttpPost("companies/{id:guid}/unblock")]
    public async Task<IActionResult> UnblockCompany([FromRoute] Guid id)
    {
        try
        {
            var updated = await _adminCompanyService.UnblockCompanyAsync(id, GetActor());
            return Ok(updated);
        }
        catch (NotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Admin unblock failed for company {CompanyId}", id);
            return StatusCode(500, "Failed to unblock company.");
        }
    }

    [HttpDelete("companies/{id:guid}")]
    public async Task<IActionResult> DeleteCompany([FromRoute] Guid id)
    {
        try
        {
            await _adminCompanyService.DeleteCompanyCascadeAsync(id, GetActor());
            return Ok();
        }
        catch (NotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Admin delete failed for company {CompanyId}", id);
            return StatusCode(500, "Failed to delete company.");
        }
    }

    [HttpGet("tickets")]
    public async Task<IActionResult> GetTickets([FromQuery] string? status = null)
    {
        var tickets = await _tickets.GetAllAsync(status);
        return Ok(tickets);
    }

    [HttpPost("tickets/{id:guid}/status")]
    public async Task<IActionResult> UpdateTicketStatus([FromRoute] Guid id, [FromBody] AdminTicketUpdateRequestDto request)
    {
        try
        {
            var actor = GetActor();
            var updated = await _tickets.UpdateStatusAsync(id, request.Status, request.Note, actor);

            if (string.Equals(updated.Status, "rejected", StringComparison.OrdinalIgnoreCase))
            {
                try
                {
                    await _adminCompanyService.BlockCompanyAsync(updated.CompanyId, actor, updated.Note);
                }
                catch (NotFoundException)
                {
                    _logger.LogWarning("Ticket {TicketId} rejected but company {CompanyId} was not found", id, updated.CompanyId);
                }
            }
            else if (string.Equals(updated.Status, "approved", StringComparison.OrdinalIgnoreCase))
            {
                try
                {
                    await _adminCompanyService.UnblockCompanyAsync(updated.CompanyId, actor);
                }
                catch (NotFoundException)
                {
                    _logger.LogWarning("Ticket {TicketId} approved but company {CompanyId} was not found", id, updated.CompanyId);
                }
            }

            return Ok(updated);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (NotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Admin ticket update failed for ticket {TicketId}", id);
            return StatusCode(500, "Failed to update verification ticket.");
        }
    }

    [HttpGet("audit")]
    public async Task<IActionResult> GetAudit([FromQuery] int limit = 100)
    {
        var entries = await _auditLog.GetRecentAsync(limit);
        return Ok(entries);
    }

    [HttpGet("events")]
    public async Task<IActionResult> GetEvents(
        [FromQuery] Guid? companyId = null,
        [FromQuery] string? entityType = null,
        [FromQuery] Guid? entityId = null,
        [FromQuery] string? action = null,
        [FromQuery] string? traceId = null,
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 30)
    {
        var result = await _auditEvents.GetAdminEventsAsync(new AuditEventFilter
        {
            CompanyId = companyId,
            EntityType = entityType,
            EntityId = entityId,
            Action = action,
            TraceId = traceId,
            FromUtc = from,
            ToUtc = to,
            Page = page,
            PageSize = pageSize
        });
        return Ok(result);
    }
}
