using Aplication.Exceptions;
using Aplication.Services;
using CrmPridnestrovye.Security;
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
    private readonly ILoginProtectionService _loginProtection;
    private readonly ILogger<AuthController> _logger;

    public AuthController(
        JwtService jwtService,
        UserService userService,
        CompanyService companyService,
        ILoginProtectionService loginProtection,
        ILogger<AuthController> logger)
    {
        _jwtService = jwtService;
        _userService = userService;
        _companyService = companyService;
        _loginProtection = loginProtection;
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

            var accessToken = _jwtService.GenerateAccessToken(company.Id, company.Email, "Company", company.Id, company.SubscriptionEnd);
            var refreshToken = await _jwtService.GenerateRefreshToken(company.Id);

            return Ok(new { AccessToken = accessToken, RefreshToken = refreshToken });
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

            var accessToken = _jwtService.GenerateAccessToken(user.Id, user.Email, "User", companyId, company.SubscriptionEnd);
            var refreshToken = await _jwtService.GenerateRefreshToken(user.Id);

            return Ok(new { AccessToken = accessToken, RefreshToken = refreshToken });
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
            await _companyService.CreateAsync(request);
            return StatusCode(201);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while creating company");
            return StatusCode(500, ex.Message);
        }
    }

    [EnableRateLimiting(RateLimitingSetup.AuthRefreshPolicy)]
    [HttpGet("CompanyRefresh")]
    public async Task<IActionResult> CompanyRefresh([FromQuery] RefreshRequest request)
    {
        try
        {
            var refreshToken = await _jwtService.GetRefreshTokenAsync(request.Token);
            if (refreshToken == null || refreshToken.ExpiryDate < DateTime.UtcNow)
                return Unauthorized("Invalid or expired refresh token");

            var company = await _companyService.GetByIdAsync(refreshToken.UserId);
            var newAccess = _jwtService.GenerateAccessToken(refreshToken.UserId, company.Email, "Company", refreshToken.UserId, company.SubscriptionEnd);

            return Ok(new { AccessToken = newAccess });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Token refresh failed");
            return StatusCode(500, "Internal server error");
        }
    }

    [EnableRateLimiting(RateLimitingSetup.AuthRefreshPolicy)]
    [HttpGet("UserRefresh")]
    public async Task<IActionResult> UserRefresh([FromQuery] RefreshRequest request)
    {
        try
        {
            var refreshToken = await _jwtService.GetRefreshTokenAsync(request.Token);
            if (refreshToken == null || refreshToken.ExpiryDate < DateTime.UtcNow)
                return Unauthorized("Invalid or expired refresh token");

            var user = await _userService.GetByIdAsync(refreshToken.UserId);
            var companyId = await _userService.GetCompanyIdByEmail(user.Email);
            var company = await _companyService.GetByIdAsync(companyId);

            var newAccess = _jwtService.GenerateAccessToken(user.Id, user.Email, user.Role.ToString(), companyId, company.SubscriptionEnd);

            return Ok(new { AccessToken = newAccess });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Token refresh failed");
            return StatusCode(500, "Internal server error");
        }
    }
}
