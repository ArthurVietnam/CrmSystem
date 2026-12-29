using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Aplication.Exceptions;
using Aplication.Interfaces.Repository;
using Domain.Entities;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace Aplication.Services;

public class JwtService
{
    private readonly IConfiguration _config;
    private readonly IRefreshTokenRepository _refreshTokenRepo;

    public JwtService(IConfiguration config, IRefreshTokenRepository refreshTokenRepo)
    {
        _config = config;
        _refreshTokenRepo = refreshTokenRepo;
    }

    public string GenerateAccessToken(
        Guid id,
        string email,
        string role,
        Guid companyId,
        DateTime expireDate,
        string? userRole = null,
        string? actorName = null)
    {
        var claims = new List<Claim>
        {
            new Claim(ClaimTypes.NameIdentifier, id.ToString()),
            new Claim(ClaimTypes.Email, email),
            new Claim(ClaimTypes.Role, role),
            new Claim("companyId", companyId.ToString()),
            new Claim("expired", expireDate.ToUniversalTime().ToString("O"))
        };

        if (!string.IsNullOrWhiteSpace(userRole))
        {
            claims.Add(new Claim("userRole", userRole));
        }

        if (!string.IsNullOrWhiteSpace(actorName))
        {
            claims.Add(new Claim("name", actorName.Trim()));
        }

        var key = _config["JwtSettings:Secret"];
        if (string.IsNullOrEmpty(key) || key.Length < 32)
        {
            throw new Exception("JWT key must be at least 256 bits (32 bytes) in length.");
        }

        var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
        var creds = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

        var expiresMinutes = 30;
        if (int.TryParse(_config["Jwt:ExpiresInMinutes"], out var configuredMinutes) && configuredMinutes > 0 && configuredMinutes <= 120)
        {
            expiresMinutes = Math.Min(configuredMinutes, 30);
        }

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(expiresMinutes),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public async Task<string> GenerateRefreshToken(Guid entityId)
    {
        var existingToken = await _refreshTokenRepo.GetByUserIdAsync(entityId);
        if (existingToken != null)
        {
            await _refreshTokenRepo.RemoveAsync(existingToken.Token);
        }

        var rawToken = GenerateSecureRefreshToken();
        var hashedToken = HashToken(rawToken);

        var refreshToken = new RefreshToken(
            hashedToken,
            DateTime.UtcNow.AddDays(7),
            entityId
        );

        await _refreshTokenRepo.AddAsync(refreshToken);
        return rawToken;
    }

    public async Task<RefreshToken?> GetRefreshTokenAsync(string rawToken)
    {
        if (string.IsNullOrWhiteSpace(rawToken))
            return null;

        var hashedToken = HashToken(rawToken);
        return await _refreshTokenRepo.GetByTokenAsync(hashedToken);
    }

    public async Task RemoveRefreshTokenAsync(string rawToken)
    {
        if (string.IsNullOrWhiteSpace(rawToken))
            return;

        try
        {
            await _refreshTokenRepo.RemoveAsync(HashToken(rawToken));
        }
        catch (NotFoundException)
        {
            // Token already revoked or rotated; treat logout as idempotent.
        }
    }

    private static string HashToken(string rawToken)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(rawToken));
        return Convert.ToHexString(bytes).ToLowerInvariant();
    }

    private static string GenerateSecureRefreshToken(int size = 64)
    {
        var randomBytes = new byte[size];
        RandomNumberGenerator.Fill(randomBytes);
        return Convert.ToBase64String(randomBytes);
    }
}
