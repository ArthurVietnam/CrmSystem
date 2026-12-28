using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.Json.Serialization;
using Aplication.Interfaces;
using CrmPridnestrovye.Dal.EntityFrameworkCore;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Shared.Dtos.AuditDto;

namespace CrmPridnestrovye.Services;

public sealed class AuditTrailService : IAuditTrailService
{
    public static readonly JsonSerializerOptions SerializerOptions = new()
    {
        WriteIndented = false,
        PropertyNamingPolicy = null,
        Converters = { new JsonStringEnumConverter() }
    };

    private readonly ProjectDbContext _dbContext;
    private readonly IRequestContext _requestContext;
    private readonly ILogger<AuditTrailService> _logger;

    public AuditTrailService(
        ProjectDbContext dbContext,
        IRequestContext requestContext,
        ILogger<AuditTrailService> logger)
    {
        _dbContext = dbContext;
        _requestContext = requestContext;
        _logger = logger;
    }

    public async Task RecordAsync(AuditEntryInput entry)
    {
        AuditEvent? auditEvent = null;
        try
        {
            var beforeJson = entry.Before == null ? null : JsonSerializer.Serialize(entry.Before, SerializerOptions);
            var afterJson = entry.After == null ? null : JsonSerializer.Serialize(entry.After, SerializerOptions);
            var diff = ComputeDiff(beforeJson, afterJson);
            var changedFieldsJson = JsonSerializer.Serialize(diff, SerializerOptions);

            auditEvent = new AuditEvent(
                companyId: entry.CompanyId,
                entityType: entry.EntityType,
                entityId: entry.EntityId,
                parentEntityId: entry.ParentEntityId,
                action: entry.Action,
                actorType: _requestContext.ActorType,
                actorId: _requestContext.ActorId,
                actorName: _requestContext.ActorName,
                traceId: _requestContext.TraceId,
                summary: entry.Summary,
                beforeJson: beforeJson,
                afterJson: afterJson,
                changedFieldsJson: changedFieldsJson);

            _dbContext.AuditEvents.Add(auditEvent);
            await _dbContext.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            if (auditEvent != null)
            {
                try
                {
                    _dbContext.Entry(auditEvent).State = EntityState.Detached;
                }
                catch
                {
                    // Ignore detach errors during best-effort audit recovery
                }
            }

            _logger.LogWarning(
                ex,
                "Failed to record audit event {EntityType}.{Action} for entity {EntityId} (company {CompanyId})",
                entry.EntityType,
                entry.Action,
                entry.EntityId,
                entry.CompanyId);
        }
    }

    public static List<AuditChangedFieldDto> ComputeDiff(string? beforeJson, string? afterJson)
    {
        var result = new List<AuditChangedFieldDto>();
        if (string.IsNullOrWhiteSpace(beforeJson) || string.IsNullOrWhiteSpace(afterJson))
        {
            return result;
        }

        if (JsonNode.Parse(beforeJson) is not JsonObject beforeObj ||
            JsonNode.Parse(afterJson) is not JsonObject afterObj)
        {
            return result;
        }

        var keys = new HashSet<string>(StringComparer.Ordinal);
        foreach (var kv in beforeObj) keys.Add(kv.Key);
        foreach (var kv in afterObj) keys.Add(kv.Key);

        foreach (var key in keys.OrderBy(k => k, StringComparer.Ordinal))
        {
            var beforeVal = beforeObj[key];
            var afterVal = afterObj[key];
            if (!JsonNode.DeepEquals(beforeVal, afterVal))
            {
                result.Add(new AuditChangedFieldDto
                {
                    Field = key,
                    From = NormalizeNode(beforeVal),
                    To = NormalizeNode(afterVal)
                });
            }
        }

        return result;
    }

    private static object? NormalizeNode(JsonNode? node)
    {
        if (node == null) return null;
        if (node is JsonValue value)
        {
            if (value.TryGetValue<bool>(out var b)) return b;
            if (value.TryGetValue<long>(out var l)) return l;
            if (value.TryGetValue<decimal>(out var d)) return d;
            if (value.TryGetValue<double>(out var dbl)) return dbl;
            if (value.TryGetValue<string>(out var s)) return s;
        }
        return node.DeepClone();
    }
}
