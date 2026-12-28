using System.Text.Json;
using CrmPridnestrovye.Dal.EntityFrameworkCore;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Shared.Dtos.AuditDto;

namespace CrmPridnestrovye.Services;

public sealed class AuditEventFilter
{
    public Guid? CompanyId { get; init; }
    public string? EntityType { get; init; }
    public Guid? EntityId { get; init; }
    public string? Action { get; init; }
    public string? TraceId { get; init; }
    public DateTime? FromUtc { get; init; }
    public DateTime? ToUtc { get; init; }
    public string? Search { get; init; }
    public int Page { get; init; } = 1;
    public int PageSize { get; init; } = 30;
}

public interface IAuditEventQueryService
{
    Task<AuditEventPageDto> GetCompanyEventsAsync(Guid companyId, AuditEventFilter filter);
    Task<AuditEventDetailDto?> GetCompanyEventDetailAsync(Guid companyId, Guid id);
    Task<AdminAuditEventPageDto> GetAdminEventsAsync(AuditEventFilter filter);
}

public sealed class AuditEventQueryService : IAuditEventQueryService
{
    private readonly ProjectDbContext _dbContext;

    public AuditEventQueryService(ProjectDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<AuditEventPageDto> GetCompanyEventsAsync(Guid companyId, AuditEventFilter filter)
    {
        var page = Math.Max(1, filter.Page);
        var pageSize = Math.Clamp(filter.PageSize, 1, 100);

        var query = ApplyCommonFilters(
            _dbContext.AuditEvents.AsNoTracking().Where(e => e.CompanyId == companyId),
            filter);

        if (filter.EntityId.HasValue)
        {
            var eid = filter.EntityId.Value;
            query = query.Where(e => e.EntityId == eid || e.ParentEntityId == eid);
        }

        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            var term = $"%{filter.Search.Trim()}%";
            query = query.Where(e =>
                EF.Functions.ILike(e.Summary, term) ||
                EF.Functions.ILike(e.ActorName, term) ||
                EF.Functions.ILike(e.TraceId, term));
        }

        var total = await query.CountAsync();
        var rows = await query
            .OrderByDescending(e => e.CreatedAtUtc)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(e => new
            {
                e.Id,
                e.CompanyId,
                e.EntityType,
                e.EntityId,
                e.ParentEntityId,
                e.Action,
                e.ActorType,
                e.ActorId,
                e.ActorName,
                e.TraceId,
                e.Summary,
                e.ChangedFieldsJson,
                e.CreatedAtUtc
            })
            .ToListAsync();

        var items = rows.Select(e => new AuditEventListItemDto
        {
            Id = e.Id,
            CompanyId = e.CompanyId,
            EntityType = e.EntityType,
            EntityId = e.EntityId,
            ParentEntityId = e.ParentEntityId,
            Action = e.Action,
            ActorType = e.ActorType,
            ActorId = e.ActorId,
            ActorName = e.ActorName,
            TraceId = e.TraceId,
            Summary = e.Summary,
            ChangedFields = ParseChangedFieldNames(e.ChangedFieldsJson),
            CreatedAtUtc = e.CreatedAtUtc
        }).ToList();

        return new AuditEventPageDto
        {
            Total = total,
            Page = page,
            PageSize = pageSize,
            Items = items
        };
    }

    public async Task<AuditEventDetailDto?> GetCompanyEventDetailAsync(Guid companyId, Guid id)
    {
        var entity = await _dbContext.AuditEvents
            .AsNoTracking()
            .FirstOrDefaultAsync(e => e.Id == id && e.CompanyId == companyId);

        if (entity == null) return null;

        var traceRows = await _dbContext.AuditEvents
            .AsNoTracking()
            .Where(e => e.CompanyId == companyId && e.TraceId == entity.TraceId)
            .OrderBy(e => e.CreatedAtUtc)
            .Take(100)
            .Select(e => new
            {
                e.Id,
                e.CompanyId,
                e.EntityType,
                e.EntityId,
                e.ParentEntityId,
                e.Action,
                e.ActorType,
                e.ActorId,
                e.ActorName,
                e.TraceId,
                e.Summary,
                e.ChangedFieldsJson,
                e.CreatedAtUtc
            })
            .ToListAsync();

        var diff = ParseDiff(entity.ChangedFieldsJson);

        return new AuditEventDetailDto
        {
            Id = entity.Id,
            CompanyId = entity.CompanyId,
            EntityType = entity.EntityType,
            EntityId = entity.EntityId,
            ParentEntityId = entity.ParentEntityId,
            Action = entity.Action,
            ActorType = entity.ActorType,
            ActorId = entity.ActorId,
            ActorName = entity.ActorName,
            TraceId = entity.TraceId,
            Summary = entity.Summary,
            ChangedFields = diff.Select(d => d.Field).ToList(),
            CreatedAtUtc = entity.CreatedAtUtc,
            BeforeJson = entity.BeforeJson,
            AfterJson = entity.AfterJson,
            Diff = diff,
            TraceEvents = traceRows.Select(e => new AuditEventListItemDto
            {
                Id = e.Id,
                CompanyId = e.CompanyId,
                EntityType = e.EntityType,
                EntityId = e.EntityId,
                ParentEntityId = e.ParentEntityId,
                Action = e.Action,
                ActorType = e.ActorType,
                ActorId = e.ActorId,
                ActorName = e.ActorName,
                TraceId = e.TraceId,
                Summary = e.Summary,
                ChangedFields = ParseChangedFieldNames(e.ChangedFieldsJson),
                CreatedAtUtc = e.CreatedAtUtc
            }).ToList()
        };
    }

