using Microsoft.Extensions.Caching.Memory;

namespace CrmPridnestrovye.Security;

public sealed record LockoutStatus(bool IsLocked, int RetryAfterSeconds);

public interface ILoginProtectionService
{
    LockoutStatus CheckLoginLockout(string ip, string? email);
    LockoutStatus RecordLoginFailure(string ip, string? email);
    void ClearLoginFailures(string ip, string? email);

    LockoutStatus CheckAdminKeyLockout(string ip);
    LockoutStatus RecordAdminKeyFailure(string ip);
    void ClearAdminKeyFailures(string ip);
}

public sealed class LoginProtectionService : ILoginProtectionService, IDisposable
{
    private const int AccountMaxFailures = 5;
    private const int IpMaxFailures = 20;
    private const int AdminMaxFailures = 5;
    private static readonly TimeSpan Window = TimeSpan.FromMinutes(15);
    private static readonly TimeSpan LockoutDuration = TimeSpan.FromMinutes(15);

    private readonly MemoryCache _cache = new(new MemoryCacheOptions { SizeLimit = 10_000 });
    private readonly object _lock = new();

    private sealed class CounterEntry
    {
        public int Count { get; set; }
        public DateTimeOffset? LockedUntil { get; set; }
        public DateTimeOffset ExpiresAt { get; set; }
    }

    public LockoutStatus CheckLoginLockout(string ip, string? email)
    {
        var ipStatus = CheckKey(BuildIpKey("login", ip));
        if (ipStatus.IsLocked) return ipStatus;

        if (!string.IsNullOrWhiteSpace(email))
        {
            return CheckKey(BuildAccountKey(ip, email));
        }

        return new LockoutStatus(false, 0);
    }

    public LockoutStatus RecordLoginFailure(string ip, string? email)
    {
        var ipStatus = IncrementKey(BuildIpKey("login", ip), IpMaxFailures);
        if (!string.IsNullOrWhiteSpace(email))
        {
            var acctStatus = IncrementKey(BuildAccountKey(ip, email), AccountMaxFailures);
            if (acctStatus.IsLocked && (!ipStatus.IsLocked || acctStatus.RetryAfterSeconds > ipStatus.RetryAfterSeconds))
            {
                return acctStatus;
            }
        }

        return ipStatus;
    }

    public void ClearLoginFailures(string ip, string? email)
    {
        if (!string.IsNullOrWhiteSpace(email))
        {
            lock (_lock)
            {
                _cache.Remove(BuildAccountKey(ip, email));
            }
        }
    }

    public LockoutStatus CheckAdminKeyLockout(string ip) => CheckKey(BuildIpKey("admin", ip));

    public LockoutStatus RecordAdminKeyFailure(string ip) => IncrementKey(BuildIpKey("admin", ip), AdminMaxFailures);

    public void ClearAdminKeyFailures(string ip)
    {
        lock (_lock)
        {
            _cache.Remove(BuildIpKey("admin", ip));
        }
    }

    private LockoutStatus CheckKey(string key)
    {
        var now = DateTimeOffset.UtcNow;
        lock (_lock)
        {
            if (_cache.TryGetValue(key, out CounterEntry? entry) && entry?.LockedUntil is DateTimeOffset until)
            {
                if (until > now)
                {
                    var seconds = Math.Max(1, (int)Math.Ceiling((until - now).TotalSeconds));
                    return new LockoutStatus(true, seconds);
                }
            }
        }
        return new LockoutStatus(false, 0);
    }

    private LockoutStatus IncrementKey(string key, int maxFailures)
    {
        var now = DateTimeOffset.UtcNow;
        lock (_lock)
        {
            if (!_cache.TryGetValue(key, out CounterEntry? entry) || entry == null || entry.ExpiresAt <= now)
            {
                entry = new CounterEntry
                {
                    Count = 0,
                    ExpiresAt = now.Add(Window),
                };
            }

            if (entry.LockedUntil is DateTimeOffset lockedUntil && lockedUntil > now)
            {
                var remaining = Math.Max(1, (int)Math.Ceiling((lockedUntil - now).TotalSeconds));
                return new LockoutStatus(true, remaining);
            }

            entry.Count++;
            var status = new LockoutStatus(false, 0);

            if (entry.Count >= maxFailures)
            {
                var until = now.Add(LockoutDuration);
                entry.LockedUntil = until;
                entry.ExpiresAt = until;
                status = new LockoutStatus(true, (int)Math.Ceiling(LockoutDuration.TotalSeconds));
            }

            _cache.Set(key, entry, new MemoryCacheEntryOptions
            {
                AbsoluteExpiration = entry.ExpiresAt,
                Size = 1,
            });

            return status;
        }
    }

    private static string BuildIpKey(string scope, string ip) => $"{scope}:ip:{ip.Trim().ToLowerInvariant()}";

    private static string BuildAccountKey(string ip, string email) =>
        $"login:acct:{ip.Trim().ToLowerInvariant()}:{email.Trim().ToLowerInvariant()}";

    public void Dispose() => _cache.Dispose();
}
