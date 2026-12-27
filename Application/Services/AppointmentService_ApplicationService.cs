using Aplication.Exceptions;
using Aplication.Interfaces.Repository;
using AutoMapper;
using Domain.Entities;
using Shared.Dtos.AppointmentDto;
using Shared.Dtos.AppointmentServiceDto;
using Shared.Enums;

namespace Aplication.Services;

public class AppointmentService
{
    private readonly IAppointmentRepository _repository;
    private readonly IClientRepository _clientRepository;
    private readonly AppointmentServiceService _appointmentServiceService;
    private readonly IMapper _mapper;
    private readonly PlanLimitService _planLimitService;

    public AppointmentService(
        IAppointmentRepository repository,
        IClientRepository clientRepository,
        AppointmentServiceService appointmentServiceService,
        IMapper mapper,
        PlanLimitService planLimitService)
    {
        _repository = repository;
        _clientRepository = clientRepository;
        _appointmentServiceService = appointmentServiceService;
        _mapper = mapper;
        _planLimitService = planLimitService;
    }

    public async Task<AppointmentReadDto> CreateAsync(AppointmentCreateDto dto, Guid companyId)
    {
        await _planLimitService.EnsureCanCreateAppointmentAsync(companyId);

        var client = await _clientRepository.GetByIdAsync(dto.ClientId);
        if (client == null || client.CompanyId != companyId)
            throw new NotFoundException("Client not found");

        var entity = _mapper.Map<Appointment>(dto);
        entity.UpdateCId(companyId);
        await _repository.AddAsync(entity);
        return _mapper.Map<AppointmentReadDto>(entity);
    }

    public async Task AddServiceToAppointmentAsync(AppointmentServiceCreateDto dto, Guid companyId)
    {
        await _appointmentServiceService.CreateAsync(dto, companyId);
    }

    public async Task<IReadOnlyList<AppointmentReadDto>> GetByCompany(Guid companyId)
    {
        var entities = await _repository.GetByCompanyAsync(companyId);
        return _mapper.Map<IReadOnlyList<AppointmentReadDto>>(entities);
    }

    public async Task<AppointmentReadDto> GetByIdAsync(Guid id, Guid companyId)
    {
        var entity = await _repository.GetByIdAsync(id);
        if (entity == null || entity.CompanyId != companyId)
            throw new NotFoundException("Appointment not found");
        return _mapper.Map<AppointmentReadDto>(entity);
    }

    public async Task<IReadOnlyList<AppointmentReadDto>> GetAllAsync()
    {
        var entities = await _repository.GetAllAsync();
        return _mapper.Map<IReadOnlyList<AppointmentReadDto>>(entities);
    }

    public async Task UpdateAsync(AppointmentUpdateDto dto, Guid companyId, Guid id)
    {
        var entity = await _repository.GetByIdAsync(id);
        if (entity == null || entity.CompanyId != companyId)
            throw new NotFoundException("Appointment not found");

        _mapper.Map(dto, entity);
        await _repository.UpdateAsync(entity);
    }

    public async Task DeleteAsync(Guid id, Guid companyId)
    {
        var entity = await _repository.GetByIdAsync(id);
        if (entity == null || entity.CompanyId != companyId)
            throw new NotFoundException("Appointment not found");
        await _repository.DeleteAsync(entity);
    }

    public async Task UpdateStatusAsync(Guid id, Guid companyId, StatusOfWork status)
    {
        var entity = await _repository.GetByIdAsync(id);
        if (entity == null || entity.CompanyId != companyId)
            throw new NotFoundException("Appointment not found");
        entity.UpdateStatus(status);
        await _repository.UpdateAsync(entity);
    }

    public async Task<IReadOnlyList<AppointmentReadDto>> GetByDateAsync(DateTime date, Guid companyId)
    {
        var entities = await _repository.GetByDateAsync(date, companyId);
        return _mapper.Map<IReadOnlyList<AppointmentReadDto>>(entities);
    }

    public async Task<IReadOnlyList<AppointmentReadDto>> GetByStatusAsync(StatusOfWork status, Guid companyId)
    {
        var entities = await _repository.GetByStatusAsync(status, companyId);
        return _mapper.Map<IReadOnlyList<AppointmentReadDto>>(entities);
    }

    public async Task<IReadOnlyList<AppointmentReadDto>> GetByClientAsync(Guid clientId, Guid companyId)
    {
        var client = await _clientRepository.GetByIdAsync(clientId);
        if (client == null || client.CompanyId != companyId)
            throw new NotFoundException("Client not found");
        var entities = await _repository.GetByClientAsync(clientId);
        return _mapper.Map<IReadOnlyList<AppointmentReadDto>>(entities.Where(e => e.CompanyId == companyId).ToList());
    }
}
