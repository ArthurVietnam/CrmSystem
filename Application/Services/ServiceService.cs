using Aplication.Exceptions;
using Aplication.Interfaces;
using Aplication.Interfaces.Repository;
using AutoMapper;
using Domain.Entities;
using Shared.Dtos.ServiceDto;

namespace Aplication.Services;

public class ServiceService
{
    private readonly IServiceRepository _repository;
    private readonly IMapper _mapper;
    private readonly PlanLimitService _planLimitService;
    private readonly IAuditTrailService _audit;

    public ServiceService(
        IServiceRepository repository,
        IMapper mapper,
        PlanLimitService planLimitService,
        IAuditTrailService audit)
    {
        _repository = repository;
        _mapper = mapper;
        _planLimitService = planLimitService;
        _audit = audit;
    }

    private static object Snapshot(Service s) => new
    {
        s.Id,
        s.ServiceName,
        s.Price
    };

    public async Task<ServiceReadDto> CreateAsync(ServiceCreateDto dto,Guid companyId)
    {
        await _planLimitService.EnsureCanCreateServiceAsync(companyId);
        var entity = _mapper.Map<Service>(dto);
        entity.UpdateCId(companyId);
        await _repository.AddAsync(entity);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "Service",
            entity.Id,
            "Created",
            $"Создана позиция: {entity.ServiceName}",
            After: Snapshot(entity)));
        return _mapper.Map<ServiceReadDto>(entity);
    }

    public async Task<ServiceReadDto?> GetByIdAsync(Guid id, Guid companyId)
    {
        var entity = await _repository.GetByIdAsync(id);
        if (entity == null || entity.CompanyId != companyId)
            throw new NotFoundException("Service not found");
        return _mapper.Map<ServiceReadDto>(entity);
    }

    public async Task UpdateAsync(ServiceUpdateDto dto, Guid companyId)
    {
        var entity = await _repository.GetByIdAsync(dto.Id);
        if (entity == null || entity.CompanyId != companyId)
            throw new NotFoundException("Service not found");

        var before = Snapshot(entity);
        _mapper.Map(dto, entity);
        await _repository.UpdateAsync(entity);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "Service",
            entity.Id,
            "Updated",
            $"Обновлена позиция: {entity.ServiceName}",
            Before: before,
            After: Snapshot(entity)));
    }

    public async Task DeleteAsync(Guid id, Guid companyId)
    {
        var entity = await _repository.GetByIdAsync(id);
        if (entity == null || entity.CompanyId != companyId)
            throw new NotFoundException("Service not found");
        var before = Snapshot(entity);
        await _repository.DeleteAsync(entity);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "Service",
            entity.Id,
            "Deleted",
            $"Удалена позиция: {entity.ServiceName}",
            Before: before));
    }

    public async Task<IReadOnlyList<ServiceReadDto>> GetPopularServicesAsync(Guid companyId,int count = 5)
    {
        var entities = await _repository.GetPopularServicesAsync(count,companyId);
        return _mapper.Map<IReadOnlyList<ServiceReadDto>>(entities);
    }

    public async Task<IReadOnlyList<ServiceReadDto>> SearchAsync(string searchTerm,Guid companyId)
    {
        var entities = await _repository.SearchAsync(searchTerm,companyId);
        return _mapper.Map<IReadOnlyList<ServiceReadDto>>(entities);
    }

    public async Task<IReadOnlyList<ServiceReadDto>> GetByCompanyAsync(Guid companyId)
    {
        var services = await _repository.GetByCompanyAsync(companyId);
        return _mapper.Map<IReadOnlyList<ServiceReadDto>>(services);
    }

    public async Task<IReadOnlyList<ServiceReadDto>> GetServicesByDateRangeAsync(DateTime start, DateTime end, Guid companyId)
    {
        var services = await _repository.GetByCompanyAsync(companyId);
        var filteredServices = services
            .Where(s => s.Appointments.Any(a => a.Date >= start && a.Date <= end && a.CompanyId == companyId))
            .ToList();

        return _mapper.Map<IReadOnlyList<ServiceReadDto>>(filteredServices);
    }
}
