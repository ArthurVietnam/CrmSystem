using Aplication.Exceptions;
using Aplication.Interfaces;
using Aplication.Interfaces.Repository;
using AutoMapper;
using Domain.Entities;
using Shared.Dtos.OrderServiceDto;
using Shared.Enums;

namespace Aplication.Services;

public class OrderServiceService
{
    private readonly IOrderServiceRepository _repository;
    private readonly IOrderRepository _orderRepository;
    private readonly IServiceRepository _serviceRepository;
    private readonly IMapper _mapper;
    private readonly IAuditTrailService _audit;

    public OrderServiceService(
        IOrderServiceRepository repository,
        IOrderRepository orderRepository,
        IServiceRepository serviceRepository,
        IMapper mapper,
        IAuditTrailService audit)
    {
        _repository = repository;
        _orderRepository = orderRepository;
        _serviceRepository = serviceRepository;
        _mapper = mapper;
        _audit = audit;
    }

    private static object Snapshot(OrderService s) => new
    {
        s.Id,
        s.OrderId,
        s.ServiceId,
        s.ServiceNameSnapshot,
        s.Count,
        s.Price,
        s.TotalPrice
    };

    public async Task<OrderServiceReadDto> CreateAsync(OrderServiceCreateDto dto, Guid companyId)
    {
        var order = await _orderRepository.GetByIdAsync(dto.OrderId);
        if (order == null || order.CompanyId != companyId)
            throw new NotFoundException("Order not found");
        if (order.PaymentStatus == PaymentStatus.Paid)
            throw new CashShiftException(409, "ALREADY_PAID", "Cannot modify items of a paid order. Use refund instead.");

        var service = await _serviceRepository.GetByIdAsync(dto.ServiceId);
        if (service == null || service.CompanyId != companyId)
            throw new NotFoundException("Service not found");

        var entity = new OrderService(
            dto.OrderId,
            dto.ServiceId,
            dto.Count,
            service.Price,
            service.ServiceName
        );

        await _repository.AddAsync(entity);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "OrderService",
            entity.Id,
            "ItemAdded",
            $"+ {entity.ServiceNameSnapshot} × {entity.Count}",
            After: Snapshot(entity),
            ParentEntityId: entity.OrderId));
        return _mapper.Map<OrderServiceReadDto>(entity);
    }

    public async Task<OrderServiceReadDto?> GetByIdAsync(Guid id, Guid companyId)
    {
        var entity = await _repository.GetByIdAsync(id)
                     ?? throw new NotFoundException("Order service not found");
        var order = await _orderRepository.GetByIdAsync(entity.OrderId);
        if (order == null || order.CompanyId != companyId)
            throw new NotFoundException("Order service not found");
        return _mapper.Map<OrderServiceReadDto>(entity);
    }

    public async Task<IReadOnlyList<OrderServiceReadDto>> GetAllAsync()
    {
        var entities = await _repository.GetAllAsync();
        return _mapper.Map<IReadOnlyList<OrderServiceReadDto>>(entities);
    }

    public async Task<IReadOnlyList<OrderServiceReadDto>> GetByOrderAsync(Guid orderId, Guid companyId)
    {
        var order = await _orderRepository.GetByIdAsync(orderId);
        if (order == null || order.CompanyId != companyId)
            throw new NotFoundException("Order not found");
        var entities = await _repository.GetByOrderAsync(orderId);
        return _mapper.Map<IReadOnlyList<OrderServiceReadDto>>(entities);
    }

    public async Task<IReadOnlyList<OrderServiceReadDto>> GetByServiceAsync(Guid serviceId, Guid companyId)
    {
        var service = await _serviceRepository.GetByIdAsync(serviceId);
        if (service == null || service.CompanyId != companyId)
            throw new NotFoundException("Service not found");
        var entities = await _repository.GetByServiceAsync(serviceId);
        return _mapper.Map<IReadOnlyList<OrderServiceReadDto>>(entities);
    }

    public async Task<Guid> UpdateAsync(OrderServiceUpdateDto dto, Guid id, Guid companyId)
    {
        var entity = await _repository.GetByIdAsync(id)
                     ?? throw new NotFoundException("Order service not found");
        var order = await _orderRepository.GetByIdAsync(entity.OrderId);
        if (order == null || order.CompanyId != companyId)
            throw new NotFoundException("Order service not found");
        if (order.PaymentStatus == PaymentStatus.Paid)
            throw new CashShiftException(409, "ALREADY_PAID", "Cannot modify items of a paid order. Use refund instead.");

        var before = Snapshot(entity);
        _mapper.Map(dto, entity);
        await _repository.UpdateAsync(entity);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "OrderService",
            entity.Id,
            "ItemUpdated",
            $"Изменена позиция: {entity.ServiceNameSnapshot}",
            Before: before,
            After: Snapshot(entity),
            ParentEntityId: entity.OrderId));
        return entity.OrderId;
    }

    public async Task<Guid> DeleteAsync(Guid id, Guid companyId)
    {
        var entity = await _repository.GetByIdAsync(id)
                     ?? throw new NotFoundException("Order service not found");
        var order = await _orderRepository.GetByIdAsync(entity.OrderId);
        if (order == null || order.CompanyId != companyId)
            throw new NotFoundException("Order service not found");
        if (order.PaymentStatus == PaymentStatus.Paid)
            throw new CashShiftException(409, "ALREADY_PAID", "Cannot modify items of a paid order. Use refund instead.");
        var before = Snapshot(entity);
        var orderId = entity.OrderId;
        await _repository.DeleteAsync(entity);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "OrderService",
            entity.Id,
            "ItemRemoved",
            $"− {entity.ServiceNameSnapshot} × {entity.Count}",
            Before: before,
            ParentEntityId: orderId));
        return orderId;
    }

    public async Task<decimal> CalculateOrderTotalAsync(Guid orderId, Guid companyId)
    {
        var order = await _orderRepository.GetByIdAsync(orderId);
        if (order == null || order.CompanyId != companyId)
            throw new NotFoundException("Order not found");
        var services = await _repository.GetByOrderAsync(orderId);
        return services.Sum(s => s.TotalPrice);
    }

    public async Task<decimal> CalculateTotalRevenueForServiceAsync(Guid serviceId, Guid companyId)
    {
        var service = await _serviceRepository.GetByIdAsync(serviceId);
        if (service == null || service.CompanyId != companyId)
            throw new NotFoundException("Service not found");
        return await _repository.GetTotalRevenueForServiceAsync(serviceId);
    }
}
