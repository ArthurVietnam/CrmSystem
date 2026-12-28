using Aplication.Exceptions;
using Aplication.Interfaces.Repository;
using Aplication.Services;
using CrmPridnestrovye.Security;
using CrmPridnestrovye.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Shared.Dtos.CompanyDto;
using Shared.Dtos.TokensRequsts;

namespace CrmPridnestrovye.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly JwtService _jwtService;
    private readonly UserService _userService;
    private readonly CompanyService _companyService;
    private readonly ICompanyRepository _companyRepository;
    private readonly ILoginProtectionService _loginProtection;
    private readonly IAdminVerificationTicketService _tickets;
    private readonly ILogger<AuthController> _logger;

    public AuthController(
        JwtService jwtService,
        UserService userService,
        CompanyService companyService,
        ICompanyRepository companyRepository,
        ILoginProtectionService loginProtection,
        IAdminVerificationTicketService tickets,
        ILogger<AuthController> logger)
    {
        _jwtService = jwtService;
        _userService = userService;
        _companyService = companyService;
        _companyRepository = companyRepository;
        _loginProtection = loginProtection;
        _tickets = tickets;
        _logger = logger;
    }

    private IActionResult BuildLockoutResult(LockoutStatus status)
    {
        Response.Headers.RetryAfter = status.RetryAfterSeconds.ToString();
        return StatusCode(StatusCodes.Status429TooManyRequests, new
        {
            code = "ACCOUNT_LOCKED",
            retryAfterSeconds = status.RetryAfterSeconds,
            message = $"Too many failed login attempts. Please wait {status.RetryAfterSeconds} seconds.",
        });
    }

    private IActionResult BuildCompanyBlockedResult(CompanyBlockedException? ex = null)
    {
        var payload = (ex ?? new CompanyBlockedException()).ToPayload();
        return StatusCode(StatusCodes.Status403Forbidden, payload);
    }

    [EnableRateLimiting(RateLimitingSetup.AuthLoginPolicy)]
    [HttpPost("LoginByCompany")]
    public async Task<IActionResult> LoginByCompany([FromBody] AuthRequest request)
    {
        var ip = ClientIpResolver.GetClientIp(HttpContext);
        var lockout = _loginProtection.CheckLoginLockout(ip, request.Email);
        if (lockout.IsLocked)
        {
            return BuildLockoutResult(lockout);
        }

        try
        {
            var company = await _companyService.LoginAsync(request.Email, request.Password);
            _loginProtection.ClearLoginFailures(ip, request.Email);

            var accessToken = _jwtService.GenerateAccessToken(
                company.Id,
                company.Email,
                "Company",
                company.Id,
                company.SubscriptionEnd,
                actorName: company.Name);
            var refreshToken = await _jwtService.GenerateRefreshToken(company.Id);

            return Ok(new { AccessToken = accessToken, RefreshToken = refreshToken });
        }
        catch (CompanyBlockedException ex)
        {
            _loginProtection.ClearLoginFailures(ip, request.Email);
            return BuildCompanyBlockedResult(ex);
        }
        catch (Exception ex) when (ex is NotFoundException or UnauthorizedAccessException)
        {
            var next = _loginProtection.RecordLoginFailure(ip, request.Email);
            _logger.LogWarning("Company login failed for IP {ClientIp} (locked={IsLocked})", ip, next.IsLocked);
            if (next.IsLocked) return BuildLockoutResult(next);
            return Unauthorized("Invalid email or password");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Login failed");
            return StatusCode(500, "Internal server error");
        }
    }

    [EnableRateLimiting(RateLimitingSetup.AuthLoginPolicy)]
    [HttpPost("LoginByUser")]
    public async Task<IActionResult> LoginByUser([FromBody] AuthRequest request)
    {
        var ip = ClientIpResolver.GetClientIp(HttpContext);
        var lockout = _loginProtection.CheckLoginLockout(ip, request.Email);
        if (lockout.IsLocked)
        {
            return BuildLockoutResult(lockout);
        }

        try
        {
            var user = await _userService.ValidateUserAsync(request.Email, request.Password);
            _loginProtection.ClearLoginFailures(ip, request.Email);

            var companyId = await _userService.GetCompanyIdByEmail(request.Email);
            var company = await _companyService.GetByIdAsync(companyId);

            var accessToken = _jwtService.GenerateAccessToken(
                user.Id,
                user.Email,
                "User",
                companyId,
                company.SubscriptionEnd,
                user.Role.ToString(),
                user.Name);
            var refreshToken = await _jwtService.GenerateRefreshToken(user.Id);

            return Ok(new { AccessToken = accessToken, RefreshToken = refreshToken });
        }
        catch (CompanyBlockedException ex)
        {
            _loginProtection.ClearLoginFailures(ip, request.Email);
            return BuildCompanyBlockedResult(ex);
        }
        catch (Exception ex) when (ex is NotFoundException or UnauthorizedAccessException)
        {
            var next = _loginProtection.RecordLoginFailure(ip, request.Email);
            _logger.LogWarning("User login failed for IP {ClientIp} (locked={IsLocked})", ip, next.IsLocked);
            if (next.IsLocked) return BuildLockoutResult(next);
            return Unauthorized("Invalid email or password");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Login failed");
            return StatusCode(500, "Internal server error");
        }
    }

    [EnableRateLimiting(RateLimitingSetup.AuthRegisterPolicy)]
    [HttpPost("CompanyCreate")]
    public async Task<IActionResult> CompanyCreate([FromBody] CompanyCreateDto request)
    {
        try
        {
            var existing = await _companyRepository.GetByEmailAsync(request.Email);
            if (existing != null)
            {
                return Conflict(new
                {
                    code = "EMAIL_ALREADY_EXISTS",
                    message = "A company with this email is already registered."
                });
            }

            var created = await _companyService.CreateAsync(request);
            try
            {
                var entity = await _companyRepository.GetByEmailAsync(request.Email);
                var ip = ClientIpResolver.GetClientIp(HttpContext);
                if (entity != null)
                {
                    await _tickets.CreateForCompanyAsync(
                        entity.Id,
                        entity.Name,
                        entity.Location,
                        entity.Email,
                        ip);
                }
            }
            catch (Exception ticketEx)
            {
                _logger.LogWarning(ticketEx, "Failed to create verification ticket for email {Email}", request.Email);
            }
            return StatusCode(201);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while creating company");
            return StatusCode(500, "Failed to create company.");
        }
    }

    [EnableRateLimiting(RateLimitingSetup.AuthRefreshPolicy)]
    [HttpPost("CompanyRefresh")]
    public async Task<IActionResult> CompanyRefresh([FromBody] RefreshRequest request)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(request?.Token))
                return Unauthorized("Invalid or expired refresh token");

            var refreshToken = await _jwtService.GetRefreshTokenAsync(request.Token);
            if (refreshToken == null || refreshToken.ExpiryDate < DateTime.UtcNow)
                return Unauthorized("Invalid or expired refresh token");

            var company = await _companyRepository.GetByIdAsync(refreshToken.UserId);
            if (company == null)
                return Unauthorized("Company not found");
            if (company.IsBlocked)
                return BuildCompanyBlockedResult();

            var newAccess = _jwtService.GenerateAccessToken(
                refreshToken.UserId,
                company.Email,
                "Company",
                refreshToken.UserId,
                company.SubscriptionEnd,
                actorName: company.Name);
            var newRefresh = await _jwtService.GenerateRefreshToken(refreshToken.UserId);

            return Ok(new { AccessToken = newAccess, RefreshToken = newRefresh });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Token refresh failed");
            return StatusCode(500, "Internal server error");
        }
    }

    [EnableRateLimiting(RateLimitingSetup.AuthRefreshPolicy)]
    [HttpPost("UserRefresh")]
    public async Task<IActionResult> UserRefresh([FromBody] RefreshRequest request)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(request?.Token))
                return Unauthorized("Invalid or expired refresh token");

            var refreshToken = await _jwtService.GetRefreshTokenAsync(request.Token);
            if (refreshToken == null || refreshToken.ExpiryDate < DateTime.UtcNow)
                return Unauthorized("Invalid or expired refresh token");

            var user = await _userService.GetByIdForAuthAsync(refreshToken.UserId);
            var companyId = await _userService.GetCompanyIdByEmail(user.Email);
            var company = await _companyRepository.GetByIdAsync(companyId);
            if (company == null)
                return Unauthorized("Company not found");
            if (company.IsBlocked)
                return BuildCompanyBlockedResult();

            var newAccess = _jwtService.GenerateAccessToken(
                user.Id,
                user.Email,
                "User",
                companyId,
                company.SubscriptionEnd,
                user.Role.ToString(),
                user.Name);
            var newRefresh = await _jwtService.GenerateRefreshToken(user.Id);

            return Ok(new { AccessToken = newAccess, RefreshToken = newRefresh });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Token refresh failed");
            return StatusCode(500, "Internal server error");
        }
    }
}
