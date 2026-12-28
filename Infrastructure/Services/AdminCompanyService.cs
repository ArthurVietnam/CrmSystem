using Aplication.Exceptions;
using CrmPridnestrovye.Dal.EntityFrameworkCore;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Shared.Dtos.AdminDto;

namespace CrmPridnestrovye.Services;

public interface IAdminCompanyService
{
    Task<IReadOnlyList<AdminCompanySummaryDto>> GetSummariesAsync();
    Task<AdminCompanySummaryDto> ExtendByDaysAsync(Guid companyId, int days, string actor);
    Task<AdminCompanySummaryDto> SetPlanAsync(Guid companyId, Shared.Enums.Subscribes subscribe, string actor);
    Task<AdminCompanySummaryDto> RestrictAccessAsync(Guid companyId, string actor);
    Task<AdminCompanySummaryDto> BlockCompanyAsync(Guid companyId, string actor, string? reason = null);
    Task<AdminCompanySummaryDto> UnblockCompanyAsync(Guid companyId, string actor);
    Task DeleteCompanyCascadeAsync(Guid companyId, string actor);
}

public class AdminCompanyService : IAdminCompanyService
{
    private readonly ProjectDbContext _dbContext;
    private readonly IAdminAuditLogService _auditLog;

    public AdminCompanyService(ProjectDbContext dbContext, IAdminAuditLogService auditLog)
    {
        _dbContext = dbContext;
        _auditLog = auditLog;
    }

    public async Task<IReadOnlyList<AdminCompanySummaryDto>> GetSummariesAsync()
    {
        var now = DateTime.UtcNow;

        return await _dbContext.Set<Company>()
            .AsNoTracking()
            .OrderByDescending(c => c.SubscriptionEnd)
            .Select(c => new AdminCompanySummaryDto
            {
                Id = c.Id,
                Name = c.Name,
                Location = c.Location,
                Email = c.Email,
                Subscribe = c.Subscribe,
                SubscriptionEnd = c.SubscriptionEnd,
                IsActive = c.SubscriptionEnd > now,
                IsBlocked = c.IsBlocked,
                ClientsCount = c.Clients.Count,
                UsersCount = c.Users.Count,
                OrdersCount = c.Orders.Count,
                AppointmentsCount = c.Appointments.Count
            })
            .ToListAsync();
    }

    public async Task<AdminCompanySummaryDto> ExtendByDaysAsync(Guid companyId, int days, string actor)
    {
        if (days < 1 || days > 3650)
            throw new ArgumentOutOfRangeException(nameof(days), "Days must be between 1 and 3650.");

        var company = await _dbContext.Set<Company>().FirstOrDefaultAsync(c => c.Id == companyId)
                      ?? throw new NotFoundException("Company not found");

        var previousEnd = company.SubscriptionEnd;
        company.ExtendSubscriptionByDays(days);
        await _dbContext.SaveChangesAsync();

        await _auditLog.WriteAsync(
            "company.extended",
            actor,
            company.Id,
            company.Name,
            company.Email,
            $"+{days}d ({previousEnd:yyyy-MM-dd} -> {company.SubscriptionEnd:yyyy-MM-dd})");

        return await BuildSummaryAsync(company.Id);
    }

    public async Task<AdminCompanySummaryDto> SetPlanAsync(Guid companyId, Shared.Enums.Subscribes subscribe, string actor)
    {
        var company = await _dbContext.Set<Company>().FirstOrDefaultAsync(c => c.Id == companyId)
                      ?? throw new NotFoundException("Company not found");

        var previous = company.Subscribe;
        company.SetPlan(subscribe);
        await _dbContext.SaveChangesAsync();

        await _auditLog.WriteAsync(
            "company.plan_changed",
            actor,
            company.Id,
            company.Name,
            company.Email,
            $"{previous} -> {subscribe}");

        return await BuildSummaryAsync(company.Id);
    }

    public async Task<AdminCompanySummaryDto> RestrictAccessAsync(Guid companyId, string actor)
    {
        var company = await _dbContext.Set<Company>().FirstOrDefaultAsync(c => c.Id == companyId)
                      ?? throw new NotFoundException("Company not found");

        var previousEnd = company.SubscriptionEnd;
        company.RestrictAccess();
        await _dbContext.SaveChangesAsync();

        await _auditLog.WriteAsync(
            "company.restricted",
            actor,
            company.Id,
            company.Name,
            company.Email,
            $"Access restricted (was {previousEnd:yyyy-MM-dd})");

        return await BuildSummaryAsync(company.Id);
    }

    public async Task<AdminCompanySummaryDto> BlockCompanyAsync(Guid companyId, string actor, string? reason = null)
    {
        var company = await _dbContext.Set<Company>().FirstOrDefaultAsync(c => c.Id == companyId)
                      ?? throw new NotFoundException("Company not found");

        company.Block();

        var userIds = await _dbContext.Set<User>()
            .Where(u => u.CompanyId == companyId)
            .Select(u => u.Id)
            .ToListAsync();

        var tokenOwnerIds = new List<Guid>(userIds) { companyId };
        await _dbContext.Set<RefreshToken>()
            .Where(rt => tokenOwnerIds.Contains(rt.UserId))
            .ExecuteDeleteAsync();

        await _dbContext.SaveChangesAsync();

        var reasonText = string.IsNullOrWhiteSpace(reason) ? "No reason provided" : reason.Trim();
        await _auditLog.WriteAsync(
            "company.blocked",
            actor,
            company.Id,
            company.Name,
            company.Email,
            $"Company blocked; revoked refresh tokens for {tokenOwnerIds.Count} account(s). Reason: {reasonText}");

        return await BuildSummaryAsync(company.Id);
    }

