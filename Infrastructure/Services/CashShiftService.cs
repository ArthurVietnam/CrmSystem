using System.Security.Cryptography;
using System.Text;
using Aplication.Exceptions;
using Aplication.Interfaces;
using CrmPridnestrovye.Caching;
using CrmPridnestrovye.Dal.EntityFrameworkCore;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Shared.Dtos.CashDto;
using Shared.Enums;

namespace CrmPridnestrovye.Services;

public sealed class CashShiftService : ICashShiftService
{
    private readonly ProjectDbContext _db;
    private readonly IRequestContext _requestContext;
    private readonly IAuditTrailService _audit;
    private readonly ICacheService _cache;
    private readonly bool _cardPaymentsEnabled;

    public CashShiftService(
        ProjectDbContext db,
        IRequestContext requestContext,
        IAuditTrailService audit,
        ICacheService cache,
        IConfiguration configuration)
    {
        _db = db;
        _requestContext = requestContext;
        _audit = audit;
        _cache = cache;
        _cardPaymentsEnabled = configuration.GetValue("CashRegister:CardPaymentsEnabled", false);
    }

    public async Task<CurrentShiftStatusDto> GetCurrentStatusAsync(Guid companyId, string? deviceToken)
    {
        var register = await GetOrCreatePrimaryRegisterAsync(companyId);
        var openShift = await _db.CashShifts
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.RegisterId == register.Id && s.Status == CashShiftStatus.Open);

        CashShiftSummaryDto? summary = null;
        if (openShift != null)
        {
            var (salesCount, refundsCount) = await GetShiftCountsAsync(companyId, openShift.Id);
            summary = MapSummary(openShift, register.Name, salesCount, refundsCount);
        }

