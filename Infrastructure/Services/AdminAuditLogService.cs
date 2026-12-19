using System.Text.Json;
using Shared.Dtos.AdminDto;

namespace CrmPridnestrovye.Services;

public interface IAdminAuditLogService
{
    Task WriteAsync(
        string action,
        string actor,
        Guid? targetCompanyId,
        string? targetCompanyName,
        string? targetCompanyEmail,
        string details);

    Task<IReadOnlyList<AdminAuditEntryDto>> GetRecentAsync(int limit = 100);
}

public class AdminAuditLogService : IAdminAuditLogService
{
    private readonly string _logFilePath;
    private readonly SemaphoreSlim _lock = new(1, 1);

    public AdminAuditLogService(IConfiguration configuration)
    {
        var configuredDir = configuration["AdminSettings:AuditDir"];
        var dir = string.IsNullOrWhiteSpace(configuredDir) ? "/app/audit" : configuredDir;
        Directory.CreateDirectory(dir);
        _logFilePath = Path.Combine(dir, "admin-audit.jsonl");
    }

    public async Task WriteAsync(
        string action,
        string actor,
        Guid? targetCompanyId,
        string? targetCompanyName,
        string? targetCompanyEmail,
        string details)
    {
        var entry = new AdminAuditEntryDto
        {
            TimestampUtc = DateTime.UtcNow,
            Action = action,
            Actor = actor,
            TargetCompanyId = targetCompanyId,
            TargetCompanyName = targetCompanyName,
            TargetCompanyEmail = targetCompanyEmail,
            Details = details
        };

        var line = JsonSerializer.Serialize(entry) + Environment.NewLine;

        await _lock.WaitAsync();
        try
        {
            await File.AppendAllTextAsync(_logFilePath, line);
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task<IReadOnlyList<AdminAuditEntryDto>> GetRecentAsync(int limit = 100)
    {
        var capped = Math.Clamp(limit, 1, 500);

        await _lock.WaitAsync();
        try
        {
            if (!File.Exists(_logFilePath))
                return Array.Empty<AdminAuditEntryDto>();

            var lines = await File.ReadAllLinesAsync(_logFilePath);
            var entries = new List<AdminAuditEntryDto>(Math.Min(capped, lines.Length));

            for (var i = lines.Length - 1; i >= 0 && entries.Count < capped; i--)
            {
                if (string.IsNullOrWhiteSpace(lines[i])) continue;
                try
                {
                    var item = JsonSerializer.Deserialize<AdminAuditEntryDto>(lines[i]);
                    if (item != null) entries.Add(item);
                }
                catch
                {
                    // Skip malformed audit line without breaking the whole view.
                }
            }

            return entries;
        }
        finally
        {
            _lock.Release();
        }
    }
}
