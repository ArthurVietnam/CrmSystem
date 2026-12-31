using Aplication.Attributes.Authorization;
using Aplication.Exceptions;
using Aplication.Services;
using CrmPridnestrovye.Caching;
using CrmPridnestrovye.Security;
using Microsoft.AspNetCore.Mvc;
using Shared.Dtos.ServiceDto;

namespace CrmPridnestrovye.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ServiceController : ControllerBase
{
    private readonly ServiceService _serviceService;
    private readonly ILogger<ServiceController> _logger;
    private readonly ICacheService _cacheService;

    public ServiceController(ServiceService serviceService, ILogger<ServiceController> logger, ICacheService cacheService)
    {
        _serviceService = serviceService;
        _logger = logger;
        _cacheService = cacheService;
    }

    [AuthorizeCompanyOrAdmin]
    [HttpPost("Create")]
    public async Task<IActionResult> Create([FromBody] ServiceCreateDto dto)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var result = await _serviceService.CreateAsync(dto, companyId);
            await _cacheService.RemoveAsync($"services:{companyId}:all");
            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }
        catch (ConflictException ex)
        {
            return Conflict(new { code = ex.Code, message = ex.Message });
        }
        catch (PlanLimitException ex)
        {
            return StatusCode(403, ex.ToPayload());
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while creating service");
            return StatusCode(500, "Failed to create service.");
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
            var cacheKey = $"services:{companyId}:{id}";
            var cached = await _cacheService.GetAsync<ServiceReadDto>(cacheKey);
            if (cached != null)
                return Ok(cached);

            var result = await _serviceService.GetByIdAsync(id, companyId);
            if (result == null)
                return NotFound();

            await _cacheService.SetAsync(cacheKey, result);
            return Ok(result);
        }
        catch (NotFoundException)
        {
            return NotFound("Service not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching service {ServiceId}", id);
            return StatusCode(500, "Failed to fetch service.");
        }
    }

    [AuthorizeCompanyOrAdmin]
    [HttpPut("Update")]
    public async Task<IActionResult> Update([FromBody] ServiceUpdateDto dto)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            await _serviceService.UpdateAsync(dto, companyId);
            await _cacheService.RemoveAsync($"services:{companyId}:{dto.Id}");
            await _cacheService.RemoveAsync($"services:{companyId}:all");
            return Ok();
        }
        catch (ConflictException ex)
        {
            return Conflict(new { code = ex.Code, message = ex.Message });
        }
        catch (NotFoundException)
        {
            return NotFound("Service not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while updating service {ServiceId}", dto.Id);
            return StatusCode(500, "Failed to update service.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("ByBarcode")]
    public async Task<IActionResult> GetByBarcode([FromQuery] string barcode)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var result = await _serviceService.GetByBarcodeAsync(barcode, companyId);
            if (result == null)
                return NotFound(new { code = "BARCODE_NOT_FOUND", message = "Service not found" });
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while looking up barcode");
            return StatusCode(500, "Failed to look up barcode.");
        }
    }

    [AuthorizeCompanyOrAdmin]
    [HttpPost("{id:guid}/stock")]
    public async Task<IActionResult> AdjustStock([FromRoute] Guid id, [FromBody] ServiceStockAdjustDto dto)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var result = await _serviceService.AdjustStockAsync(id, dto, companyId);
            await _cacheService.RemoveAsync($"services:{companyId}:{id}");
            await _cacheService.RemoveAsync($"services:{companyId}:all");
            return Ok(result);
        }
        catch (ConflictException ex)
        {
            return Conflict(new { code = ex.Code, message = ex.Message });
        }
        catch (NotFoundException)
        {
            return NotFound("Service not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while adjusting stock for {ServiceId}", id);
            return StatusCode(500, "Failed to adjust stock.");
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
            await _serviceService.DeleteAsync(id, companyId);
            await _cacheService.RemoveAsync($"services:{companyId}:{id}");
            await _cacheService.RemoveAsync($"services:{companyId}:all");
            return Ok();
        }
        catch (NotFoundException)
        {
            return NotFound("Service not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while deleting service {ServiceId}", id);
            return StatusCode(500, "Failed to delete service.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("Popular")]
    public async Task<IActionResult> GetPopular([FromQuery] int count = 5)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var safeCount = Math.Clamp(count, 1, 100);
            var cacheKey = $"services:popular:{companyId}:{safeCount}";
            var cached = await _cacheService.GetAsync<IEnumerable<ServiceReadDto>>(cacheKey);
            if (cached != null)
                return Ok(cached);

            var result = await _serviceService.GetPopularServicesAsync(companyId, safeCount);
            await _cacheService.SetAsync(cacheKey, result, 5);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching popular services for company");
            return StatusCode(500, "Failed to fetch popular services.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("Search")]
    public async Task<IActionResult> Search([FromQuery] string term)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var safeTerm = (term ?? string.Empty).Trim();
            var cacheKey = $"services:search:{companyId}:{safeTerm.ToLowerInvariant()}";
            var cached = await _cacheService.GetAsync<IEnumerable<ServiceReadDto>>(cacheKey);
            if (cached != null)
                return Ok(cached);

            var result = await _serviceService.SearchAsync(safeTerm, companyId);
            await _cacheService.SetAsync(cacheKey, result, 5);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while searching services");
            return StatusCode(500, "Failed to search services.");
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
            var cacheKey = $"services:{companyId}:all";
            var cached = await _cacheService.GetAsync<IEnumerable<ServiceReadDto>>(cacheKey);
            if (cached != null)
                return Ok(cached);

            var result = await _serviceService.GetByCompanyAsync(companyId);
            await _cacheService.SetAsync(cacheKey, result);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching services by company");
            return StatusCode(500, "Failed to fetch services.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("GetByDateRange")]
    public async Task<IActionResult> GetByDateRange([FromQuery] DateTime start, [FromQuery] DateTime end)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var result = await _serviceService.GetServicesByDateRangeAsync(start, end, companyId);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching services by date range");
            return StatusCode(500, "Failed to fetch services.");
        }
    }
}
