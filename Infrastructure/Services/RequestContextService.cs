using System.Security.Claims;
using System.Text.RegularExpressions;
using Aplication.Interfaces;
using Microsoft.AspNetCore.Http;

namespace CrmPridnestrovye.Services;

public sealed partial class RequestContextService : IRequestContext
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public RequestContextService(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    public string ActorType
    {
        get
        {
            var user = _httpContextAccessor.HttpContext?.User;
            if (user?.Identity?.IsAuthenticated != true) return "System";

            var role = user.FindFirst(ClaimTypes.Role)?.Value ?? user.FindFirst("role")?.Value;
            if (string.Equals(role, "Company", StringComparison.OrdinalIgnoreCase)) return "Company";
            if (string.Equals(role, "User", StringComparison.OrdinalIgnoreCase)) return "User";
            return "System";
        }
    }

    public Guid? ActorId
    {
        get
        {
            var raw = _httpContextAccessor.HttpContext?.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return Guid.TryParse(raw, out var id) ? id : null;
        }
    }

    public string ActorName
    {
        get
        {
            var user = _httpContextAccessor.HttpContext?.User;
            if (user?.Identity?.IsAuthenticated != true) return "System";

            var name = user.FindFirst("name")?.Value?.Trim();
            if (!string.IsNullOrEmpty(name)) return name;

            var email = user.FindFirst(ClaimTypes.Email)?.Value?.Trim();
            if (!string.IsNullOrEmpty(email)) return email;

            return ActorType;
        }
    }

    public string TraceId
    {
        get
        {
            var ctx = _httpContextAccessor.HttpContext;
            if (ctx == null) return Guid.NewGuid().ToString("N");

            var header = ctx.Request.Headers["X-Trace-Id"].ToString().Trim();
            if (IsSafeTraceId(header)) return header;

            var traceId = ctx.TraceIdentifier;
            if (!string.IsNullOrWhiteSpace(traceId))
            {
                return traceId.Length > 64 ? traceId[..64] : traceId;
            }

            return Guid.NewGuid().ToString("N");
        }
    }

    public static bool IsSafeTraceId(string value)
    {
        return value.Length is >= 8 and <= 64 && SafeTraceRegex().IsMatch(value);
    }

    [GeneratedRegex("^[A-Za-z0-9\\-_.:]+$")]
    private static partial Regex SafeTraceRegex();
}
