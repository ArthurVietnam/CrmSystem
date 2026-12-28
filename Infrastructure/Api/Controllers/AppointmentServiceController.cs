using Aplication.Attributes.Authorization;
using Aplication.Exceptions;
using Aplication.Services;
using CrmPridnestrovye.Caching;
using CrmPridnestrovye.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Dtos.AppointmentServiceDto;

namespace CrmPridnestrovye.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AppointmentServiceController : ControllerBase
{
    private readonly AppointmentServiceService _appointmentServiceService;
    private readonly ILogger<AppointmentServiceController> _logger;
    private readonly ICacheService _cacheService;

    public AppointmentServiceController(
        AppointmentServiceService appointmentServiceService,
        ILogger<AppointmentServiceController> logger,
        ICacheService cacheService)
    {
        _appointmentServiceService = appointmentServiceService;
        _logger = logger;
        _cacheService = cacheService;
    }

    [Authorize(Roles = "SuperUser")]
    [HttpGet("GetAll")]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var result = await _appointmentServiceService.GetAllAsync();
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching all appointment services");
            return StatusCode(500, "Failed to fetch appointment services.");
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
            var cacheKey = $"appointmentservices:{companyId}:{id}";
            var cached = await _cacheService.GetAsync<AppointmentServiceReadDto>(cacheKey);
            if (cached != null) return Ok(cached);

            var result = await _appointmentServiceService.GetByIdAsync(id, companyId);
            await _cacheService.SetAsync(cacheKey, result);
            return Ok(result);
        }
        catch (CashShiftException ex)
        {
            return StatusCode(ex.StatusCode, ex.ToPayload());
        }
        catch (NotFoundException)
        {
            return NotFound("Appointment service not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching appointment service {AppointmentServiceId}", id);
            return StatusCode(500, "Failed to fetch appointment service.");
        }
    }

    [AuthorizeByUser]
    [HttpPost("Create")]
    public async Task<IActionResult> Create([FromBody] AppointmentServiceCreateDto dto)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var result = await _appointmentServiceService.CreateAsync(dto, companyId);
            await _cacheService.RemoveAsync($"appointmentservices:appointment:{companyId}:{dto.AppointmentId}");
            await _cacheService.RemoveAsync($"appointmentservices:service:{companyId}:{dto.ServiceId}");
            await _cacheService.RemoveAsync($"appointmentservices:{companyId}:all");
            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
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
            _logger.LogError(ex, "Error while creating appointment service");
            return StatusCode(500, "Failed to create appointment service.");
        }
    }

    [AuthorizeCompanyOrAdmin]
    [HttpPut("Update/{id}")]
    public async Task<IActionResult> Update([FromBody] AppointmentServiceUpdateDto dto, [FromRoute] Guid id)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var appointmentId = await _appointmentServiceService.UpdateAsync(dto, id, companyId);
            await _cacheService.RemoveAsync($"appointmentservices:{companyId}:{id}");
            await _cacheService.RemoveAsync($"appointmentservices:{companyId}:all");
            await _cacheService.RemoveAsync($"appointmentservices:appointment:{companyId}:{appointmentId}");
            await _cacheService.RemoveAsync($"appointments:{companyId}:{appointmentId}");
            await _cacheService.RemoveAsync($"appointments:{companyId}:all");
            return Ok();
        }
        catch (CashShiftException ex)
        {
            return StatusCode(ex.StatusCode, ex.ToPayload());
        }
        catch (NotFoundException)
        {
            return NotFound("Appointment service not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while updating appointment service {AppointmentServiceId}", id);
            return StatusCode(500, "Failed to update appointment service.");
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
            var appointmentId = await _appointmentServiceService.DeleteAsync(id, companyId);
            await _cacheService.RemoveAsync($"appointmentservices:{companyId}:{id}");
            await _cacheService.RemoveAsync($"appointmentservices:{companyId}:all");
            await _cacheService.RemoveAsync($"appointmentservices:appointment:{companyId}:{appointmentId}");
            await _cacheService.RemoveAsync($"appointments:{companyId}:{appointmentId}");
            await _cacheService.RemoveAsync($"appointments:{companyId}:all");
            return Ok();
        }
        catch (CashShiftException ex)
        {
            return StatusCode(ex.StatusCode, ex.ToPayload());
        }
        catch (NotFoundException)
        {
            return NotFound("Appointment service not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while deleting appointment service {AppointmentServiceId}", id);
            return StatusCode(500, "Failed to delete appointment service.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("GetByAppointment/{appointmentId}")]
    public async Task<IActionResult> GetByAppointment([FromRoute] Guid appointmentId)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var cacheKey = $"appointmentservices:appointment:{companyId}:{appointmentId}";
            var cached = await _cacheService.GetAsync<IReadOnlyList<AppointmentServiceReadDto>>(cacheKey);
            if (cached != null) return Ok(cached);

            var result = await _appointmentServiceService.GetByAppointmentAsync(appointmentId, companyId);
            await _cacheService.SetAsync(cacheKey, result);
            return Ok(result);
        }
        catch (NotFoundException)
        {
            return NotFound("Appointment not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching appointment services for appointmentId: {AppointmentId}", appointmentId);
            return StatusCode(500, "Failed to fetch appointment services.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("GetByService/{serviceId}")]
    public async Task<IActionResult> GetByService([FromRoute] Guid serviceId)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var cacheKey = $"appointmentservices:service:{companyId}:{serviceId}";
            var cached = await _cacheService.GetAsync<IReadOnlyList<AppointmentServiceReadDto>>(cacheKey);
            if (cached != null) return Ok(cached);

            var result = await _appointmentServiceService.GetByServiceAsync(serviceId, companyId);
            await _cacheService.SetAsync(cacheKey, result);
            return Ok(result);
        }
        catch (NotFoundException)
        {
            return NotFound("Service not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching appointment services for serviceId: {ServiceId}", serviceId);
            return StatusCode(500, "Failed to fetch appointment services.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("CalculateTotal/{appointmentId}")]
    public async Task<IActionResult> CalculateTotal([FromRoute] Guid appointmentId)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var total = await _appointmentServiceService.CalculateAppointmentTotalAsync(appointmentId, companyId);
            return Ok(total);
        }
        catch (NotFoundException)
        {
            return NotFound("Appointment not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while calculating total for appointmentId: {AppointmentId}", appointmentId);
            return StatusCode(500, "Failed to calculate appointment total.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("CalculateRevenue/{serviceId}")]
    public async Task<IActionResult> CalculateRevenue([FromRoute] Guid serviceId)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var total = await _appointmentServiceService.CalculateTotalRevenueForServiceAsync(serviceId, companyId);
            return Ok(total);
        }
        catch (NotFoundException)
        {
            return NotFound("Service not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while calculating revenue for serviceId: {ServiceId}", serviceId);
            return StatusCode(500, "Failed to calculate service revenue.");
        }
    }
}
