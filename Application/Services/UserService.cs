using Aplication.Exceptions;
using Aplication.Interfaces;
using Aplication.Interfaces.Repository;
using AutoMapper;
using Domain.Entities;
using Shared.Dtos.UserDto;
using Shared.Enums;

namespace Aplication.Services;

public class UserService
{
    private readonly IUserRepository _repository;
    private readonly ICompanyRepository _companyRepository;
    private readonly IMapper _mapper;
    private readonly PlanLimitService _planLimitService;
    private readonly IAuditTrailService _audit;

    public UserService(
        IUserRepository repository,
        ICompanyRepository companyRepository,
        IMapper mapper,
        PlanLimitService planLimitService,
        IAuditTrailService audit)
    {
        _repository = repository;
        _companyRepository = companyRepository;
        _mapper = mapper;
        _planLimitService = planLimitService;
        _audit = audit;
    }

    // Never include Password or hash in audit snapshots.
    private static object Snapshot(User u) => new
    {
        u.Id,
        u.Name,
        u.Email,
        u.Phone,
        u.Role
    };

    public async Task<UserReadDto> CreateAsync(UserCreateDto dto,Guid companyId)
    {
        await _planLimitService.EnsureCanCreateUserAsync(companyId);
            
        if (!await _repository.IsEmailUniqueAsync(dto.Email,companyId))
            throw new Exception("Email already registered");

        var entity = _mapper.Map<User>(dto);
        entity.Password = PasswordHasher.Hash(dto.Password);
        entity.UpdateCId(companyId);
        await _repository.AddAsync(entity);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "User",
            entity.Id,
            "Created",
            $"Добавлен сотрудник: {entity.Name} ({entity.Role})",
            After: Snapshot(entity)));
        return _mapper.Map<UserReadDto>(entity);
    }

    public async Task UpdateRoleAsync(Guid userId, Guid companyId, UserRole role)
    {
        var user = await _repository.GetByIdAsync(userId);
        if (user == null || user.CompanyId != companyId)
            throw new NotFoundException("User Not Found");

        var before = Snapshot(user);
        var prevRole = user.Role;
        user.UpdateRole(role);
        await _repository.UpdateAsync(user);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "User",
            user.Id,
            "RoleChanged",
            $"Роль сотрудника {user.Name}: {prevRole} → {role}",
            Before: before,
            After: Snapshot(user)));
    }

    public async Task<UserReadDto> GetByIdAsync(Guid id, Guid companyId)
    {
        var entity = await _repository.GetByIdAsync(id);
        if (entity == null || entity.CompanyId != companyId)
            throw new NotFoundException("User not found");
        return _mapper.Map<UserReadDto>(entity);
    }

    public async Task<UserReadDto> GetByIdForAuthAsync(Guid id)
    {
        var entity = await _repository.GetByIdAsync(id)
            ?? throw new NotFoundException("User not found");
        return _mapper.Map<UserReadDto>(entity);
    }

    public async Task UpdateAsync(UserUpdateDto dto, Guid companyId)
    {
        var entity = await _repository.GetByIdAsync(dto.Id);
        if (entity == null || entity.CompanyId != companyId)
            throw new NotFoundException("User not found");

        if (!string.IsNullOrEmpty(dto.Email) &&
            !string.Equals(dto.Email, entity.Email, StringComparison.OrdinalIgnoreCase) &&
            !await _repository.IsEmailUniqueAsync(dto.Email, companyId))
        {
            throw new Exception("Email already registered");
        }

        var before = Snapshot(entity);
        _mapper.Map(dto, entity);
        await _repository.UpdateAsync(entity);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "User",
            entity.Id,
            "Updated",
            $"Обновлён сотрудник: {entity.Name}",
            Before: before,
            After: Snapshot(entity)));
    }

    public async Task DeleteAsync(Guid id, Guid companyId)
    {
        var entity = await _repository.GetByIdAsync(id);
        if (entity == null || entity.CompanyId != companyId)
            throw new NotFoundException("User not found");
        var before = Snapshot(entity);
        await _repository.DeleteAsync(entity);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "User",
            entity.Id,
            "Deleted",
            $"Удалён сотрудник: {entity.Name}",
            Before: before));
    }

    public async Task<IReadOnlyList<UserReadDto>> GetByCompanyAsync(Guid companyId)
    {
        var entities = await _repository.GetByCompanyAsync(companyId);
        return _mapper.Map<IReadOnlyList<UserReadDto>>(entities);
    }

    public async Task UpdatePasswordAsync(Guid userId, Guid companyId, string newPassword)
    {
        var entity = await _repository.GetByIdAsync(userId);
        if (entity == null || entity.CompanyId != companyId)
            throw new NotFoundException("User not found");

        entity.Password = PasswordHasher.Hash(newPassword);
        await _repository.UpdateAsync(entity);
        await _audit.RecordAsync(new AuditEntryInput(
            companyId,
            "User",
            entity.Id,
            "PasswordChanged",
            $"Изменён пароль сотрудника: {entity.Name}"));
    }
    
    public async Task<UserReadDto> ValidateUserAsync(string email, string password)
    {
        var user = await _repository.GetByEmailAsync(email)
                   ?? throw new NotFoundException("User not found");

        if (!PasswordHasher.Verify(password, user.Password, out var needsRehash))
        {
            throw new UnauthorizedAccessException("Password is not correct");
        }

        var company = await _companyRepository.GetByIdAsync(user.CompanyId)
                      ?? throw new NotFoundException("Company not found");

        if (company.IsBlocked)
            throw new CompanyBlockedException();

        if (company.SubscriptionEnd <= DateTime.UtcNow)
            throw new Exception("Out of subscribe");

        if (needsRehash)
        {
            user.Password = PasswordHasher.Hash(password);
            await _repository.UpdateAsync(user);
        }

        return _mapper.Map<UserReadDto>(user);
    }

    public async Task<Guid> GetCompanyIdByEmail(string email)
    {
        return await _repository.GetIdByEmail(email);
    }

}