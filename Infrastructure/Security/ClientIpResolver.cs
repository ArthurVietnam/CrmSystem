using System.Net;

namespace CrmPridnestrovye.Security;

public static class ClientIpResolver
{
    public static string GetClientIp(HttpContext context)
    {
        var headers = context.Request.Headers;

        // Cloudflare Tunnel supplies the real client IP in CF-Connecting-IP.
        var cfIp = headers["CF-Connecting-IP"].ToString().Trim();
        if (IPAddress.TryParse(cfIp, out var parsedCf))
        {
            return parsedCf.ToString();
        }

        // Standard reverse-proxy fallback: take the first valid hop.
        var forwarded = headers["X-Forwarded-For"].ToString();
        if (!string.IsNullOrWhiteSpace(forwarded))
        {
            var first = forwarded.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)[0];
            if (IPAddress.TryParse(first, out var parsedFwd))
            {
                return parsedFwd.ToString();
            }
        }

        return context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
    }
}