    public async Task<AdminCompanySummaryDto> UnblockCompanyAsync(Guid companyId, string actor)
    {
        var company = await _dbContext.Set<Company>().FirstOrDefaultAsync(c => c.Id == companyId)
                      ?? throw new NotFoundException("Company not found");

        if (company.IsBlocked)
        {
            company.Unblock();
            await _dbContext.SaveChangesAsync();

            await _auditLog.WriteAsync(
                "company.unblocked",
                actor,
                company.Id,
                company.Name,
                company.Email,
                "Company unblocked");
        }

        return await BuildSummaryAsync(company.Id);
    }

    public async Task DeleteCompanyCascadeAsync(Guid companyId, string actor)
    {
        var company = await _dbContext.Set<Company>().FirstOrDefaultAsync(c => c.Id == companyId)
                      ?? throw new NotFoundException("Company not found");

        var companyName = company.Name;
        var companyEmail = company.Email;

        await using var transaction = await _dbContext.Database.BeginTransactionAsync();

        var userIds = await _dbContext.Set<User>()
            .Where(u => u.CompanyId == companyId)
            .Select(u => u.Id)
            .ToListAsync();

        var tokenOwnerIds = new List<Guid>(userIds) { companyId };
        await _dbContext.Set<RefreshToken>()
            .Where(rt => tokenOwnerIds.Contains(rt.UserId))
            .ExecuteDeleteAsync();

        await _dbContext.Set<VerificationCode>()
            .Where(vc => vc.CompanyId == companyId)
            .ExecuteDeleteAsync();

        var orderIds = await _dbContext.Set<Order>()
            .Where(o => o.CompanyId == companyId)
            .Select(o => o.Id)
            .ToListAsync();

        if (orderIds.Count > 0)
        {
            await _dbContext.Set<OrderService>()
                .Where(os => orderIds.Contains(os.OrderId))
                .ExecuteDeleteAsync();
        }

        await _dbContext.Set<Order>()
            .Where(o => o.CompanyId == companyId)
            .ExecuteDeleteAsync();

        var appointmentIds = await _dbContext.Set<Appointment>()
            .Where(a => a.CompanyId == companyId)
            .Select(a => a.Id)
            .ToListAsync();

        if (appointmentIds.Count > 0)
        {
            await _dbContext.Set<AppointmentService>()
                .Where(asv => appointmentIds.Contains(asv.AppointmentId))
                .ExecuteDeleteAsync();
        }

        await _dbContext.Set<Appointment>()
            .Where(a => a.CompanyId == companyId)
            .ExecuteDeleteAsync();

        await _dbContext.Set<Service>()
            .Where(s => s.CompanyId == companyId)
            .ExecuteDeleteAsync();

        await _dbContext.Set<Client>()
            .Where(c => c.CompanyId == companyId)
            .ExecuteDeleteAsync();

        var refundIds = await _dbContext.CashRefunds
            .Where(r => r.CompanyId == companyId)
            .Select(r => r.Id)
            .ToListAsync();

        if (refundIds.Count > 0)
        {
            await _dbContext.CashRefundItems
                .Where(ri => refundIds.Contains(ri.RefundId))
                .ExecuteDeleteAsync();
        }

        await _dbContext.CashRefunds
            .Where(r => r.CompanyId == companyId)
            .ExecuteDeleteAsync();

        await _dbContext.CashShifts
            .Where(s => s.CompanyId == companyId)
            .ExecuteDeleteAsync();

        await _dbContext.CashRegisters
            .Where(r => r.CompanyId == companyId)
            .ExecuteDeleteAsync();

        await _dbContext.AuditEvents
            .Where(e => e.CompanyId == companyId)
            .ExecuteDeleteAsync();

        await _dbContext.Set<User>()
            .Where(u => u.CompanyId == companyId)
            .ExecuteDeleteAsync();

        await _dbContext.Set<Company>()
            .Where(c => c.Id == companyId)
            .ExecuteDeleteAsync();

        await transaction.CommitAsync();

        await _auditLog.WriteAsync(
            "company.deleted",
            actor,
            companyId,
            companyName,
            companyEmail,
            $"Cascade deleted ({userIds.Count} users, {orderIds.Count} orders, {appointmentIds.Count} appointments)");
    }

    private async Task<AdminCompanySummaryDto> BuildSummaryAsync(Guid companyId)
    {
        var now = DateTime.UtcNow;
        return await _dbContext.Set<Company>()
            .AsNoTracking()
            .Where(c => c.Id == companyId)
            .Select(c => new AdminCompanySummaryDto
            {
                Id = c.Id,
                Name = c.Name,
                Location = c.Location,
                Email = c.Email,
                Subscribe = c.Subscribe,
                SubscriptionEnd = c.SubscriptionEnd,
                IsActive = c.SubscriptionEnd > now,
                IsBlocked = c.IsBlocked,
                ClientsCount = c.Clients.Count,
                UsersCount = c.Users.Count,
                OrdersCount = c.Orders.Count,
                AppointmentsCount = c.Appointments.Count
            })
            .FirstAsync();
    }
}
