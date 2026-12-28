using Aplication.Exceptions;
using Aplication.Interfaces;
using Aplication.Interfaces.Repository;
using AutoMapper;
using Domain.Entities;
using Shared.Dtos.AppointmentServiceDto;
using Shared.Enums;

namespace Aplication.Services;

public class AppointmentServiceService
{
    private readonly IAppointmentServiceRepository _repository;
    private readonly IAppointmentRepository _appointmentRepository;
    private readonly IServiceRepository _serviceRepository;
    private readonly IMapper _mapper;
    private readonly IAuditTrailService _audit;

    public AppointmentServiceService(
        IAppointmentServiceRepository repository,
        IAppointmentRepository appointmentRepository,
        IServiceRepository serviceRepository,
        IMapper mapper,
        IAuditTrailService audit)
    {
        _repository = repository;
        _appointmentRepository = appointmentRepository;
        _serviceRepository = serviceRepository;
        _mapper = mapper;
        _audit = audit;
    }

    private static object Snapshot(Domain.Entities.AppointmentService s) => new
    {
        s.Id,
        s.AppointmentId,
        s.ServiceId,
        s.ServiceNameSnapshot,
        s.Count,
        s.Price,
        s.TotalPrice
    };

    public async Task<AppointmentServiceReadDto> CreateAsync(AppointmentServiceCreateDto dto, Guid companyId)
    {
        var appointment = await _appointmentRepository.GetByIdAsync(dto.AppointmentId);
        if (appointment == null || appointment.CompanyId != companyId)
            throw new NotFoundException("Appointment not found");
        if (appointment.PaymentStatus == PaymentStatus.Paid)
            throw new CashShiftException(409, "ALREADY_PAID", "Cannot modify items of a paid appointment. Use refund instead.");

        var service = await _serviceRepository.GetByIdAsync(dto.ServiceId);
        if (service == null || service.CompanyId != companyId)
            throw new NotFoundException("Service not found");

        var entity = new Domain.Entities.AppointmentService(
            dto.AppointmentId,
            dto.ServiceId,
            dto.Count,
            service.Price,
            service.ServiceName
        );

        await _repository.AddAsync(entity);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "AppointmentService",
            entity.Id,
            "ItemAdded",
            $"+ {entity.ServiceNameSnapshot} × {entity.Count}",
            After: Snapshot(entity),
            ParentEntityId: entity.AppointmentId));
        return _mapper.Map<AppointmentServiceReadDto>(entity);
    }

    public async Task<AppointmentServiceReadDto> GetByIdAsync(Guid id, Guid companyId)
    {
        var entity = await _repository.GetByIdAsync(id)
                     ?? throw new NotFoundException("Appointment service not found");
        var appointment = await _appointmentRepository.GetByIdAsync(entity.AppointmentId);
        if (appointment == null || appointment.CompanyId != companyId)
            throw new NotFoundException("Appointment service not found");
        return _mapper.Map<AppointmentServiceReadDto>(entity);
    }

    public async Task<IReadOnlyList<AppointmentServiceReadDto>> GetAllAsync()
    {
        var entities = await _repository.GetAllAsync();
        return _mapper.Map<IReadOnlyList<AppointmentServiceReadDto>>(entities);
    }

    public async Task<IReadOnlyList<AppointmentServiceReadDto>> GetByAppointmentAsync(Guid appointmentId, Guid companyId)
    {
        var appointment = await _appointmentRepository.GetByIdAsync(appointmentId);
        if (appointment == null || appointment.CompanyId != companyId)
            throw new NotFoundException("Appointment not found");
        var entities = await _repository.GetByAppointmentAsync(appointmentId);
        return _mapper.Map<IReadOnlyList<AppointmentServiceReadDto>>(entities);
    }

    public async Task<IReadOnlyList<AppointmentServiceReadDto>> GetByServiceAsync(Guid serviceId, Guid companyId)
    {
        var service = await _serviceRepository.GetByIdAsync(serviceId);
        if (service == null || service.CompanyId != companyId)
            throw new NotFoundException("Service not found");
        var entities = await _repository.GetByServiceAsync(serviceId);
        return _mapper.Map<IReadOnlyList<AppointmentServiceReadDto>>(entities);
    }

    public async Task<Guid> UpdateAsync(AppointmentServiceUpdateDto dto, Guid id, Guid companyId)
    {
        var entity = await _repository.GetByIdAsync(id)
                     ?? throw new NotFoundException("Appointment service not found");
        var appointment = await _appointmentRepository.GetByIdAsync(entity.AppointmentId);
        if (appointment == null || appointment.CompanyId != companyId)
            throw new NotFoundException("Appointment service not found");
        if (appointment.PaymentStatus == PaymentStatus.Paid)
            throw new CashShiftException(409, "ALREADY_PAID", "Cannot modify items of a paid appointment. Use refund instead.");

        var before = Snapshot(entity);
        _mapper.Map(dto, entity);
        await _repository.UpdateAsync(entity);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "AppointmentService",
            entity.Id,
            "ItemUpdated",
            $"Изменена позиция: {entity.ServiceNameSnapshot}",
            Before: before,
            After: Snapshot(entity),
            ParentEntityId: entity.AppointmentId));
        return entity.AppointmentId;
    }

    public async Task<Guid> DeleteAsync(Guid id, Guid companyId)
    {
        var entity = await _repository.GetByIdAsync(id)
                     ?? throw new NotFoundException("Appointment service not found");
        var appointment = await _appointmentRepository.GetByIdAsync(entity.AppointmentId);
        if (appointment == null || appointment.CompanyId != companyId)
            throw new NotFoundException("Appointment service not found");
        if (appointment.PaymentStatus == PaymentStatus.Paid)
            throw new CashShiftException(409, "ALREADY_PAID", "Cannot modify items of a paid appointment. Use refund instead.");
        var before = Snapshot(entity);
        var appointmentId = entity.AppointmentId;
        await _repository.DeleteAsync(entity);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "AppointmentService",
            entity.Id,
            "ItemRemoved",
            $"− {entity.ServiceNameSnapshot} × {entity.Count}",
            Before: before,
            ParentEntityId: appointmentId));
        return appointmentId;
    }

    public async Task<decimal> CalculateAppointmentTotalAsync(Guid appointmentId, Guid companyId)
    {
        var appointment = await _appointmentRepository.GetByIdAsync(appointmentId);
        if (appointment == null || appointment.CompanyId != companyId)
            throw new NotFoundException("Appointment not found");
        var services = await _repository.GetByAppointmentAsync(appointmentId);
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
