using Aplication.Exceptions;
using Aplication.Interfaces;
using Aplication.Interfaces.Repository;
using AutoMapper;
using Domain.Entities;
using Shared.Dtos.OrderDto;
using Shared.Dtos.OrderServiceDto;
using Shared.Enums;

namespace Aplication.Services;

public class OrderServices
{
    private readonly IOrderRepository _orderRepository;
    private readonly IClientRepository _clientRepository;
    private readonly OrderServiceService _orderServiceService;
    private readonly IMapper _mapper;
    private readonly PlanLimitService _planLimitService;
    private readonly IAuditTrailService _audit;

    public OrderServices(
        IOrderRepository orderRepository,
        IClientRepository clientRepository,
        OrderServiceService orderServiceService,
        IMapper mapper,
        PlanLimitService planLimitService,
        IAuditTrailService audit)
    {
        _orderRepository = orderRepository;
        _clientRepository = clientRepository;
        _orderServiceService = orderServiceService;
        _mapper = mapper;
        _planLimitService = planLimitService;
        _audit = audit;
    }

    private static object Snapshot(Order o) => new
    {
        o.Id,
        o.ClientId,
        o.Description,
        o.Status,
        o.Sum,
        o.Date
    };

    public async Task<OrderReadDto> CreateOrderAsync(OrderCreateDto dto, Guid companyId)
    {
        await _planLimitService.EnsureCanCreateOrderAsync(companyId);

        if (dto.ClientId.HasValue)
        {
            var client = await _clientRepository.GetByIdAsync(dto.ClientId.Value);
            if (client == null || client.CompanyId != companyId)
                throw new NotFoundException("Client not found");
        }

        var order = _mapper.Map<Order>(dto);
        order.UpdateCId(companyId);
        await _orderRepository.AddAsync(order);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "Order",
            order.Id,
            "Created",
            $"Создан заказ ({order.Status})",
            After: Snapshot(order)));
        return _mapper.Map<OrderReadDto>(order);
    }

    public async Task AddServiceToOrderAsync(OrderServiceCreateDto dto, Guid companyId)
    {
        await _orderServiceService.CreateAsync(dto, companyId);
    }

    public async Task UpdateStatusAsync(Guid orderId, Guid companyId, StatusOfWork status)
    {
        var order = await _orderRepository.GetByIdAsync(orderId);
        if (order == null || order.CompanyId != companyId)
            throw new NotFoundException("Order not Found");

        var before = Snapshot(order);
        var prevStatus = order.Status;
        order.UpdateStatus(status);
        await _orderRepository.UpdateAsync(order);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "Order",
            order.Id,
            "StatusChanged",
            $"Статус заказа: {prevStatus} → {status}",
            Before: before,
            After: Snapshot(order)));
    }

    public async Task<OrderReadDto?> GetByIdAsync(Guid id, Guid companyId)
    {
        var order = await _orderRepository.GetByIdAsync(id);
        if (order == null || order.CompanyId != companyId)
            throw new NotFoundException("Order not found");
        return _mapper.Map<OrderReadDto>(order);
    }

    public async Task<IReadOnlyList<OrderReadDto>> GetAllAsync()
    {
        var orders = await _orderRepository.GetAllAsync();
        return _mapper.Map<IReadOnlyList<OrderReadDto>>(orders);
    }

    public async Task<IReadOnlyList<OrderReadDto>> GetByCompanyAsync(Guid companyId)
    {
        var orders = await _orderRepository.GetByCompanyAsync(companyId);
        return _mapper.Map<IReadOnlyList<OrderReadDto>>(orders);
    }

    public async Task<IReadOnlyList<OrderReadDto>> GetByClientAsync(Guid clientId, Guid companyId)
    {
        var client = await _clientRepository.GetByIdAsync(clientId);
        if (client == null || client.CompanyId != companyId)
            throw new NotFoundException("Client not found");
        var orders = await _orderRepository.GetByClientAsync(clientId);
        return _mapper.Map<IReadOnlyList<OrderReadDto>>(orders.Where(o => o.CompanyId == companyId).ToList());
    }

    public async Task<IReadOnlyList<OrderReadDto>> GetByStatusAsync(StatusOfWork status, Guid companyId)
    {
        var orders = await _orderRepository.GetByStatusAsync(status, companyId);
        return _mapper.Map<IReadOnlyList<OrderReadDto>>(orders);
    }

    public async Task<IReadOnlyList<OrderReadDto>> GetByDateRangeAsync(DateTime start, DateTime end, Guid companyId)
    {
        var orders = await _orderRepository.GetOrdersByDateRangeAsync(start, end, companyId);
        return _mapper.Map<IReadOnlyList<OrderReadDto>>(orders);
    }

    public async Task UpdateAsync(OrderUpdateDto dto, Guid companyId, Guid id)
    {
        var order = await _orderRepository.GetByIdAsync(id);
        if (order == null || order.CompanyId != companyId)
            throw new NotFoundException("Order not found");

        if (!dto.ClearClient && dto.ClientId.HasValue)
        {
            var client = await _clientRepository.GetByIdAsync(dto.ClientId.Value);
            if (client == null || client.CompanyId != companyId)
                throw new NotFoundException("Client not found");
        }

        var before = Snapshot(order);
        _mapper.Map(dto, order);
        if (dto.ClearClient)
        {
            order.ClearClient();
        }
        await _orderRepository.UpdateAsync(order);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "Order",
            order.Id,
            "Updated",
            "Обновлён заказ",
            Before: before,
            After: Snapshot(order)));
    }

    public async Task DeleteAsync(Guid id, Guid companyId)
    {
        var order = await _orderRepository.GetByIdAsync(id);
        if (order == null || order.CompanyId != companyId)
            throw new NotFoundException("Order not found");
        if (order.PaymentStatus == PaymentStatus.Paid)
            throw new CashShiftException(409, "ALREADY_PAID", "Cannot delete a paid order. Use refund instead.");
        var before = Snapshot(order);
        await _orderRepository.DeleteAsync(order);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "Order",
            order.Id,
            "Deleted",
            "Удалён заказ",
            Before: before));
    }
}
