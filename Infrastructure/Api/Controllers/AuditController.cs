using Aplication.Attributes.Authorization;
using CrmPridnestrovye.Security;
using CrmPridnestrovye.Services;
using Microsoft.AspNetCore.Mvc;

namespace CrmPridnestrovye.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[AuthorizeCompanyOrAdmin]
public class AuditController : ControllerBase
{
    private readonly IAuditEventQueryService _auditQuery;

    public AuditController(IAuditEventQueryService auditQuery)
    {
        _auditQuery = auditQuery;
    }

    [HttpGet]
    public async Task<IActionResult> GetEvents(
        [FromQuery] string? entityType = null,
        [FromQuery] Guid? entityId = null,
        [FromQuery] string? action = null,
        [FromQuery] string? traceId = null,
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null,
        [FromQuery] string? search = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 30)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized("Company ID missing");

        var result = await _auditQuery.GetCompanyEventsAsync(companyId, new AuditEventFilter
        {
            EntityType = entityType,
            EntityId = entityId,
            Action = action,
            TraceId = traceId,
            FromUtc = from,
            ToUtc = to,
            Search = search,
            Page = page,
            PageSize = pageSize
        });

        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetEventDetail([FromRoute] Guid id)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized("Company ID missing");

        var detail = await _auditQuery.GetCompanyEventDetailAsync(companyId, id);
        if (detail == null) return NotFound("Audit event not found");

        return Ok(detail);
    }
}
