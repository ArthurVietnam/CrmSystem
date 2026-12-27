using Aplication.Exceptions;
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

    public ServiceService(IServiceRepository repository, IMapper mapper, PlanLimitService planLimitService)
    {
        _repository = repository;
        _mapper = mapper;
        _planLimitService = planLimitService;
    }

    public async Task<ServiceReadDto> CreateAsync(ServiceCreateDto dto,Guid companyId)
    {
        await _planLimitService.EnsureCanCreateServiceAsync(companyId);
        var entity = _mapper.Map<Service>(dto);
        entity.UpdateCId(companyId);
        await _repository.AddAsync(entity);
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

        _mapper.Map(dto, entity);
        await _repository.UpdateAsync(entity);
    }

    public async Task DeleteAsync(Guid id, Guid companyId)
    {
        var entity = await _repository.GetByIdAsync(id);
        if (entity == null || entity.CompanyId != companyId)
            throw new NotFoundException("Service not found");
        await _repository.DeleteAsync(entity);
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
