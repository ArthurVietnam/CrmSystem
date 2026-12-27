using System.Net;

namespace CrmPridnestrovye.Security;

public static class ClientIpResolver
{
    public static string GetClientIp(HttpContext context)
    {
        var remoteIp = context.Connection.RemoteIpAddress;
        var trustProxyHeaders = remoteIp != null && IsTrustedProxy(remoteIp);

        if (trustProxyHeaders)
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
        }

        return remoteIp?.ToString() ?? "unknown";
    }

    private static bool IsTrustedProxy(IPAddress address)
    {
        if (address.IsIPv4MappedToIPv6)
        {
            address = address.MapToIPv4();
        }

        if (IPAddress.IsLoopback(address))
        {
            return true;
        }

        if (address.AddressFamily == System.Net.Sockets.AddressFamily.InterNetwork)
        {
            var bytes = address.GetAddressBytes();
            // RFC1918 private ranges (Docker bridge / local reverse proxy only; excludes Tailscale 100.64.0.0/10).
            return bytes[0] == 10
                   || (bytes[0] == 172 && bytes[1] >= 16 && bytes[1] <= 31)
                   || (bytes[0] == 192 && bytes[1] == 168);
        }

        return false;
    }
}
