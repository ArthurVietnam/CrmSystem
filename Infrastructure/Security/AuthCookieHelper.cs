using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Shared.Dtos.TokensRequsts;

namespace CrmPridnestrovye.Security;

public static class AuthCookieHelper
{
    public const string AccessTokenCookie = "crm_access_token";
    public const string RefreshTokenCookie = "crm_refresh_token";
    public const string CsrfHeaderName = "X-Requested-With";
    public const string RefreshCookiePath = "/api/Auth";

    private static SameSiteMode ResolveSameSite(IConfiguration config)
    {
        var raw = config["AuthCookie:SameSite"];
        if (string.Equals(raw, "None", StringComparison.OrdinalIgnoreCase))
            return SameSiteMode.None;
        if (string.Equals(raw, "Strict", StringComparison.OrdinalIgnoreCase))
            return SameSiteMode.Strict;
        return SameSiteMode.Lax;
    }

    public static void AppendAuthCookies(
        HttpResponse response,
        string accessToken,
        string refreshToken,
        bool isProduction,
        IConfiguration config)
    {
        var sameSite = ResolveSameSite(config);
        var secure = isProduction || sameSite == SameSiteMode.None;

        var accessMinutes = 30;
        if (int.TryParse(config["Jwt:ExpiresInMinutes"], out var configuredMinutes) &&
            configuredMinutes > 0 &&
            configuredMinutes <= 120)
        {
            accessMinutes = Math.Min(configuredMinutes, 30);
        }

        response.Cookies.Append(AccessTokenCookie, accessToken, new CookieOptions
        {
            HttpOnly = true,
            Secure = secure,
            SameSite = sameSite,
            Path = "/",
            MaxAge = TimeSpan.FromMinutes(accessMinutes),
            IsEssential = true,
        });

        response.Cookies.Append(RefreshTokenCookie, refreshToken, new CookieOptions
        {
            HttpOnly = true,
            Secure = secure,
            SameSite = sameSite,
            Path = RefreshCookiePath,
            MaxAge = TimeSpan.FromDays(7),
            IsEssential = true,
        });
    }

    public static void ClearAuthCookies(
        HttpResponse response,
        bool isProduction,
        IConfiguration config)
    {
        var sameSite = ResolveSameSite(config);
        var secure = isProduction || sameSite == SameSiteMode.None;

        response.Cookies.Delete(AccessTokenCookie, new CookieOptions
        {
            HttpOnly = true,
            Secure = secure,
            SameSite = sameSite,
            Path = "/",
        });

        response.Cookies.Delete(RefreshTokenCookie, new CookieOptions
        {
            HttpOnly = true,
            Secure = secure,
            SameSite = sameSite,
            Path = RefreshCookiePath,
        });
    }

    public static string? ReadRefreshToken(HttpRequest request, RefreshRequest? body)
    {
        if (request.Cookies.TryGetValue(RefreshTokenCookie, out var cookieToken) &&
            !string.IsNullOrWhiteSpace(cookieToken))
        {
            return cookieToken;
        }

        return string.IsNullOrWhiteSpace(body?.Token) ? null : body.Token;
    }

    public static bool IsStateChangingMethod(string method) =>
        HttpMethods.IsPost(method) ||
        HttpMethods.IsPut(method) ||
        HttpMethods.IsDelete(method) ||
        HttpMethods.IsPatch(method);
}
