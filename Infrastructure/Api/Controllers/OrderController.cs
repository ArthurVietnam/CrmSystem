using Aplication.Attributes.Authorization;
using Aplication.Exceptions;
using Aplication.Services;
using CrmPridnestrovye.Caching;
using CrmPridnestrovye.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Dtos.OrderDto;
using Shared.Dtos.OrderServiceDto;
using Shared.Enums;

namespace CrmPridnestrovye.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrderController : ControllerBase
{
    private readonly OrderServices _orderServices;
    private readonly ILogger<OrderController> _logger;
    private readonly ICacheService _cacheService;

    public OrderController(OrderServices orderServices, ILogger<OrderController> logger, ICacheService cacheService)
    {
        _orderServices = orderServices;
        _logger = logger;
        _cacheService = cacheService;
    }

    [Authorize(Roles = "SuperUser")]
    [HttpGet("GetAll")]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var ordersFromDb = await _orderServices.GetAllAsync();
            return Ok(ordersFromDb);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching all orders");
            return StatusCode(500, "Failed to fetch orders.");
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
            var cacheKey = $"orders:{companyId}:{id}";
            var cached = await _cacheService.GetAsync<OrderReadDto>(cacheKey);
            if (cached != null)
                return Ok(cached);

            var orderFromDb = await _orderServices.GetByIdAsync(id, companyId);
            if (orderFromDb == null)
                return NotFound();

            await _cacheService.SetAsync(cacheKey, orderFromDb);
            return Ok(orderFromDb);
        }
        catch (NotFoundException)
        {
            return NotFound("Order not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching order with id {OrderId}", id);
            return StatusCode(500, "Failed to fetch order.");
        }
    }

    [AuthorizeByUser]
    [HttpPost("Create")]
    public async Task<IActionResult> Create([FromBody] OrderCreateDto request)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var order = await _orderServices.CreateOrderAsync(request, companyId);
            await _cacheService.RemoveAsync($"orders:{companyId}:all");
            return CreatedAtAction(nameof(GetById), new { id = order.Id }, order);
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
            _logger.LogError(ex, "Error while creating order");
            return StatusCode(500, "Failed to create order.");
        }
    }

    [AuthorizeCompanyOrAdmin]
    [HttpPut("Update/{id}")]
    public async Task<IActionResult> Update([FromBody] OrderUpdateDto request, [FromRoute] Guid id)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            await _orderServices.UpdateAsync(request, companyId, id);
            await _cacheService.RemoveAsync($"orders:{companyId}:all");
            await _cacheService.RemoveAsync($"orders:{companyId}:{id}");
            return Ok();
        }
        catch (NotFoundException)
        {
            return NotFound("Order or client not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while updating order with id {OrderId}", id);
            return StatusCode(500, "Failed to update order.");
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
            await _orderServices.DeleteAsync(id, companyId);
            await _cacheService.RemoveAsync($"orders:{companyId}:all");
            await _cacheService.RemoveAsync($"orders:{companyId}:{id}");
            return Ok();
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
            _logger.LogError(ex, "Error while deleting order with id {OrderId}", id);
            return StatusCode(500, "Failed to delete order.");
        }
    }

    [AuthorizeByUser]
    [HttpPost("AddService")]
    public async Task<IActionResult> AddService([FromBody] OrderServiceCreateDto request)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            await _orderServices.AddServiceToOrderAsync(request, companyId);
            await _cacheService.RemoveAsync($"orders:{companyId}:all");
            await _cacheService.RemoveAsync($"orders:{companyId}:{request.OrderId}");
            await _cacheService.RemoveAsync($"orderservices:order:{companyId}:{request.OrderId}");
            return Ok();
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
            _logger.LogError(ex, "Error while adding service to order");
            return StatusCode(500, "Failed to add service to order.");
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
            await _orderServices.UpdateStatusAsync(id, companyId, status);
            await _cacheService.RemoveAsync($"orders:{companyId}:all");
            await _cacheService.RemoveAsync($"orders:{companyId}:{id}");
            return Ok();
        }
        catch (NotFoundException)
        {
            return NotFound("Order not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while updating status for order with id {OrderId}", id);
            return StatusCode(500, "Failed to update order status.");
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
            var cacheKey = $"orders:{companyId}:all";
            var cached = await _cacheService.GetAsync<IReadOnlyList<OrderReadDto>>(cacheKey);
            if (cached != null)
                return Ok(cached);

            var ordersFromDb = await _orderServices.GetByCompanyAsync(companyId);
            await _cacheService.SetAsync(cacheKey, ordersFromDb);
            return Ok(ordersFromDb);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching orders for company");
            return StatusCode(500, "Failed to fetch orders.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("GetByClient/{clientId}")]
    public async Task<IActionResult> GetByClient([FromRoute] Guid clientId)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var ordersFromDb = await _orderServices.GetByClientAsync(clientId, companyId);
            return Ok(ordersFromDb);
        }
        catch (NotFoundException)
        {
            return NotFound("Client not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching orders for clientId: {ClientId}", clientId);
            return StatusCode(500, "Failed to fetch orders.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("GetByStatus")]
    public async Task<IActionResult> GetByStatus([FromQuery] StatusOfWork status)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var ordersFromDb = await _orderServices.GetByStatusAsync(status, companyId);
            return Ok(ordersFromDb);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching orders by status");
            return StatusCode(500, "Failed to fetch orders.");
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
            var ordersFromDb = await _orderServices.GetByDateRangeAsync(start, end, companyId);
            return Ok(ordersFromDb);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching orders by date range");
            return StatusCode(500, "Failed to fetch orders.");
        }
    }
}
