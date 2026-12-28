using Aplication.Attributes.Authorization;
using Aplication.Exceptions;
using Aplication.Services;
using CrmPridnestrovye.Caching;
using CrmPridnestrovye.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Dtos.OrderServiceDto;

namespace CrmPridnestrovye.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrderServiceController : ControllerBase
{
    private readonly OrderServiceService _orderServiceService;
    private readonly ILogger<OrderServiceController> _logger;
    private readonly ICacheService _cacheService;

    public OrderServiceController(OrderServiceService orderServiceService, ILogger<OrderServiceController> logger, ICacheService cacheService)
    {
        _orderServiceService = orderServiceService;
        _logger = logger;
        _cacheService = cacheService;
    }

    [Authorize(Roles = "SuperUser")]
    [HttpGet("GetAll")]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var orderServicesFromDb = await _orderServiceService.GetAllAsync();
            return Ok(orderServicesFromDb);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching all order services");
            return StatusCode(500, "Failed to fetch order services.");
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
            var cacheKey = $"orderservices:{companyId}:{id}";
            var cached = await _cacheService.GetAsync<OrderServiceReadDto>(cacheKey);
            if (cached != null)
                return Ok(cached);

            var orderServiceFromDb = await _orderServiceService.GetByIdAsync(id, companyId);
            if (orderServiceFromDb == null)
                return NotFound();

            await _cacheService.SetAsync(cacheKey, orderServiceFromDb);
            return Ok(orderServiceFromDb);
        }
        catch (CashShiftException ex)
        {
            return StatusCode(ex.StatusCode, ex.ToPayload());
        }
        catch (NotFoundException)
        {
            return NotFound("Order service not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching order service with id {OrderServiceId}", id);
            return StatusCode(500, "Failed to fetch order service.");
        }
    }

    [AuthorizeByUser]
    [HttpPost("Create")]
    public async Task<IActionResult> Create([FromBody] OrderServiceCreateDto request)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var orderService = await _orderServiceService.CreateAsync(request, companyId);
            await _cacheService.RemoveAsync($"orderservices:{companyId}:all");
            await _cacheService.RemoveAsync($"orderservices:order:{companyId}:{request.OrderId}");
            await _cacheService.RemoveAsync($"orderservices:service:{companyId}:{request.ServiceId}");
            return CreatedAtAction(nameof(GetById), new { id = orderService.Id }, orderService);
        }
        catch (CashShiftException ex)
        {
            return StatusCode(ex.StatusCode, ex.ToPayload());
        }
        catch (NotFoundException)
        {
            return NotFound("Order or service not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while creating order service");
            return StatusCode(500, "Failed to create order service.");
        }
    }

    [AuthorizeCompanyOrAdmin]
    [HttpPut("Update/{id}")]
    public async Task<IActionResult> Update([FromBody] OrderServiceUpdateDto request, [FromRoute] Guid id)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var orderId = await _orderServiceService.UpdateAsync(request, id, companyId);
            await _cacheService.RemoveAsync($"orderservices:{companyId}:all");
            await _cacheService.RemoveAsync($"orderservices:{companyId}:{id}");
            await _cacheService.RemoveAsync($"orderservices:order:{companyId}:{orderId}");
            await _cacheService.RemoveAsync($"orders:{companyId}:{orderId}");
            await _cacheService.RemoveAsync($"orders:{companyId}:all");
            return Ok();
        }
        catch (CashShiftException ex)
        {
            return StatusCode(ex.StatusCode, ex.ToPayload());
        }
        catch (NotFoundException)
        {
            return NotFound("Order service not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while updating order service with id {OrderServiceId}", id);
            return StatusCode(500, "Failed to update order service.");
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
            var orderId = await _orderServiceService.DeleteAsync(id, companyId);
            await _cacheService.RemoveAsync($"orderservices:{companyId}:all");
            await _cacheService.RemoveAsync($"orderservices:{companyId}:{id}");
            await _cacheService.RemoveAsync($"orderservices:order:{companyId}:{orderId}");
            await _cacheService.RemoveAsync($"orders:{companyId}:{orderId}");
            await _cacheService.RemoveAsync($"orders:{companyId}:all");
            return Ok();
        }
        catch (CashShiftException ex)
        {
            return StatusCode(ex.StatusCode, ex.ToPayload());
        }
        catch (NotFoundException)
        {
            return NotFound("Order service not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while deleting order service with id {OrderServiceId}", id);
            return StatusCode(500, "Failed to delete order service.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("GetByOrder/{orderId}")]
    public async Task<IActionResult> GetByOrder([FromRoute] Guid orderId)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var cacheKey = $"orderservices:order:{companyId}:{orderId}";
            var cached = await _cacheService.GetAsync<IReadOnlyList<OrderServiceReadDto>>(cacheKey);
            if (cached != null)
                return Ok(cached);

            var orderServicesFromDb = await _orderServiceService.GetByOrderAsync(orderId, companyId);
            await _cacheService.SetAsync(cacheKey, orderServicesFromDb);
            return Ok(orderServicesFromDb);
        }
        catch (NotFoundException)
        {
            return NotFound("Order not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching order services for orderId: {OrderId}", orderId);
            return StatusCode(500, "Failed to fetch order services.");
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
            var cacheKey = $"orderservices:service:{companyId}:{serviceId}";
            var cached = await _cacheService.GetAsync<IReadOnlyList<OrderServiceReadDto>>(cacheKey);
            if (cached != null)
                return Ok(cached);

            var orderServicesFromDb = await _orderServiceService.GetByServiceAsync(serviceId, companyId);
            await _cacheService.SetAsync(cacheKey, orderServicesFromDb);
            return Ok(orderServicesFromDb);
        }
        catch (NotFoundException)
        {
            return NotFound("Service not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching order services for serviceId: {ServiceId}", serviceId);
            return StatusCode(500, "Failed to fetch order services.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("CalculateTotal/{orderId}")]
    public async Task<IActionResult> CalculateOrderTotal([FromRoute] Guid orderId)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var total = await _orderServiceService.CalculateOrderTotalAsync(orderId, companyId);
            return Ok(total);
        }
        catch (NotFoundException)
        {
            return NotFound("Order not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while calculating total for orderId: {OrderId}", orderId);
            return StatusCode(500, "Failed to calculate order total.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("CalculateRevenue/{serviceId}")]
    public async Task<IActionResult> CalculateTotalRevenue([FromRoute] Guid serviceId)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var totalRevenue = await _orderServiceService.CalculateTotalRevenueForServiceAsync(serviceId, companyId);
            return Ok(totalRevenue);
        }
        catch (NotFoundException)
        {
            return NotFound("Service not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while calculating total revenue for serviceId: {ServiceId}", serviceId);
            return StatusCode(500, "Failed to calculate service revenue.");
        }
    }
}
