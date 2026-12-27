using Aplication.Exceptions;
using Aplication.Interfaces.Repository;
using Shared.Dtos.CompanyDto;
using Shared.Plans;

namespace Aplication.Services;

public class PlanLimitService
{
    private readonly ICompanyRepository _companyRepository;
    private readonly IUserRepository _userRepository;
    private readonly IClientRepository _clientRepository;
    private readonly IServiceRepository _serviceRepository;
    private readonly IOrderRepository _orderRepository;
    private readonly IAppointmentRepository _appointmentRepository;

    public PlanLimitService(
        ICompanyRepository companyRepository,
        IUserRepository userRepository,
        IClientRepository clientRepository,
        IServiceRepository serviceRepository,
        IOrderRepository orderRepository,
        IAppointmentRepository appointmentRepository)
    {
        _companyRepository = companyRepository;
        _userRepository = userRepository;
        _clientRepository = clientRepository;
        _serviceRepository = serviceRepository;
        _orderRepository = orderRepository;
        _appointmentRepository = appointmentRepository;
    }

    private static DateTime GetMonthStartUtc()
    {
        var now = DateTime.UtcNow;
        return new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);
    }

    public async Task EnsureCanCreateUserAsync(Guid companyId)
    {
        var company = await _companyRepository.GetByIdAsync(companyId)
                      ?? throw new NotFoundException("Company not found");
        var limits = SubscriptionPlanCatalog.GetLimits(company.Subscribe);
        if (limits.MaxUsers is null) return;

        var count = (await _userRepository.GetByCompanyAsync(companyId)).Count;
        if (count >= limits.MaxUsers.Value)
            throw new PlanLimitException("users", count, limits.MaxUsers.Value, company.Subscribe);
    }

    public async Task EnsureCanCreateClientAsync(Guid companyId)
    {
        var company = await _companyRepository.GetByIdAsync(companyId)
                      ?? throw new NotFoundException("Company not found");
        var limits = SubscriptionPlanCatalog.GetLimits(company.Subscribe);
        if (limits.MaxClients is null) return;

        var count = (await _clientRepository.GetByCompanyAsync(companyId)).Count;
        if (count >= limits.MaxClients.Value)
            throw new PlanLimitException("clients", count, limits.MaxClients.Value, company.Subscribe);
    }

    public async Task EnsureCanCreateServiceAsync(Guid companyId)
    {
        var company = await _companyRepository.GetByIdAsync(companyId)
                      ?? throw new NotFoundException("Company not found");
        var limits = SubscriptionPlanCatalog.GetLimits(company.Subscribe);
        if (limits.MaxServices is null) return;

        var count = (await _serviceRepository.GetByCompanyAsync(companyId)).Count;
        if (count >= limits.MaxServices.Value)
            throw new PlanLimitException("services", count, limits.MaxServices.Value, company.Subscribe);
    }

    public async Task EnsureCanCreateOrderAsync(Guid companyId)
    {
        var company = await _companyRepository.GetByIdAsync(companyId)
                      ?? throw new NotFoundException("Company not found");
        var limits = SubscriptionPlanCatalog.GetLimits(company.Subscribe);
        if (limits.MaxOrdersPerMonth is null) return;

        var monthStart = GetMonthStartUtc();
        var count = (await _orderRepository.GetByCompanyAsync(companyId))
            .Count(o => o.Date >= monthStart);
        if (count >= limits.MaxOrdersPerMonth.Value)
            throw new PlanLimitException("orders_per_month", count, limits.MaxOrdersPerMonth.Value, company.Subscribe);
    }

    public async Task EnsureCanCreateAppointmentAsync(Guid companyId)
    {
        var company = await _companyRepository.GetByIdAsync(companyId)
                      ?? throw new NotFoundException("Company not found");
        var limits = SubscriptionPlanCatalog.GetLimits(company.Subscribe);
        if (limits.MaxAppointmentsPerMonth is null) return;

        var monthStart = GetMonthStartUtc();
        var count = (await _appointmentRepository.GetByCompanyAsync(companyId))
            .Count(a => a.Date >= monthStart);
        if (count >= limits.MaxAppointmentsPerMonth.Value)
            throw new PlanLimitException("appointments_per_month", count, limits.MaxAppointmentsPerMonth.Value, company.Subscribe);
    }

    public async Task EnsureCanExportReportsAsync(Guid companyId)
    {
        var company = await _companyRepository.GetByIdAsync(companyId)
                      ?? throw new NotFoundException("Company not found");
        var limits = SubscriptionPlanCatalog.GetLimits(company.Subscribe);
        if (!limits.AllowExcelReports)
            throw new PlanLimitException("excel_reports", 0, 0, company.Subscribe);
    }

    public async Task<CompanyPlanReadDto> GetMyPlanAsync(Guid companyId)
    {
        var company = await _companyRepository.GetByIdAsync(companyId)
                      ?? throw new NotFoundException("Company not found");

        var limits = SubscriptionPlanCatalog.GetLimits(company.Subscribe);
        var monthStart = GetMonthStartUtc();

        var users = (await _userRepository.GetByCompanyAsync(companyId)).Count;
        var clients = (await _clientRepository.GetByCompanyAsync(companyId)).Count;
        var services = (await _serviceRepository.GetByCompanyAsync(companyId)).Count;
        var ordersThisMonth = (await _orderRepository.GetByCompanyAsync(companyId)).Count(o => o.Date >= monthStart);
        var appointmentsThisMonth = (await _appointmentRepository.GetByCompanyAsync(companyId)).Count(a => a.Date >= monthStart);

        return new CompanyPlanReadDto
        {
            Subscribe = company.Subscribe,
            SubscriptionEnd = company.SubscriptionEnd,
            IsActive = company.SubscriptionEnd > DateTime.UtcNow,
            Limits = new CompanyPlanLimitsDto
            {
                MaxUsers = limits.MaxUsers,
                MaxClients = limits.MaxClients,
                MaxServices = limits.MaxServices,
                MaxOrdersPerMonth = limits.MaxOrdersPerMonth,
                MaxAppointmentsPerMonth = limits.MaxAppointmentsPerMonth,
                AllowExcelReports = limits.AllowExcelReports
            },
            Usage = new CompanyPlanUsageDto
            {
                Users = users,
                Clients = clients,
                Services = services,
                OrdersThisMonth = ordersThisMonth,
                AppointmentsThisMonth = appointmentsThisMonth
            }
        };
    }
}
