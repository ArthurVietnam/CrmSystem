using System.Security.Claims;
using Aplication.Exceptions;
using Aplication.Interfaces.Repository;
using Aplication.Services;
using CrmPridnestrovye.Security;
using CrmPridnestrovye.Services;
using Microsoft.AspNetCore.Authorization;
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
    private readonly IConfiguration _config;
    private readonly IHostEnvironment _env;
    private readonly ILogger<AuthController> _logger;

    public AuthController(
        JwtService jwtService,
        UserService userService,
        CompanyService companyService,
        ICompanyRepository companyRepository,
        ILoginProtectionService loginProtection,
        IAdminVerificationTicketService tickets,
        IConfiguration config,
        IHostEnvironment env,
        ILogger<AuthController> logger)
    {
        _jwtService = jwtService;
        _userService = userService;
        _companyService = companyService;
        _companyRepository = companyRepository;
        _loginProtection = loginProtection;
        _tickets = tickets;
        _config = config;
        _env = env;
        _logger = logger;
    }

    private object BuildSessionPayload(
        string accessToken,
        string userType,
        string? userRole,
        Guid userId,
        Guid companyId,
        DateTime subscriptionEnd) => new
    {
        AccessToken = accessToken,
        UserType = userType,
        UserRole = userRole,
        UserId = userId,
        CompanyId = companyId,
        SubscriptionEnd = subscriptionEnd.ToUniversalTime().ToString("O"),
    };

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
            AuthCookieHelper.AppendAuthCookies(Response, accessToken, refreshToken, !_env.IsDevelopment(), _config);

            return Ok(BuildSessionPayload(accessToken, "company", null, company.Id, company.Id, company.SubscriptionEnd));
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
            AuthCookieHelper.AppendAuthCookies(Response, accessToken, refreshToken, !_env.IsDevelopment(), _config);

            return Ok(BuildSessionPayload(accessToken, "user", user.Role.ToString(), user.Id, companyId, company.SubscriptionEnd));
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
    public async Task<IActionResult> CompanyRefresh([FromBody] RefreshRequest? request = null)
    {
        try
        {
            var rawToken = AuthCookieHelper.ReadRefreshToken(Request, request);
            if (string.IsNullOrWhiteSpace(rawToken))
                return Unauthorized("Invalid or expired refresh token");

            var refreshToken = await _jwtService.GetRefreshTokenAsync(rawToken);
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
            AuthCookieHelper.AppendAuthCookies(Response, newAccess, newRefresh, !_env.IsDevelopment(), _config);

            return Ok(BuildSessionPayload(newAccess, "company", null, company.Id, company.Id, company.SubscriptionEnd));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Token refresh failed");
            return StatusCode(500, "Internal server error");
        }
    }

    [EnableRateLimiting(RateLimitingSetup.AuthRefreshPolicy)]
    [HttpPost("UserRefresh")]
    public async Task<IActionResult> UserRefresh([FromBody] RefreshRequest? request = null)
    {
        try
        {
            var rawToken = AuthCookieHelper.ReadRefreshToken(Request, request);
            if (string.IsNullOrWhiteSpace(rawToken))
                return Unauthorized("Invalid or expired refresh token");

            var refreshToken = await _jwtService.GetRefreshTokenAsync(rawToken);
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
            AuthCookieHelper.AppendAuthCookies(Response, newAccess, newRefresh, !_env.IsDevelopment(), _config);

            return Ok(BuildSessionPayload(newAccess, "user", user.Role.ToString(), user.Id, companyId, company.SubscriptionEnd));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Token refresh failed");
            return StatusCode(500, "Internal server error");
        }
    }

    [HttpPost("Logout")]
    public async Task<IActionResult> Logout([FromBody] RefreshRequest? request = null)
    {
        try
        {
            var rawToken = AuthCookieHelper.ReadRefreshToken(Request, request);
            if (!string.IsNullOrWhiteSpace(rawToken))
            {
                await _jwtService.RemoveRefreshTokenAsync(rawToken);
            }
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Failed to revoke refresh token during logout");
        }

        AuthCookieHelper.ClearAuthCookies(Response, !_env.IsDevelopment(), _config);
        return Ok(new { message = "Logged out" });
    }

    [Authorize]
    [HttpGet("Session")]
    public IActionResult GetSession()
    {
        var roleClaim = User.FindFirstValue(ClaimTypes.Role);
        var userType = string.Equals(roleClaim, "Company", StringComparison.OrdinalIgnoreCase)
            ? "company"
            : "user";
        var userRole = User.FindFirstValue("userRole");
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var companyId = User.FindFirstValue("companyId");
        var subscriptionEnd = User.FindFirstValue("expired");

        return Ok(new
        {
            UserType = userType,
            UserRole = userRole,
            UserId = userId,
            CompanyId = companyId,
            SubscriptionEnd = subscriptionEnd,
        });
    }
}
