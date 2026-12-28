using Aplication.Attributes.Authorization;
using Aplication.Exceptions;
using Aplication.Services;
using CrmPridnestrovye.Caching;
using CrmPridnestrovye.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Dtos.AppointmentDto;
using Shared.Dtos.AppointmentServiceDto;
using Shared.Enums;

namespace CrmPridnestrovye.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AppointmentController : ControllerBase
{
    private readonly AppointmentService _appointmentService;
    private readonly ILogger<AppointmentController> _logger;
    private readonly ICacheService _cacheService;

    public AppointmentController(
        AppointmentService appointmentService,
        ILogger<AppointmentController> logger,
        ICacheService cacheService)
    {
        _appointmentService = appointmentService;
        _logger = logger;
        _cacheService = cacheService;
    }

    [Authorize(Roles = "SuperUser")]
    [HttpGet("GetAll")]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var result = await _appointmentService.GetAllAsync();
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while getting all appointments.");
            return StatusCode(500, "Failed to fetch appointments.");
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
            var cacheKey = $"appointments:{companyId}:{id}";
            var cached = await _cacheService.GetAsync<AppointmentReadDto>(cacheKey);
            if (cached != null) return Ok(cached);

            var appointment = await _appointmentService.GetByIdAsync(id, companyId);
            await _cacheService.SetAsync(cacheKey, appointment);
            return Ok(appointment);
        }
        catch (NotFoundException)
        {
            return NotFound("Appointment not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while getting appointment {AppointmentId}", id);
            return StatusCode(500, "Failed to fetch appointment.");
        }
    }

    [AuthorizeByUser]
    [HttpPost("Create")]
    public async Task<IActionResult> Create([FromBody] AppointmentCreateDto dto)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var created = await _appointmentService.CreateAsync(dto, companyId);
            await _cacheService.RemoveAsync($"appointments:{companyId}:all");
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }
        catch (PlanLimitException ex)
        {
            return StatusCode(403, ex.ToPayload());
        }
        catch (NotFoundException)
        {
            return NotFound("Client not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while creating appointment.");
            return StatusCode(500, "Failed to create appointment.");
        }
    }

    [AuthorizeByUser]
    [HttpPost("AddService")]
    public async Task<IActionResult> AddService([FromBody] AppointmentServiceCreateDto dto)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            await _appointmentService.AddServiceToAppointmentAsync(dto, companyId);
            await _cacheService.RemoveAsync($"appointments:{companyId}:all");
            await _cacheService.RemoveAsync($"appointments:{companyId}:{dto.AppointmentId}");
            await _cacheService.RemoveAsync($"appointmentservices:appointment:{companyId}:{dto.AppointmentId}");
            return Ok();
        }
        catch (CashShiftException ex)
        {
            return StatusCode(ex.StatusCode, ex.ToPayload());
        }
        catch (NotFoundException)
        {
            return NotFound("Appointment or service not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while adding service to appointment.");
            return StatusCode(500, "Failed to add service to appointment.");
        }
    }

    [AuthorizeCompanyOrAdmin]
    [HttpPut("Update/{id}")]
    public async Task<IActionResult> Update([FromBody] AppointmentUpdateDto dto, [FromRoute] Guid id)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            await _appointmentService.UpdateAsync(dto, companyId, id);
            await _cacheService.RemoveAsync($"appointments:{companyId}:all");
            await _cacheService.RemoveAsync($"appointments:{companyId}:{id}");
            return Ok();
        }
        catch (NotFoundException)
        {
            return NotFound("Appointment not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while updating appointment {AppointmentId}", id);
            return StatusCode(500, "Failed to update appointment.");
        }
    }

    [AuthorizeCompanyOrAdmin]
    [HttpDelete("Delete/{id}")]
    public async Task<IActionResult> Delete([FromRoute] Guid id)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            await _appointmentService.DeleteAsync(id, companyId);
            await _cacheService.RemoveAsync($"appointments:{companyId}:all");
            await _cacheService.RemoveAsync($"appointments:{companyId}:{id}");
            return Ok();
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
            _logger.LogError(ex, "Error while deleting appointment {AppointmentId}", id);
            return StatusCode(500, "Failed to delete appointment.");
        }
    }

    [AuthorizeCompanyOrAdmin]
    [HttpPut("UpdateStatus/{id}")]
    public async Task<IActionResult> UpdateStatus([FromRoute] Guid id, [FromQuery] StatusOfWork status)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            await _appointmentService.UpdateStatusAsync(id, companyId, status);
            await _cacheService.RemoveAsync($"appointments:{companyId}:{id}");
            await _cacheService.RemoveAsync($"appointments:{companyId}:all");
            return Ok();
        }
        catch (NotFoundException)
        {
            return NotFound("Appointment not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while updating status for appointment {AppointmentId}", id);
            return StatusCode(500, "Failed to update appointment status.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("ByDate")]
    public async Task<IActionResult> GetByDate([FromQuery] DateTime date)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var cacheKey = $"appointments:date:{companyId}:{date.Date:yyyyMMdd}";
            var cached = await _cacheService.GetAsync<IReadOnlyList<AppointmentReadDto>>(cacheKey);
            if (cached != null) return Ok(cached);

            var result = await _appointmentService.GetByDateAsync(date, companyId);
            await _cacheService.SetAsync(cacheKey, result, 5);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while getting appointments by date");
            return StatusCode(500, "Failed to fetch appointments.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("ByStatus")]
    public async Task<IActionResult> GetByStatus([FromQuery] StatusOfWork status)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var cacheKey = $"appointments:status:{companyId}:{status}";
            var cached = await _cacheService.GetAsync<IReadOnlyList<AppointmentReadDto>>(cacheKey);
            if (cached != null) return Ok(cached);

            var result = await _appointmentService.GetByStatusAsync(status, companyId);
            await _cacheService.SetAsync(cacheKey, result, 5);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while getting appointments by status");
            return StatusCode(500, "Failed to fetch appointments.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("ByClient/{clientId}")]
    public async Task<IActionResult> GetByClient([FromRoute] Guid clientId)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var result = await _appointmentService.GetByClientAsync(clientId, companyId);
            return Ok(result);
        }
        catch (NotFoundException)
        {
            return NotFound("Client not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while getting appointments for client {ClientId}", clientId);
            return StatusCode(500, "Failed to fetch appointments.");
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
            var cacheKey = $"appointments:{companyId}:all";
            var cached = await _cacheService.GetAsync<IReadOnlyList<AppointmentReadDto>>(cacheKey);
            if (cached != null) return Ok(cached);

            var result = await _appointmentService.GetByCompany(companyId);
            await _cacheService.SetAsync(cacheKey, result);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching appointments for company");
            return StatusCode(500, "Failed to fetch appointments.");
        }
    }
}