        return new CurrentShiftStatusDto
        {
            Register = MapRegister(register),
            DeviceMatches = VerifyDeviceToken(register, deviceToken),
            CardPaymentsEnabled = _cardPaymentsEnabled,
            Shift = summary,
            ServerTimeUtc = DateTime.UtcNow
        };
    }

    public async Task<BindDeviceResponseDto> BindDeviceAsync(Guid companyId)
    {
        var register = await GetOrCreatePrimaryRegisterAsync(companyId);
        if (!string.IsNullOrEmpty(register.DeviceTokenHash))
        {
            throw new CashShiftException(
                409,
                "REGISTER_ALREADY_BOUND",
                "Register is already bound to another device. Unbind it first in Company -> Shifts.");
        }

        var rawToken = GenerateDeviceToken();
        var hash = HashToken(rawToken);
        register.BindDevice(hash, _requestContext.ActorName);
        await _db.SaveChangesAsync();

        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "CashRegister",
            register.Id,
            "DeviceBound",
            $"Привязано устройство к кассе: {register.Name}",
            After: new { register.Id, register.Name, register.BoundByName, register.BoundAtUtc }));

        return new BindDeviceResponseDto
        {
            Register = MapRegister(register),
            DeviceToken = rawToken
        };
    }

    public async Task<CashRegisterDto> UnbindDeviceAsync(Guid companyId)
    {
        var register = await GetOrCreatePrimaryRegisterAsync(companyId);
        var prevBoundBy = register.BoundByName;
        var prevBoundAt = register.BoundAtUtc;
        register.UnbindDevice();
        await _db.SaveChangesAsync();

        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "CashRegister",
            register.Id,
            "DeviceUnbound",
            $"Отвязано устройство от кассы: {register.Name}",
            Before: new { register.Id, register.Name, BoundByName = prevBoundBy, BoundAtUtc = prevBoundAt }));

        return MapRegister(register);
    }

    public async Task<CashShiftSummaryDto> OpenShiftAsync(Guid companyId, decimal openingFloat, string? deviceToken)
    {
        if (openingFloat < 0)
        {
            throw new CashShiftException(400, "INVALID_FLOAT", "Opening float cannot be negative.");
        }

        var register = await GetOrCreatePrimaryRegisterAsync(companyId);
        EnsureDeviceBoundAndMatches(register, deviceToken);

        var exists = await _db.CashShifts
            .AnyAsync(s => s.RegisterId == register.Id && s.Status == CashShiftStatus.Open);
        if (exists)
        {
            throw new CashShiftException(409, "SHIFT_ALREADY_OPEN", "A cash shift is already open on this register.");
        }

        var shift = new CashShift(
            companyId,
            register.Id,
            openingFloat,
            _requestContext.ActorId,
            _requestContext.ActorName);

        _db.CashShifts.Add(shift);
        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            throw new CashShiftException(409, "SHIFT_ALREADY_OPEN", "A cash shift is already open on this register.");
        }

        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "CashShift",
            shift.Id,
            "ShiftOpened",
            $"Открыта смена ({register.Name}), размен: {shift.OpeningFloat:0.00}",
            After: SnapshotShift(shift)));

        return MapSummary(shift, register.Name, 0, 0);
    }

    public async Task<CashShiftDetailDto> CloseShiftAsync(Guid companyId, Guid shiftId)
    {
        await using var tx = await _db.Database.BeginTransactionAsync();
        var shift = await LockShiftByIdAsync(companyId, shiftId);
        if (shift == null)
            throw new CashShiftException(404, "SHIFT_NOT_FOUND", "Cash shift not found.");
        if (shift.Status == CashShiftStatus.Closed)
            throw new CashShiftException(409, "SHIFT_ALREADY_CLOSED", "Cash shift is already closed.");

        var before = SnapshotShift(shift);
        shift.Close(_requestContext.ActorId, _requestContext.ActorName);
        await _db.SaveChangesAsync();
        await tx.CommitAsync();

        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "CashShift",
            shift.Id,
            "ShiftClosed",
            $"Закрыта смена, выручка: {shift.NetRevenue:0.00}, в кассе: {shift.ExpectedCashInDrawer:0.00}",
            Before: before,
            After: SnapshotShift(shift)));

        return (await GetShiftDetailAsync(companyId, shift.Id))!;
    }

    private async Task<bool> DeductStockAsync(Guid companyId, IEnumerable<(Guid ServiceId, decimal Qty)> items)
    {
        var grouped = items
            .GroupBy(x => x.ServiceId)
            .ToDictionary(g => g.Key, g => g.Sum(x => x.Qty));
        if (grouped.Count == 0) return false;

        var ids = grouped.Keys.ToList();
        var services = await _db.Services
            .Where(s => s.CompanyId == companyId && ids.Contains(s.Id) && s.TrackStock)
            .ToListAsync();
        if (services.Count == 0) return false;

        foreach (var service in services)
        {
            if (grouped.TryGetValue(service.Id, out var qty) && qty > 0)
            {
                if (service.StockQty < qty)
                {
                    throw new CashShiftException(
                        StatusCodes.Status409Conflict,
                        "INSUFFICIENT_STOCK",
                        $"Недостаточно остатка «{service.ServiceName}»: доступно {service.StockQty:0.###}, нужно {qty:0.###}.",
                        availableCash: service.StockQty,
                        requestedAmount: qty);
                }
                service.AdjustStock(-qty);
            }
        }
        return true;
    }

    public async Task<CashShiftSummaryDto> PayOrderAsync(
        Guid companyId,
        Guid orderId,
        PayRequestDto dto,
        string? deviceToken,
        bool requireDeviceToken)
    {
        ValidatePaymentMethodEnabled(dto.PaymentMethod);
        var register = await GetOrCreatePrimaryRegisterAsync(companyId);
        if (requireDeviceToken)
        {
            EnsureDeviceBoundAndMatches(register, deviceToken);
        }

        await using var tx = await _db.Database.BeginTransactionAsync();
        var shift = await LockOpenShiftForSaleAsync(companyId, register.Id);

        var order = await _db.Orders
            .Include(o => o.OrderServices)
            .FirstOrDefaultAsync(o => o.Id == orderId && o.CompanyId == companyId);
        if (order == null)
            throw new NotFoundException("Order not found");
        if (order.PaymentStatus == PaymentStatus.Paid)
            throw new CashShiftException(409, "ALREADY_PAID", "Order is already paid.");

        var total = Math.Round(order.OrderServices.Sum(s => s.TotalPrice), 2);
        if (total <= 0)
            throw new CashShiftException(400, "EMPTY_DOCUMENT", "Order has no payable items.");

        var (cashAmount, cardAmount, tendered, changeDue) = CalculatePaymentBreakdown(total, dto);
        if (changeDue.HasValue && changeDue.Value > shift.ExpectedCashInDrawer)
        {
            throw new CashShiftException(
                409,
                "INSUFFICIENT_CHANGE_IN_DRAWER",
                $"Not enough cash in drawer for change: available {shift.ExpectedCashInDrawer:0.00}, change needed {changeDue.Value:0.00}.",
                availableCash: shift.ExpectedCashInDrawer,
                requestedAmount: changeDue.Value);
        }
        var before = new { order.Id, order.PaymentStatus, order.PaymentMethod, order.ShiftId };

        order.RecordPayment(shift.Id, dto.PaymentMethod, cashAmount, cardAmount, tendered, changeDue);
        shift.AddSale(cashAmount, cardAmount);
        var stockTouched = await DeductStockAsync(
            companyId,
            order.OrderServices
                .Where(x => x.ServiceId.HasValue)
                .Select(x => (x.ServiceId!.Value, (decimal)x.Count)));

        await _db.SaveChangesAsync();
        await tx.CommitAsync();

        await _cache.RemoveAsync($"orders:{companyId}:all");
        await _cache.RemoveAsync($"orders:{companyId}:{orderId}");
        if (stockTouched)
        {
            await _cache.RemoveAsync($"services:{companyId}:all");
        }

        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "Order",
            order.Id,
            "Paid",
            $"Оплачен заказ #{order.Id.ToString()[..8]} ({dto.PaymentMethod}): {total:0.00}",
            Before: before,
            After: new
            {
                order.Id,
                order.PaymentStatus,
                order.PaymentMethod,
                order.ShiftId,
                order.CashAmount,
                order.CardAmount,
                order.CashTendered,
                order.ChangeDue
            },
            ParentEntityId: shift.Id));

        var (salesCount, refundsCount) = await GetShiftCountsAsync(companyId, shift.Id);
        return MapSummary(shift, register.Name, salesCount, refundsCount);
    }

    public async Task<CashShiftSummaryDto> PayAppointmentAsync(
        Guid companyId,
        Guid appointmentId,
        PayRequestDto dto,
        string? deviceToken,
        bool requireDeviceToken)
    {
        ValidatePaymentMethodEnabled(dto.PaymentMethod);
        var register = await GetOrCreatePrimaryRegisterAsync(companyId);
        if (requireDeviceToken)
        {
            EnsureDeviceBoundAndMatches(register, deviceToken);
        }

        await using var tx = await _db.Database.BeginTransactionAsync();
        var shift = await LockOpenShiftForSaleAsync(companyId, register.Id);

        var appointment = await _db.Set<Appointment>()
            .Include(a => a.AppointmentServices)
            .FirstOrDefaultAsync(a => a.Id == appointmentId && a.CompanyId == companyId);
        if (appointment == null)
            throw new NotFoundException("Appointment not found");
        if (appointment.PaymentStatus == PaymentStatus.Paid)
            throw new CashShiftException(409, "ALREADY_PAID", "Appointment is already paid.");

        var total = Math.Round(appointment.AppointmentServices.Sum(s => s.TotalPrice), 2);
        if (total <= 0)
            throw new CashShiftException(400, "EMPTY_DOCUMENT", "Appointment has no payable items.");

        var (cashAmount, cardAmount, tendered, changeDue) = CalculatePaymentBreakdown(total, dto);
        if (changeDue.HasValue && changeDue.Value > shift.ExpectedCashInDrawer)
        {
            throw new CashShiftException(
                409,
                "INSUFFICIENT_CHANGE_IN_DRAWER",
                $"Not enough cash in drawer for change: available {shift.ExpectedCashInDrawer:0.00}, change needed {changeDue.Value:0.00}.",
                availableCash: shift.ExpectedCashInDrawer,
                requestedAmount: changeDue.Value);
        }
        var before = new { appointment.Id, appointment.PaymentStatus, appointment.PaymentMethod, appointment.ShiftId };

        appointment.RecordPayment(shift.Id, dto.PaymentMethod, cashAmount, cardAmount, tendered, changeDue);
        shift.AddSale(cashAmount, cardAmount);
        var stockTouched = await DeductStockAsync(
            companyId,
            appointment.AppointmentServices
                .Where(x => x.ServiceId.HasValue)
                .Select(x => (x.ServiceId!.Value, (decimal)x.Count)));

        await _db.SaveChangesAsync();
        await tx.CommitAsync();

        await _cache.RemoveAsync($"appointments:{companyId}:all");
        await _cache.RemoveAsync($"appointments:{companyId}:{appointmentId}");
        if (stockTouched)
        {
            await _cache.RemoveAsync($"services:{companyId}:all");
        }

        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "Appointment",
            appointment.Id,
            "Paid",
            $"Оплачена запись #{appointment.Id.ToString()[..8]} ({dto.PaymentMethod}): {total:0.00}",
            Before: before,
            After: new
            {
                appointment.Id,
                appointment.PaymentStatus,
                appointment.PaymentMethod,
                appointment.ShiftId,
                appointment.CashAmount,
                appointment.CardAmount,
                appointment.CashTendered,
                appointment.ChangeDue
            },
            ParentEntityId: shift.Id));

        var (salesCount, refundsCount) = await GetShiftCountsAsync(companyId, shift.Id);
        return MapSummary(shift, register.Name, salesCount, refundsCount);
    }

    public async Task<ShiftRefundLineDto> CreateRefundAsync(Guid companyId, CreateRefundRequestDto dto)
    {
        if ((dto.OrderId.HasValue ? 1 : 0) + (dto.AppointmentId.HasValue ? 1 : 0) != 1)
        {
            throw new CashShiftException(400, "INVALID_REFUND_TARGET", "Specify exactly one of OrderId or AppointmentId.");
        }
        ValidatePaymentMethodEnabled(dto.Method);

        var register = await GetOrCreatePrimaryRegisterAsync(companyId);
        await using var tx = await _db.Database.BeginTransactionAsync();
        var shift = await LockOpenShiftForSaleAsync(companyId, register.Id);

        Guid? originalShiftId;
        decimal totalPaid;
        decimal alreadyRefunded;
        Order? order = null;
        Appointment? appointment = null;
        var builtItems = new List<CashRefundItem>();
        decimal refundAmount;

        if (dto.OrderId.HasValue)
        {
            order = await _db.Orders
                .Include(o => o.OrderServices)
                .FirstOrDefaultAsync(o => o.Id == dto.OrderId.Value && o.CompanyId == companyId);
            if (order == null) throw new NotFoundException("Order not found");
            if (order.PaymentStatus != PaymentStatus.Paid)
                throw new CashShiftException(409, "NOT_PAID", "Cannot refund an unpaid order.");

            originalShiftId = order.ShiftId;
            totalPaid = Math.Round((order.CashAmount ?? 0m) + (order.CardAmount ?? 0m), 2);
            alreadyRefunded = order.RefundedAmount;

            if (dto.Items is { Count: > 0 })
            {
                var groupedItems = dto.Items
                    .GroupBy(i => i.OrderServiceId)
                    .Select(g => new { Id = g.Key, Quantity = g.Sum(x => (long)x.Quantity) })
                    .ToList();

                var orderLineIds = order.OrderServices.Select(s => s.Id).ToList();
                var priorQty = await _db.CashRefundItems
                    .Where(ri => ri.OrderServiceId.HasValue && orderLineIds.Contains(ri.OrderServiceId.Value))
                    .GroupBy(ri => ri.OrderServiceId!.Value)
                    .ToDictionaryAsync(g => g.Key, g => g.Sum(x => (long)x.Quantity));

                refundAmount = 0m;
                foreach (var reqItem in groupedItems)
                {
                    if (!reqItem.Id.HasValue || reqItem.Quantity <= 0)
                        throw new CashShiftException(400, "INVALID_REFUND_ITEM", "Invalid refund item quantity.");
                    var line = order.OrderServices.FirstOrDefault(s => s.Id == reqItem.Id.Value)
                        ?? throw new CashShiftException(400, "INVALID_REFUND_ITEM", "Order item not found.");
                    var refundedSoFar = priorQty.GetValueOrDefault(line.Id, 0);
                    if (refundedSoFar + reqItem.Quantity > line.Count)
                        throw new CashShiftException(409, "REFUND_QTY_EXCEEDED", $"Cannot refund more than remaining quantity for {line.ServiceNameSnapshot}.");

                    var qtyUint = (uint)reqItem.Quantity;
                    var lineAmt = Math.Round(line.Price * qtyUint, 2);
                    refundAmount += lineAmt;
                    builtItems.Add(new CashRefundItem(Guid.Empty, line.Id, null, line.ServiceNameSnapshot, qtyUint, line.Price, lineAmt));
                }
            }
            else
            {
                refundAmount = Math.Round(dto.Amount ?? 0m, 2);
            }
        }
        else
        {
            appointment = await _db.Set<Appointment>()
                .Include(a => a.AppointmentServices)
                .FirstOrDefaultAsync(a => a.Id == dto.AppointmentId!.Value && a.CompanyId == companyId);
            if (appointment == null) throw new NotFoundException("Appointment not found");
            if (appointment.PaymentStatus != PaymentStatus.Paid)
                throw new CashShiftException(409, "NOT_PAID", "Cannot refund an unpaid appointment.");

            originalShiftId = appointment.ShiftId;
            totalPaid = Math.Round((appointment.CashAmount ?? 0m) + (appointment.CardAmount ?? 0m), 2);
            alreadyRefunded = appointment.RefundedAmount;

            if (dto.Items is { Count: > 0 })
            {
                var groupedItems = dto.Items
                    .GroupBy(i => i.AppointmentServiceId)
                    .Select(g => new { Id = g.Key, Quantity = g.Sum(x => (long)x.Quantity) })
                    .ToList();

                var lineIds = appointment.AppointmentServices.Select(s => s.Id).ToList();
                var priorQty = await _db.CashRefundItems
                    .Where(ri => ri.AppointmentServiceId.HasValue && lineIds.Contains(ri.AppointmentServiceId.Value))
                    .GroupBy(ri => ri.AppointmentServiceId!.Value)
                    .ToDictionaryAsync(g => g.Key, g => g.Sum(x => (long)x.Quantity));

                refundAmount = 0m;
                foreach (var reqItem in groupedItems)
                {
                    if (!reqItem.Id.HasValue || reqItem.Quantity <= 0)
                        throw new CashShiftException(400, "INVALID_REFUND_ITEM", "Invalid refund item quantity.");
                    var line = appointment.AppointmentServices.FirstOrDefault(s => s.Id == reqItem.Id.Value)
                        ?? throw new CashShiftException(400, "INVALID_REFUND_ITEM", "Appointment item not found.");
                    var refundedSoFar = priorQty.GetValueOrDefault(line.Id, 0);
                    if (refundedSoFar + reqItem.Quantity > line.Count)
                        throw new CashShiftException(409, "REFUND_QTY_EXCEEDED", $"Cannot refund more than remaining quantity for {line.ServiceNameSnapshot}.");

                    var qtyUint = (uint)reqItem.Quantity;
                    var lineAmt = Math.Round(line.Price * qtyUint, 2);
                    refundAmount += lineAmt;
                    builtItems.Add(new CashRefundItem(Guid.Empty, null, line.Id, line.ServiceNameSnapshot, qtyUint, line.Price, lineAmt));
                }
            }
            else
            {
                refundAmount = Math.Round(dto.Amount ?? 0m, 2);
            }
        }

        var remaining = Math.Round(totalPaid - alreadyRefunded, 2);
        if (refundAmount <= 0)
            throw new CashShiftException(400, "INVALID_REFUND_AMOUNT", "Refund amount must be positive.");
        if (refundAmount > remaining)
            throw new CashShiftException(409, "REFUND_EXCEEDS_REMAINING", $"Refund exceeds remaining refundable amount ({remaining:0.00}).", remaining, refundAmount);

        if (dto.Method == PaymentMethod.Cash && refundAmount > shift.ExpectedCashInDrawer)
        {
            throw new CashShiftException(
                409,
                "INSUFFICIENT_CASH_IN_DRAWER",
                $"Not enough cash in drawer: available {shift.ExpectedCashInDrawer:0.00}, requested {refundAmount:0.00}.",
                availableCash: shift.ExpectedCashInDrawer,
                requestedAmount: refundAmount);
        }

        var refund = new CashRefund(
            companyId,
            shift.Id,
            originalShiftId,
            order?.Id,
            appointment?.Id,
            refundAmount,
            dto.Method,
            dto.Reason,
            _requestContext.ActorId,
            _requestContext.ActorName);

        foreach (var item in builtItems)
        {
            refund.Items.Add(new CashRefundItem(
                refund.Id,
                item.OrderServiceId,
                item.AppointmentServiceId,
                item.ServiceNameSnapshot,
                item.Quantity,
                item.UnitPrice,
                item.Amount));
        }

        _db.CashRefunds.Add(refund);
        order?.RecordRefund(refundAmount);
        appointment?.RecordRefund(refundAmount);
        shift.AddRefund(dto.Method, refundAmount);

        await _db.SaveChangesAsync();
        await tx.CommitAsync();

        if (order != null)
        {
            await _cache.RemoveAsync($"orders:{companyId}:all");
            await _cache.RemoveAsync($"orders:{companyId}:{order.Id}");
        }
        if (appointment != null)
        {
            await _cache.RemoveAsync($"appointments:{companyId}:all");
            await _cache.RemoveAsync($"appointments:{companyId}:{appointment.Id}");
        }

        var docLabel = order != null ? $"заказ #{order.Id.ToString()[..8]}" : $"запись #{appointment!.Id.ToString()[..8]}";
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "CashRefund",
            refund.Id,
            "RefundCreated",
            $"Возврат ({docLabel}): {refund.Amount:0.00} ({refund.Method})",
            After: new
            {
                refund.Id,
                refund.ShiftId,
                refund.OriginalShiftId,
                refund.OrderId,
                refund.AppointmentId,
                refund.Amount,
                refund.Method,
                refund.Reason
            },
            ParentEntityId: shift.Id));

        return MapRefund(refund);
    }

    public async Task<IReadOnlyList<CashShiftSummaryDto>> GetShiftsAsync(Guid companyId, int limit = 50)
    {
        var take = Math.Clamp(limit, 1, 200);
        var shifts = await _db.CashShifts
            .AsNoTracking()
            .Include(s => s.Register)
            .Where(s => s.CompanyId == companyId)
            .OrderBy(s => s.Status) // Open (0) always on top
            .ThenByDescending(s => s.OpenedAtUtc)
            .Take(take)
            .ToListAsync();

        var shiftIds = shifts.Select(s => s.Id).ToList();
        if (shiftIds.Count == 0) return Array.Empty<CashShiftSummaryDto>();

        var orderCounts = await _db.Orders
            .AsNoTracking()
            .Where(o => o.CompanyId == companyId && o.ShiftId.HasValue && shiftIds.Contains(o.ShiftId.Value) && o.PaymentStatus == PaymentStatus.Paid)
            .GroupBy(o => o.ShiftId!.Value)
            .ToDictionaryAsync(g => g.Key, g => g.Count());

        var apptCounts = await _db.Set<Appointment>()
            .AsNoTracking()
            .Where(a => a.CompanyId == companyId && a.ShiftId.HasValue && shiftIds.Contains(a.ShiftId.Value) && a.PaymentStatus == PaymentStatus.Paid)
            .GroupBy(a => a.ShiftId!.Value)
            .ToDictionaryAsync(g => g.Key, g => g.Count());

        var refundCounts = await _db.CashRefunds
            .AsNoTracking()
            .Where(r => r.CompanyId == companyId && shiftIds.Contains(r.ShiftId))
            .GroupBy(r => r.ShiftId)
            .ToDictionaryAsync(g => g.Key, g => g.Count());

        return shifts
            .Select(s => MapSummary(
                s,
                s.Register?.Name ?? "Основная касса",
                orderCounts.GetValueOrDefault(s.Id, 0) + apptCounts.GetValueOrDefault(s.Id, 0),
                refundCounts.GetValueOrDefault(s.Id, 0)))
            .ToList();
    }

    public async Task<CashShiftDetailDto?> GetShiftDetailAsync(Guid companyId, Guid shiftId)
    {
        var shift = await _db.CashShifts
            .AsNoTracking()
            .Include(s => s.Register)
            .FirstOrDefaultAsync(s => s.Id == shiftId && s.CompanyId == companyId);
        if (shift == null) return null;

        var orders = await _db.Orders
            .AsNoTracking()
            .Include(o => o.OrderServices)
            .Where(o => o.CompanyId == companyId && o.ShiftId == shiftId && o.PaymentStatus == PaymentStatus.Paid)
            .ToListAsync();

        var appointments = await _db.Set<Appointment>()
            .AsNoTracking()
            .Include(a => a.AppointmentServices)
            .Where(a => a.CompanyId == companyId && a.ShiftId == shiftId && a.PaymentStatus == PaymentStatus.Paid)
            .ToListAsync();

        var refunds = await _db.CashRefunds
            .AsNoTracking()
            .Include(r => r.Items)
            .Where(r => r.CompanyId == companyId && r.ShiftId == shiftId)
            .OrderByDescending(r => r.CreatedAtUtc)
            .ToListAsync();

        var soldItems = new List<ShiftSoldItemDto>();
        foreach (var o in orders)
        {
            foreach (var line in o.OrderServices)
            {
                soldItems.Add(new ShiftSoldItemDto
                {
                    SourceType = "Order",
                    SourceId = o.Id,
                    LineId = line.Id,
                    ServiceNameSnapshot = line.ServiceNameSnapshot,
                    Quantity = line.Count,
                    UnitPrice = line.Price,
                    TotalPrice = line.TotalPrice,
                    PaymentMethod = o.PaymentMethod,
                    PaidAtUtc = o.PaidAtUtc ?? o.Date
                });
            }
        }
        foreach (var a in appointments)
        {
            foreach (var line in a.AppointmentServices)
            {
                soldItems.Add(new ShiftSoldItemDto
                {
                    SourceType = "Appointment",
                    SourceId = a.Id,
                    LineId = line.Id,
                    ServiceNameSnapshot = line.ServiceNameSnapshot,
                    Quantity = line.Count,
                    UnitPrice = line.Price,
                    TotalPrice = line.TotalPrice,
                    PaymentMethod = a.PaymentMethod,
                    PaidAtUtc = a.PaidAtUtc ?? a.Date
                });
            }
        }

        soldItems = soldItems.OrderByDescending(x => x.PaidAtUtc).ToList();

        return new CashShiftDetailDto
        {
            Id = shift.Id,
            RegisterId = shift.RegisterId,
            RegisterName = shift.Register?.Name ?? "Основная касса",
            Status = shift.Status,
            IsExpired = shift.IsExpired(),
            OpenedAtUtc = shift.OpenedAtUtc,
            ExpiresAtUtc = shift.ExpiresAtUtc,
            ClosedAtUtc = shift.ClosedAtUtc,
            OpenedByName = shift.OpenedByName,
            ClosedByName = shift.ClosedByName,
            OpeningFloat = shift.OpeningFloat,
            CashSalesTotal = shift.CashSalesTotal,
            CardSalesTotal = shift.CardSalesTotal,
            CashRefundsTotal = shift.CashRefundsTotal,
            CardRefundsTotal = shift.CardRefundsTotal,
            ExpectedCashInDrawer = shift.ExpectedCashInDrawer,
            NetRevenue = shift.NetRevenue,
            SalesCount = orders.Count + appointments.Count,
            RefundsCount = refunds.Count,
            SoldItems = soldItems,
            Refunds = refunds.Select(MapRefund).ToList()
        };
    }

    public async Task<IReadOnlyList<ShiftRefundLineDto>> GetDocumentRefundsAsync(Guid companyId, Guid? orderId, Guid? appointmentId)
    {
        var query = _db.CashRefunds
            .AsNoTracking()
            .Include(r => r.Items)
            .Where(r => r.CompanyId == companyId);

        if (orderId.HasValue) query = query.Where(r => r.OrderId == orderId.Value);
        else if (appointmentId.HasValue) query = query.Where(r => r.AppointmentId == appointmentId.Value);
        else return Array.Empty<ShiftRefundLineDto>();

        var list = await query.OrderByDescending(r => r.CreatedAtUtc).ToListAsync();
        return list.Select(MapRefund).ToList();
    }

    // --- Pure validation helpers (also exercised by scratch runtime verification) ---

    public static (decimal cashAmount, decimal cardAmount, decimal? cashTendered, decimal? changeDue)
        CalculatePaymentBreakdown(decimal total, PayRequestDto dto)
    {
        total = Math.Round(total, 2);
        if (dto.PaymentMethod == PaymentMethod.Cash)
        {
            var tendered = Math.Round(dto.CashTendered ?? 0m, 2);
            if (tendered < total)
            {
                throw new CashShiftException(
                    400,
                    "INSUFFICIENT_TENDERED",
                    $"Cash tendered ({tendered:0.00}) is less than total ({total:0.00}).");
            }
            return (total, 0m, tendered, Math.Round(tendered - total, 2));
        }

        if (dto.PaymentMethod == PaymentMethod.Card)
        {
            return (0m, total, null, null);
        }

        var cash = Math.Round(dto.CashAmount ?? 0m, 2);
        var card = Math.Round(dto.CardAmount ?? 0m, 2);
        if (cash <= 0 || card <= 0 || Math.Abs((cash + card) - total) > 0.01m)
        {
            throw new CashShiftException(400, "INVALID_PAYMENT_AMOUNT", "Cash + card must equal order total.");
        }
        var mixedTendered = Math.Round(dto.CashTendered ?? cash, 2);
        if (mixedTendered < cash)
        {
            throw new CashShiftException(400, "INSUFFICIENT_TENDERED", "Cash tendered is less than cash part.");
        }
        return (cash, card, mixedTendered, Math.Round(mixedTendered - cash, 2));
    }

    public static string HashToken(string rawToken)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(rawToken));
        return Convert.ToHexString(bytes).ToLowerInvariant();
    }

    public static bool VerifyDeviceToken(CashRegister register, string? rawToken)
    {
        if (string.IsNullOrEmpty(register.DeviceTokenHash) || string.IsNullOrWhiteSpace(rawToken))
            return false;

        var expected = Encoding.UTF8.GetBytes(register.DeviceTokenHash);
        var actual = Encoding.UTF8.GetBytes(HashToken(rawToken.Trim()));
        return expected.Length == actual.Length && CryptographicOperations.FixedTimeEquals(expected, actual);
    }

    private void ValidatePaymentMethodEnabled(PaymentMethod method)
    {
        if (method != PaymentMethod.Cash && !_cardPaymentsEnabled)
        {
            throw new CashShiftException(400, "CARD_PAYMENTS_DISABLED", "Card and mixed payments are temporarily disabled.");
        }
    }

    private static void EnsureDeviceBoundAndMatches(CashRegister register, string? deviceToken)
    {
        if (string.IsNullOrEmpty(register.DeviceTokenHash))
        {
            throw new CashShiftException(403, "REGISTER_NOT_BOUND", "This register is not bound to any device yet.");
        }
        if (!VerifyDeviceToken(register, deviceToken))
        {
            throw new CashShiftException(403, "REGISTER_DEVICE_MISMATCH", "This device is not authorized as the cash register.");
        }
    }

    private async Task<CashRegister> GetOrCreatePrimaryRegisterAsync(Guid companyId)
    {
        var register = await _db.CashRegisters
            .OrderBy(r => r.CreatedAtUtc)
            .FirstOrDefaultAsync(r => r.CompanyId == companyId && r.IsActive);
        if (register != null) return register;

        register = new CashRegister(companyId, "Основная касса");
        _db.CashRegisters.Add(register);
        await _db.SaveChangesAsync();
        return register;
    }

    private async Task<CashShift> LockOpenShiftForSaleAsync(Guid companyId, Guid registerId)
    {
        var shift = await _db.CashShifts
            .FromSqlInterpolated($"SELECT * FROM \"CashShifts\" WHERE \"CompanyId\" = {companyId} AND \"RegisterId\" = {registerId} AND \"Status\" = 0 FOR UPDATE")
            .FirstOrDefaultAsync();

        if (shift == null)
        {
            throw new CashShiftException(409, "SHIFT_NOT_OPEN", "No open cash shift. Ask an administrator to open a shift.");
        }
        if (shift.IsExpired())
        {
            throw new CashShiftException(409, "SHIFT_EXPIRED", "The 12-hour shift limit has been reached. Close the shift to continue.");
        }
        return shift;
    }

    private async Task<CashShift?> LockShiftByIdAsync(Guid companyId, Guid shiftId)
    {
        return await _db.CashShifts
            .FromSqlInterpolated($"SELECT * FROM \"CashShifts\" WHERE \"Id\" = {shiftId} AND \"CompanyId\" = {companyId} FOR UPDATE")
            .FirstOrDefaultAsync();
    }

    private async Task<(int salesCount, int refundsCount)> GetShiftCountsAsync(Guid companyId, Guid shiftId)
    {
        var ordersCount = await _db.Orders.CountAsync(o => o.CompanyId == companyId && o.ShiftId == shiftId && o.PaymentStatus == PaymentStatus.Paid);
        var apptsCount = await _db.Set<Appointment>().CountAsync(a => a.CompanyId == companyId && a.ShiftId == shiftId && a.PaymentStatus == PaymentStatus.Paid);
        var refundsCount = await _db.CashRefunds.CountAsync(r => r.CompanyId == companyId && r.ShiftId == shiftId);
        return (ordersCount + apptsCount, refundsCount);
    }

    private static string GenerateDeviceToken()
    {
        var bytes = RandomNumberGenerator.GetBytes(32);
        return Convert.ToBase64String(bytes).Replace('+', '-').Replace('/', '_').TrimEnd('=');
    }

    private static object SnapshotShift(CashShift s) => new
    {
        s.Id,
        s.RegisterId,
        s.Status,
        s.OpenedAtUtc,
        s.ExpiresAtUtc,
        s.ClosedAtUtc,
        s.OpeningFloat,
        s.CashSalesTotal,
        s.CardSalesTotal,
        s.CashRefundsTotal,
        s.CardRefundsTotal,
        s.ExpectedCashInDrawer,
        s.NetRevenue
    };

    private static CashRegisterDto MapRegister(CashRegister r) => new()
    {
        Id = r.Id,
        Name = r.Name,
        IsActive = r.IsActive,
        IsDeviceBound = !string.IsNullOrEmpty(r.DeviceTokenHash),
        BoundByName = r.BoundByName,
        BoundAtUtc = r.BoundAtUtc
    };

    private static CashShiftSummaryDto MapSummary(CashShift s, string registerName, int salesCount, int refundsCount) => new()
    {
        Id = s.Id,
        RegisterId = s.RegisterId,
        RegisterName = registerName,
        Status = s.Status,
        IsExpired = s.IsExpired(),
        OpenedAtUtc = s.OpenedAtUtc,
        ExpiresAtUtc = s.ExpiresAtUtc,
        ClosedAtUtc = s.ClosedAtUtc,
        OpenedByName = s.OpenedByName,
        ClosedByName = s.ClosedByName,
        OpeningFloat = s.OpeningFloat,
        CashSalesTotal = s.CashSalesTotal,
        CardSalesTotal = s.CardSalesTotal,
        CashRefundsTotal = s.CashRefundsTotal,
        CardRefundsTotal = s.CardRefundsTotal,
        ExpectedCashInDrawer = s.ExpectedCashInDrawer,
        NetRevenue = s.NetRevenue,
        SalesCount = salesCount,
        RefundsCount = refundsCount
    };

    private static ShiftRefundLineDto MapRefund(CashRefund r) => new()
    {
        Id = r.Id,
        OrderId = r.OrderId,
        AppointmentId = r.AppointmentId,
        OriginalShiftId = r.OriginalShiftId,
        IsFromPreviousShift = r.OriginalShiftId.HasValue && r.OriginalShiftId.Value != r.ShiftId,
        Amount = r.Amount,
        Method = r.Method,
        Reason = r.Reason,
        CreatedByName = r.CreatedByName,
        CreatedAtUtc = r.CreatedAtUtc,
        Items = r.Items.Select(i => new ShiftRefundItemDetailDto
        {
            ServiceNameSnapshot = i.ServiceNameSnapshot,
            Quantity = i.Quantity,
            UnitPrice = i.UnitPrice,
            Amount = i.Amount
        }).ToList()
    };
}
