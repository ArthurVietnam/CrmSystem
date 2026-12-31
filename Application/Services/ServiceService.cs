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
        s.Price,
        s.Barcode,
        s.TrackStock,
        s.StockQty,
        s.Unit
    };

    private async Task EnsureBarcodeUniqueAsync(Guid companyId, string? barcode, Guid? excludeId = null)
    {
        var normalized = Service.NormalizeBarcode(barcode);
        if (normalized == null) return;
        var existing = await _repository.GetByBarcodeAsync(normalized, companyId);
        if (existing != null && existing.Id != excludeId)
        {
            throw new ConflictException($"Штрихкод «{normalized}» уже используется позицией «{existing.ServiceName}».", "BARCODE_EXISTS");
        }
    }

    public async Task<ServiceReadDto> CreateAsync(ServiceCreateDto dto,Guid companyId)
    {
        if (dto.TrackStock && dto.StockQty < 0m)
        {
            throw new ConflictException("Остаток не может быть отрицательным.", "INVALID_STOCK");
        }

        await _planLimitService.EnsureCanCreateServiceAsync(companyId);
        await EnsureBarcodeUniqueAsync(companyId, dto.Barcode);
        var entity = _mapper.Map<Service>(dto);
        entity.UpdateCId(companyId);
        entity.SetBarcodeAndStock(dto.Barcode, dto.TrackStock, dto.StockQty, dto.Unit);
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
        if (!dto.ClearBarcode && dto.Barcode != null)
        {
            await EnsureBarcodeUniqueAsync(companyId, dto.Barcode, entity.Id);
        }

        _mapper.Map(dto, entity);
        var nextBarcode = dto.ClearBarcode ? null : (dto.Barcode ?? entity.Barcode);
        var nextTrackStock = dto.TrackStock ?? entity.TrackStock;
        var nextStockQty = dto.StockQty ?? entity.StockQty;
        if (nextTrackStock && nextStockQty < 0m)
        {
            throw new ConflictException("Остаток не может быть отрицательным.", "INVALID_STOCK");
        }
        entity.SetBarcodeAndStock(
            nextBarcode,
            nextTrackStock,
            nextStockQty,
            dto.Unit ?? entity.Unit);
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

    public async Task<ServiceReadDto?> GetByBarcodeAsync(string barcode, Guid companyId)
    {
        var normalized = Service.NormalizeBarcode(barcode);
        if (normalized == null) return null;
        var entity = await _repository.GetByBarcodeAsync(normalized, companyId);
        return entity == null ? null : _mapper.Map<ServiceReadDto>(entity);
    }

    public async Task<ServiceReadDto> AdjustStockAsync(Guid id, ServiceStockAdjustDto dto, Guid companyId)
    {
        var entity = await _repository.GetByIdAsync(id);
        if (entity == null || entity.CompanyId != companyId)
            throw new NotFoundException("Service not found");

        var before = Snapshot(entity);
        if (!entity.TrackStock)
        {
            if (dto.Delta < 0m)
            {
                throw new ConflictException("Остаток не может быть отрицательным.", "INSUFFICIENT_STOCK");
            }
            entity.SetBarcodeAndStock(entity.Barcode, true, dto.Delta, entity.Unit);
        }
        else
        {
            if (Math.Round(entity.StockQty + dto.Delta, 3) < 0m)
            {
                throw new ConflictException(
                    $"Недостаточно остатка «{entity.ServiceName}»: доступно {entity.StockQty:0.###}, списание {Math.Abs(dto.Delta):0.###}.",
                    "INSUFFICIENT_STOCK");
            }
            entity.AdjustStock(dto.Delta);
        }
        await _repository.UpdateAsync(entity);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "Service",
            entity.Id,
            "StockAdjusted",
            $"Остаток {entity.ServiceName}: {dto.Delta:+0.###;-0.###;0} ({dto.Reason ?? "ручная правка"})",
            Before: before,
            After: Snapshot(entity)));
        return _mapper.Map<ServiceReadDto>(entity);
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
