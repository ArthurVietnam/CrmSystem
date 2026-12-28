using Aplication.Attributes.Authorization;
using Aplication.Exceptions;
using Aplication.Services;
using CrmPridnestrovye.Caching;
using CrmPridnestrovye.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Cors;
using Microsoft.AspNetCore.Mvc;
using Shared.Dtos.ClientDto;
using Shared.Enums;

namespace CrmPridnestrovye.Api.Controllers;

[ApiController]
[Route("api/[controller]")]

public class ClientController : ControllerBase
{
    private readonly ClientService _clientService;
    private readonly ILogger<ClientController> _logger;
    private readonly ICacheService _cacheService;

    public ClientController(ClientService clientService, ILogger<ClientController> logger, ICacheService cacheService)
    {
        _clientService = clientService;
        _logger = logger;
        _cacheService = cacheService;
    }
    
    [Authorize(Roles = "SuperUser")]
    [HttpGet("GetAll")]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var clientsFromDb = await _clientService.GetAllAsync();
            return Ok(clientsFromDb);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching all clients");
            return StatusCode(500, ex.Message);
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
            var cacheKey = $"clients:{companyId}:{id}";
            var cached = await _cacheService.GetAsync<ClientReadDto>(cacheKey);
            if (cached != null)
                return Ok(cached);

            var clientFromDb = await _clientService.GetByIdAsync(id, companyId);
            if (clientFromDb == null)
                return NotFound();

            await _cacheService.SetAsync(cacheKey, clientFromDb);
            return Ok(clientFromDb);
        }
        catch (NotFoundException)
        {
            return NotFound("Client not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching client with id {ClientId}", id);
            return StatusCode(500, "Failed to fetch client.");
        }
    }

    [AuthorizeCompanyOrAdmin]
    [HttpPost("Create")]
    public async Task<IActionResult> Create([FromBody] ClientCreateDto request)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var client = await _clientService.CreateAsync(request, companyId);
            await _cacheService.RemoveAsync($"clients:{companyId}:all");
            return CreatedAtAction(nameof(GetById), new { id = client.Id }, client);
        }
        catch (PlanLimitException ex)
        {
            return StatusCode(403, ex.ToPayload());
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while creating client");
            return StatusCode(500, "Failed to create client.");
        }
    }

    [AuthorizeCompanyOrAdmin]
    [HttpPut("Update/{id}")]
    public async Task<IActionResult> Update([FromBody] ClientUpdateDto request, [FromRoute] Guid id)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            await _clientService.UpdateAsync(request, companyId, id);
            await _cacheService.RemoveAsync($"clients:{companyId}:all");
            await _cacheService.RemoveAsync($"clients:{companyId}:{id}");
            return Ok();
        }
        catch (NotFoundException)
        {
            return NotFound("Client not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while updating client with id {ClientId}", id);
            return StatusCode(500, "Failed to update client.");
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
            await _clientService.DeleteAsync(id, companyId);
            await _cacheService.RemoveAsync($"clients:{companyId}:all");
            await _cacheService.RemoveAsync($"clients:{companyId}:{id}");
            return Ok();
        }
        catch (NotFoundException)
        {
            return NotFound("Client not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while deleting client with id {ClientId}", id);
            return StatusCode(500, "Failed to delete client.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("Search")]
    public async Task<ActionResult<IReadOnlyList<ClientReadDto>>> Search([FromQuery] string searchTerm)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var resultFromDb = await _clientService.SearchAsync(searchTerm, companyId);
            return Ok(resultFromDb);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while searching clients.");
            return StatusCode(500, "An error occurred while processing your request.");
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
            var cacheKey = $"clients:{companyId}:all";
            var cached = await _cacheService.GetAsync<IReadOnlyList<ClientReadDto>>(cacheKey);
            if (cached != null)
                return Ok(cached);

            var clientsFromDb = await _clientService.GetByCompanyAsync(companyId);
            await _cacheService.SetAsync(cacheKey, clientsFromDb);
            return Ok(clientsFromDb);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching clients for company");
            return StatusCode(500, "Failed to fetch clients.");
        }
    }
}
