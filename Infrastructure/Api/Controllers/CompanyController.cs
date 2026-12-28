using Aplication.Attributes.Authorization;
using Aplication.Exceptions;
using Aplication.Services;
using CrmPridnestrovye.Security;
using CrmPridnestrovye.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Shared.Dtos.CompanyDto;
using Shared.Enums;

namespace CrmPridnestrovye.Api.Controllers;

[ApiController]
[Route("api/[controller]")]

public class CompanyController : ControllerBase
{
    private readonly CompanyService _companyService;
    private readonly IAdminCompanyService _adminCompanyService;
    private readonly PlanLimitService _planLimitService;
    private readonly ILogger<CompanyController> _logger;
    private readonly VerificationService _verificationService;

    public CompanyController(
        CompanyService companyService,
        IAdminCompanyService adminCompanyService,
        PlanLimitService planLimitService,
        ILogger<CompanyController> logger,
        VerificationService verificationService)
    {
        _companyService = companyService;
        _adminCompanyService = adminCompanyService;
        _planLimitService = planLimitService;
        _logger = logger;
        _verificationService = verificationService;
    }
    
    [Authorize(Roles = "SuperUser")]
    [HttpGet("GetAll")]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var companies = await _companyService.GetAllAsync();
            return Ok(companies);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching all companies");
            return StatusCode(500, ex.Message);
        }
    }
    
    [Authorize(Roles = "SuperUser")]
    [HttpGet("Get/{id}")]
    public async Task<IActionResult> GetById([FromRoute]Guid id)
    {
        try
        {
            var company = await _companyService.GetByIdAsync(id);
            return Ok(company);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error while fetching company with id {id}");
            return StatusCode(500, ex.Message);
        }
    }

    [Authorize(Roles = "SuperUser")]
    [HttpGet("GetByEmail/{email}")]
    public async Task<IActionResult> GetByEmail([FromRoute]string email)
    {
        try
        {
            var company = await _companyService.GetByEmailAsync(email);
            return Ok(company);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error while fetching company by email {email}");
            return StatusCode(500, ex.Message);
        }
    }

    [Authorize(Roles = "SuperUser")]
    [HttpGet("GetActive")]
    public async Task<IActionResult> GetActiveCompanies()
    {
        try
        {
            var activeCompanies = await _companyService.GetActiveCompaniesAsync();
            return Ok(activeCompanies);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching active companies");
            return StatusCode(500, ex.Message);
        }
    }

    [Authorize(Roles = "SuperUser")]
    [HttpGet("GetExpiredSubscriptions")]
    public async Task<IActionResult> GetExpiredSubscriptions()
    {
        try
        {
            var expiredCompanies = await _companyService.GetExpiredSubscriptionsAsync();
            return Ok(expiredCompanies);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while fetching expired subscriptions");
            return StatusCode(500, ex.Message);
        }
    }
    

    [AuthorizeByCompany]
    [EnableRateLimiting(RateLimitingSetup.EmailCodePolicy)]
    [HttpPost("ResendCode")]
    public async Task<IActionResult> ResendCode()
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            await _verificationService.ResendCodeAsync(companyId);
            return Ok();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while resend code to company");
            return StatusCode(500, "Failed to resend verification code.");
        }
    }

    [AuthorizeByCompany]
    [EnableRateLimiting(RateLimitingSetup.EmailCodePolicy)]
    [HttpPost("ConfirmCode")]
    public async Task<IActionResult> ConfirmCode([FromQuery] string code)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            await _verificationService.CheckCodeValidityAsync(companyId, code);
            return Ok();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while confirm code to company");
            return StatusCode(500, "Failed to confirm verification code.");
        }
    }
    

    [AuthorizeByCompany]
    [HttpPut("Update")]
    public async Task<IActionResult> Update([FromBody] CompanyUpdateDto request)
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            await _companyService.UpdateAsync(request, companyId);
            return Ok();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while updating company");
            return StatusCode(500, "Failed to update company.");
        }
    }

    [Authorize(Roles = "SuperUser")]
    [HttpPut("ExtendSubscription")]
    public async Task<IActionResult> ExtendSubscription(
        [FromQuery] Guid companyId,
        [FromQuery] int months,
        [FromQuery] Subscribes subscribe = Subscribes.Basic)
    {
        try
        {
            await _companyService.ExtendSubscriptionAsync(companyId, months, subscribe);
            return Ok();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error while extending subscription for company {companyId}");
            return StatusCode(500, ex.Message);
        }
    }

    [AuthorizeByCompany]
    [HttpDelete("Delete/{id}")]
    public async Task<IActionResult> Delete([FromRoute] Guid id)
    {
        try
        {
            var claim = User.FindFirst("companyId")?.Value;
            if (!Guid.TryParse(claim, out var companyId) || companyId != id)
                return Forbid();

            await _adminCompanyService.DeleteCompanyCascadeAsync(id, $"company:{id}");
            return Ok();
        }
        catch (NotFoundException)
        {
            return NotFound("Company not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while deleting company with id {CompanyId}", id);
            return StatusCode(500, "Failed to delete company.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("GetStatistics")]
    public async Task<IActionResult> GetStatistics()
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var companyStatistics = await _companyService.GetStatistics(companyId);
            return Ok(companyStatistics);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while getting company statistics");
            return StatusCode(500, "Failed to fetch statistics.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("GetMyCompany")]
    public async Task<IActionResult> GetMyCompany()
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var company = await _companyService.GetByIdAsync(companyId);
            return Ok(company);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while getting current company");
            return StatusCode(500, "Failed to fetch company.");
        }
    }

    [AuthorizeNoSub]
    [HttpGet("GetMyPlan")]
    public async Task<IActionResult> GetMyPlan()
    {
        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();
        try
        {
            var plan = await _planLimitService.GetMyPlanAsync(companyId);
            return Ok(plan);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while getting company plan");
            return StatusCode(500, "Failed to fetch company plan.");
        }
    }
}
