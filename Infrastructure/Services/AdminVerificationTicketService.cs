using System.Text.Json;
using Aplication.Exceptions;
using Shared.Dtos.AdminDto;

namespace CrmPridnestrovye.Services;

public interface IAdminVerificationTicketService
{
    Task<AdminVerificationTicketDto> CreateForCompanyAsync(
        Guid companyId,
        string companyName,
        string location,
        string email,
        string clientIp);

    Task<IReadOnlyList<AdminVerificationTicketDto>> GetAllAsync(string? status = null);

    Task<AdminVerificationTicketDto> UpdateStatusAsync(
        Guid ticketId,
        string status,
        string? note,
        string actor);
}

public class AdminVerificationTicketService : IAdminVerificationTicketService
{
    private static readonly HashSet<string> AllowedStatuses = new(StringComparer.OrdinalIgnoreCase)
    {
        "pending",
        "approved",
        "rejected",
    };

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        WriteIndented = true,
    };

    private readonly string _filePath;
    private readonly IAdminAuditLogService _auditLog;
    private readonly SemaphoreSlim _lock = new(1, 1);

    public AdminVerificationTicketService(IConfiguration configuration, IAdminAuditLogService auditLog)
    {
        _auditLog = auditLog;
        var configuredDir = configuration["AdminSettings:AuditDir"];
        var dir = string.IsNullOrWhiteSpace(configuredDir) ? "/app/audit" : configuredDir;
        Directory.CreateDirectory(dir);
        _filePath = Path.Combine(dir, "verification-tickets.json");
    }

    public async Task<AdminVerificationTicketDto> CreateForCompanyAsync(
        Guid companyId,
        string companyName,
        string location,
        string email,
        string clientIp)
    {
        var ticket = new AdminVerificationTicketDto
        {
            Id = Guid.NewGuid(),
            CompanyId = companyId,
            CompanyName = companyName,
            Location = location,
            Email = email,
            ClientIp = clientIp,
            Status = "pending",
            CreatedAtUtc = DateTime.UtcNow,
        };

        await _lock.WaitAsync();
        try
        {
            var list = await ReadUnsafeAsync();
            list.Add(ticket);
            await WriteUnsafeAsync(list);
        }
        finally
        {
            _lock.Release();
        }

        await _auditLog.WriteAsync(
            "ticket.created",
            clientIp,
            companyId,
            companyName,
            email,
            $"Verification ticket created (location: {location})");

        return ticket;
    }

    public async Task<IReadOnlyList<AdminVerificationTicketDto>> GetAllAsync(string? status = null)
    {
        await _lock.WaitAsync();
        try
        {
            var list = await ReadUnsafeAsync();
            IEnumerable<AdminVerificationTicketDto> query = list;

            if (!string.IsNullOrWhiteSpace(status) && !status.Equals("all", StringComparison.OrdinalIgnoreCase))
            {
                var normalized = status.Trim().ToLowerInvariant();
                query = query.Where(t => string.Equals(t.Status, normalized, StringComparison.OrdinalIgnoreCase));
            }

            return query
                .OrderBy(t => t.Status == "pending" ? 0 : t.Status == "approved" ? 1 : 2)
                .ThenByDescending(t => t.CreatedAtUtc)
                .ToList();
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task<AdminVerificationTicketDto> UpdateStatusAsync(
        Guid ticketId,
        string status,
        string? note,
        string actor)
    {
        var normalized = (status ?? string.Empty).Trim().ToLowerInvariant();
        if (!AllowedStatuses.Contains(normalized))
        {
            throw new ArgumentException("Status must be 'pending', 'approved', or 'rejected'.", nameof(status));
        }

        AdminVerificationTicketDto updated;

        await _lock.WaitAsync();
        try
        {
            var list = await ReadUnsafeAsync();
            var ticket = list.FirstOrDefault(t => t.Id == ticketId)
                         ?? throw new NotFoundException("Verification ticket not found");

            ticket.Status = normalized;
            if (note != null)
            {
                ticket.Note = string.IsNullOrWhiteSpace(note) ? null : note.Trim();
            }
            ticket.ReviewedAtUtc = normalized == "pending" ? null : DateTime.UtcNow;
            ticket.ReviewedBy = normalized == "pending" ? null : actor;

            await WriteUnsafeAsync(list);
            updated = ticket;
        }
        finally
        {
            _lock.Release();
        }

        var noteSuffix = string.IsNullOrWhiteSpace(updated.Note) ? string.Empty : $" · note: {updated.Note}";
        await _auditLog.WriteAsync(
            $"ticket.{normalized}",
            actor,
            updated.CompanyId,
            updated.CompanyName,
            updated.Email,
            $"Ticket {updated.Id.ToString()[..8]} -> {normalized}{noteSuffix}");

        return updated;
    }

    private async Task<List<AdminVerificationTicketDto>> ReadUnsafeAsync()
    {
        if (!File.Exists(_filePath))
            return new List<AdminVerificationTicketDto>();

        try
        {
            var json = await File.ReadAllTextAsync(_filePath);
            if (string.IsNullOrWhiteSpace(json))
                return new List<AdminVerificationTicketDto>();
            return JsonSerializer.Deserialize<List<AdminVerificationTicketDto>>(json)
                   ?? new List<AdminVerificationTicketDto>();
        }
        catch
        {
            return new List<AdminVerificationTicketDto>();
        }
    }

    private async Task WriteUnsafeAsync(List<AdminVerificationTicketDto> tickets)
    {
        var tempPath = _filePath + ".tmp";
        var json = JsonSerializer.Serialize(tickets, JsonOptions);
        await File.WriteAllTextAsync(tempPath, json);
        File.Move(tempPath, _filePath, overwrite: true);
    }
}