    public async Task<AdminAuditEventPageDto> GetAdminEventsAsync(AuditEventFilter filter)
    {
        var page = Math.Max(1, filter.Page);
        var pageSize = Math.Clamp(filter.PageSize, 1, 100);

        var query = ApplyCommonFilters(_dbContext.AuditEvents.AsNoTracking(), filter);
        if (filter.CompanyId.HasValue)
        {
            query = query.Where(e => e.CompanyId == filter.CompanyId.Value);
        }

        if (filter.EntityId.HasValue)
        {
            var eid = filter.EntityId.Value;
            query = query.Where(e => e.EntityId == eid || e.ParentEntityId == eid);
        }

        var total = await query.CountAsync();

        // STRICT PRIVACY: never select Summary, BeforeJson, or AfterJson in AdminPanel queries.
        var rows = await query
            .OrderByDescending(e => e.CreatedAtUtc)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(e => new
            {
                e.Id,
                e.CompanyId,
                e.EntityType,
                e.EntityId,
                e.ParentEntityId,
                e.Action,
                e.ActorType,
                e.ActorName,
                e.TraceId,
                e.ChangedFieldsJson,
                e.CreatedAtUtc
            })
            .ToListAsync();

        var companyIds = rows.Select(r => r.CompanyId).Distinct().ToList();
        var companyNames = companyIds.Count == 0
            ? new Dictionary<Guid, string>()
            : await _dbContext.Set<Company>()
                .AsNoTracking()
                .Where(c => companyIds.Contains(c.Id))
                .ToDictionaryAsync(c => c.Id, c => c.Name);

        var items = rows.Select(e => new AdminAuditEventItemDto
        {
            Id = e.Id,
            CompanyId = e.CompanyId,
            CompanyName = companyNames.TryGetValue(e.CompanyId, out var name) ? name : string.Empty,
            EntityType = e.EntityType,
            EntityId = e.EntityId,
            ParentEntityId = e.ParentEntityId,
            Action = e.Action,
            ActorType = e.ActorType,
            ActorName = e.ActorName,
            TraceId = e.TraceId,
            ChangedFields = ParseChangedFieldNames(e.ChangedFieldsJson),
            CreatedAtUtc = e.CreatedAtUtc
        }).ToList();

        return new AdminAuditEventPageDto
        {
            Total = total,
            Page = page,
            PageSize = pageSize,
            Items = items
        };
    }

    private static IQueryable<AuditEvent> ApplyCommonFilters(IQueryable<AuditEvent> query, AuditEventFilter filter)
    {
        if (!string.IsNullOrWhiteSpace(filter.EntityType))
        {
            var entityType = filter.EntityType.Trim();
            query = query.Where(e => e.EntityType == entityType);
        }

        if (!string.IsNullOrWhiteSpace(filter.Action))
        {
            var action = filter.Action.Trim();
            query = query.Where(e => e.Action == action);
        }

        if (!string.IsNullOrWhiteSpace(filter.TraceId))
        {
            var traceId = filter.TraceId.Trim();
            query = query.Where(e => e.TraceId == traceId);
        }

        if (filter.FromUtc.HasValue)
        {
            var from = DateTime.SpecifyKind(filter.FromUtc.Value, DateTimeKind.Utc);
            query = query.Where(e => e.CreatedAtUtc >= from);
        }

        if (filter.ToUtc.HasValue)
        {
            var to = DateTime.SpecifyKind(filter.ToUtc.Value, DateTimeKind.Utc);
            query = query.Where(e => e.CreatedAtUtc <= to);
        }

        return query;
    }

    private static List<AuditChangedFieldDto> ParseDiff(string? changedFieldsJson)
    {
        if (string.IsNullOrWhiteSpace(changedFieldsJson)) return new();
        try
        {
            return JsonSerializer.Deserialize<List<AuditChangedFieldDto>>(
                       changedFieldsJson,
                       AuditTrailService.SerializerOptions)
                   ?? new();
        }
        catch
        {
            return new();
        }
    }

    private static List<string> ParseChangedFieldNames(string? changedFieldsJson)
    {
        return ParseDiff(changedFieldsJson).Select(d => d.Field).ToList();
    }
}
