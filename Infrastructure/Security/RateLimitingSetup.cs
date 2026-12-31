using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;

namespace CrmPridnestrovye.Security;

public static class RateLimitingSetup
{
    public const string AuthLoginPolicy = "auth-login";
    public const string AuthRegisterPolicy = "auth-register";
    public const string AuthRefreshPolicy = "auth-refresh";
    public const string EmailCodePolicy = "email-code";
    public const string AdminPolicy = "admin";
    public const string DownloadsPolicy = "downloads";

    public static IServiceCollection AddCrmRateLimiting(this IServiceCollection services)
    {
        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

            options.OnRejected = async (context, cancellationToken) =>
            {
                var retryAfterSeconds = 60;
                if (context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter))
                {
                    retryAfterSeconds = Math.Max(1, (int)Math.Ceiling(retryAfter.TotalSeconds));
                }

                context.HttpContext.Response.StatusCode = StatusCodes.Status429TooManyRequests;
                context.HttpContext.Response.Headers.RetryAfter = retryAfterSeconds.ToString();
                context.HttpContext.Response.ContentType = "application/json";

                await context.HttpContext.Response.WriteAsJsonAsync(new
                {
                    code = "RATE_LIMITED",
                    retryAfterSeconds,
                    message = $"Too many requests. Please wait {retryAfterSeconds} seconds and try again.",
                }, cancellationToken);
            };

            // Global per-IP safety limit (skips CORS preflight OPTIONS requests).
            options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(httpContext =>
            {
                if (HttpMethods.IsOptions(httpContext.Request.Method))
                {
                    return RateLimitPartition.GetNoLimiter("cors-preflight");
                }

                var ip = ClientIpResolver.GetClientIp(httpContext);
                return RateLimitPartition.GetFixedWindowLimiter(
                    partitionKey: $"global:{ip}",
                    factory: _ => new FixedWindowRateLimiterOptions
                    {
                        PermitLimit = 180,
                        Window = TimeSpan.FromMinutes(1),
                        QueueLimit = 0,
                    });
            });

            options.AddPolicy(AuthLoginPolicy, httpContext =>
                RateLimitPartition.GetSlidingWindowLimiter(
                    partitionKey: $"login:{ClientIpResolver.GetClientIp(httpContext)}",
                    factory: _ => new SlidingWindowRateLimiterOptions
                    {
                        PermitLimit = 10,
                        Window = TimeSpan.FromMinutes(1),
                        SegmentsPerWindow = 4,
                        QueueLimit = 0,
                    }));

            options.AddPolicy(AuthRegisterPolicy, httpContext =>
                RateLimitPartition.GetFixedWindowLimiter(
                    partitionKey: $"register:{ClientIpResolver.GetClientIp(httpContext)}",
                    factory: _ => new FixedWindowRateLimiterOptions
                    {
                        PermitLimit = 5,
                        Window = TimeSpan.FromMinutes(10),
                        QueueLimit = 0,
                    }));

            options.AddPolicy(AuthRefreshPolicy, httpContext =>
                RateLimitPartition.GetFixedWindowLimiter(
                    partitionKey: $"refresh:{ClientIpResolver.GetClientIp(httpContext)}",
                    factory: _ => new FixedWindowRateLimiterOptions
                    {
                        PermitLimit = 30,
                        Window = TimeSpan.FromMinutes(1),
                        QueueLimit = 0,
                    }));

            options.AddPolicy(EmailCodePolicy, httpContext =>
                RateLimitPartition.GetFixedWindowLimiter(
                    partitionKey: $"email-code:{ClientIpResolver.GetClientIp(httpContext)}",
                    factory: _ => new FixedWindowRateLimiterOptions
                    {
                        PermitLimit = 5,
                        Window = TimeSpan.FromMinutes(10),
                        QueueLimit = 0,
                    }));

            options.AddPolicy(AdminPolicy, httpContext =>
                RateLimitPartition.GetFixedWindowLimiter(
                    partitionKey: $"admin:{ClientIpResolver.GetClientIp(httpContext)}",
                    factory: _ => new FixedWindowRateLimiterOptions
                    {
                        PermitLimit = 30,
                        Window = TimeSpan.FromMinutes(1),
                        QueueLimit = 0,
                    }));

            options.AddPolicy(DownloadsPolicy, httpContext =>
                RateLimitPartition.GetFixedWindowLimiter(
                    partitionKey: $"downloads:{ClientIpResolver.GetClientIp(httpContext)}",
                    factory: _ => new FixedWindowRateLimiterOptions
                    {
                        PermitLimit = 15,
                        Window = TimeSpan.FromMinutes(1),
                        QueueLimit = 0,
                    }));
        });

        return services;
    }
}
