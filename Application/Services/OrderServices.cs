using Aplication.Exceptions;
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

    public OrderServices(
        IOrderRepository orderRepository,
        IClientRepository clientRepository,
        OrderServiceService orderServiceService,
        IMapper mapper,
        PlanLimitService planLimitService)
    {
        _orderRepository = orderRepository;
        _clientRepository = clientRepository;
        _orderServiceService = orderServiceService;
        _mapper = mapper;
        _planLimitService = planLimitService;
    }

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

        order.UpdateStatus(status);
        await _orderRepository.UpdateAsync(order);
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

        if (dto.ClientId.HasValue)
        {
            var client = await _clientRepository.GetByIdAsync(dto.ClientId.Value);
            if (client == null || client.CompanyId != companyId)
                throw new NotFoundException("Client not found");
        }

        _mapper.Map(dto, order);
        await _orderRepository.UpdateAsync(order);
    }

    public async Task DeleteAsync(Guid id, Guid companyId)
    {
        var order = await _orderRepository.GetByIdAsync(id);
        if (order == null || order.CompanyId != companyId)
            throw new NotFoundException("Order not found");
        await _orderRepository.DeleteAsync(order);
    }
}
