using Aplication.Attributes.Authorization;
using Aplication.Exceptions;
using Aplication.Interfaces;
using CrmPridnestrovye.Security;
using Microsoft.AspNetCore.Mvc;
using Shared.Dtos.CashDto;

namespace CrmPridnestrovye.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ShiftsController : ControllerBase
{
    private readonly ICashShiftService _shifts;
    private readonly ILogger<ShiftsController> _logger;

    public ShiftsController(ICashShiftService shifts, ILogger<ShiftsController> logger)
    {
        _shifts = shifts;
        _logger = logger;
    }

    private string? GetDeviceToken()
    {
        var raw = Request.Headers["X-Register-Token"].ToString().Trim();
        return string.IsNullOrEmpty(raw) ? null : raw;
    }

    private bool IsCompanyOwner() => User.IsInRole("Company");

    [AuthorizeByUser]
    [HttpGet("current")]
    public async Task<IActionResult> GetCurrent()
    {
        if (!User.TryGetCompanyId(out var companyId)) return Unauthorized();
        var status = await _shifts.GetCurrentStatusAsync(companyId, GetDeviceToken());
        return Ok(status);
    }

    [AuthorizeCompanyOrAdmin]
    [HttpPost("bind-device")]
    public async Task<IActionResult> BindDevice()
    {
        if (!User.TryGetCompanyId(out var companyId)) return Unauthorized();
        try
        {
            var result = await _shifts.BindDeviceAsync(companyId);
            return Ok(result);
        }
        catch (CashShiftException ex)
        {
            return StatusCode(ex.StatusCode, ex.ToPayload());
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to bind cash register device");
            return StatusCode(500, "Failed to bind device.");
        }
    }

    [AuthorizeCompanyOrAdmin]
    [HttpPost("unbind-device")]
    public async Task<IActionResult> UnbindDevice()
    {
        if (!User.TryGetCompanyId(out var companyId)) return Unauthorized();
        try
        {
            var register = await _shifts.UnbindDeviceAsync(companyId);
            return Ok(register);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to unbind cash register device");
            return StatusCode(500, "Failed to unbind device.");
        }
    }

    [AuthorizeCompanyOrAdmin]
    [HttpPost("open")]
    public async Task<IActionResult> Open([FromBody] OpenShiftRequestDto dto)
    {
        if (!User.TryGetCompanyId(out var companyId)) return Unauthorized();
        try
        {
            var shift = await _shifts.OpenShiftAsync(companyId, dto.OpeningFloat, GetDeviceToken());
            return Ok(shift);
        }
        catch (CashShiftException ex)
        {
            return StatusCode(ex.StatusCode, ex.ToPayload());
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to open cash shift");
            return StatusCode(500, "Failed to open shift.");
        }
    }

    [AuthorizeCompanyOrAdmin]
    [HttpPost("{id:guid}/close")]
    public async Task<IActionResult> Close([FromRoute] Guid id)
    {
        if (!User.TryGetCompanyId(out var companyId)) return Unauthorized();
        try
        {
            var detail = await _shifts.CloseShiftAsync(companyId, id);
            return Ok(detail);
        }
        catch (CashShiftException ex)
        {
            return StatusCode(ex.StatusCode, ex.ToPayload());
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to close cash shift {ShiftId}", id);
            return StatusCode(500, "Failed to close shift.");
        }
    }

    [AuthorizeByUser]
    [HttpPost("orders/{orderId:guid}/pay")]
    public async Task<IActionResult> PayOrder([FromRoute] Guid orderId, [FromBody] PayRequestDto dto)
    {
        if (!User.TryGetCompanyId(out var companyId)) return Unauthorized();
        try
        {
            // Employees/POS always verify the bound register token; Company portal laptop may pay into the open shift without it.
            var requireDevice = !IsCompanyOwner() || Request.Headers.ContainsKey("X-Register-Token");
            var shift = await _shifts.PayOrderAsync(companyId, orderId, dto, GetDeviceToken(), requireDevice);
            return Ok(shift);
        }
        catch (CashShiftException ex)
        {
            return StatusCode(ex.StatusCode, ex.ToPayload());
        }
        catch (NotFoundException)
        {
            return NotFound("Order not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to pay order {OrderId}", orderId);
            return StatusCode(500, "Failed to pay order.");
        }
    }

    [AuthorizeByUser]
    [HttpPost("appointments/{appointmentId:guid}/pay")]
    public async Task<IActionResult> PayAppointment([FromRoute] Guid appointmentId, [FromBody] PayRequestDto dto)
    {
        if (!User.TryGetCompanyId(out var companyId)) return Unauthorized();
        try
        {
            var requireDevice = !IsCompanyOwner() || Request.Headers.ContainsKey("X-Register-Token");
            var shift = await _shifts.PayAppointmentAsync(companyId, appointmentId, dto, GetDeviceToken(), requireDevice);
            return Ok(shift);
        }
        catch (CashShiftException ex)
        {
            return StatusCode(ex.StatusCode, ex.ToPayload());
        }
        catch (NotFoundException)
        {
            return NotFound("Appointment not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to pay appointment {AppointmentId}", appointmentId);
            return StatusCode(500, "Failed to pay appointment.");
        }
    }

    [AuthorizeCompanyOrAdmin]
    [HttpPost("refunds")]
    public async Task<IActionResult> CreateRefund([FromBody] CreateRefundRequestDto dto)
    {
        if (!User.TryGetCompanyId(out var companyId)) return Unauthorized();
        try
        {
            var refund = await _shifts.CreateRefundAsync(companyId, dto);
            return Ok(refund);
        }
        catch (CashShiftException ex)
        {
            return StatusCode(ex.StatusCode, ex.ToPayload());
        }
        catch (NotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to create refund");
            return StatusCode(500, "Failed to create refund.");
        }
    }

    [AuthorizeCompanyOrAdmin]
    [HttpGet]
    public async Task<IActionResult> GetShifts([FromQuery] int limit = 50)
    {
        if (!User.TryGetCompanyId(out var companyId)) return Unauthorized();
        var list = await _shifts.GetShiftsAsync(companyId, limit);
        return Ok(list);
    }

    [AuthorizeCompanyOrAdmin]
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetShiftDetail([FromRoute] Guid id)
    {
        if (!User.TryGetCompanyId(out var companyId)) return Unauthorized();
        var detail = await _shifts.GetShiftDetailAsync(companyId, id);
        if (detail == null) return NotFound("Cash shift not found");
        return Ok(detail);
    }

    [AuthorizeCompanyOrAdmin]
    [HttpGet("orders/{orderId:guid}/refunds")]
    public async Task<IActionResult> GetOrderRefunds([FromRoute] Guid orderId)
    {
        if (!User.TryGetCompanyId(out var companyId)) return Unauthorized();
        var refunds = await _shifts.GetDocumentRefundsAsync(companyId, orderId, null);
        return Ok(refunds);
    }

    [AuthorizeCompanyOrAdmin]
    [HttpGet("appointments/{appointmentId:guid}/refunds")]
    public async Task<IActionResult> GetAppointmentRefunds([FromRoute] Guid appointmentId)
    {
        if (!User.TryGetCompanyId(out var companyId)) return Unauthorized();
        var refunds = await _shifts.GetDocumentRefundsAsync(companyId, null, appointmentId);
        return Ok(refunds);
    }
}
