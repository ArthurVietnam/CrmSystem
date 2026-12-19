using System.Security.Cryptography;
using System.Text;

namespace Aplication.Services;

public static class PasswordHasher
{
    public static string Hash(string plainPassword)
    {
        if (string.IsNullOrEmpty(plainPassword))
            throw new ArgumentException("Password cannot be empty", nameof(plainPassword));

        return BCrypt.Net.BCrypt.HashPassword(plainPassword);
    }

    public static bool IsBcryptHash(string? value)
    {
        if (string.IsNullOrEmpty(value) || value.Length < 59)
            return false;

        return value.StartsWith("$2a$", StringComparison.Ordinal)
               || value.StartsWith("$2b$", StringComparison.Ordinal)
               || value.StartsWith("$2y$", StringComparison.Ordinal);
    }

    public static bool Verify(string plainPassword, string storedPassword, out bool needsRehash)
    {
        needsRehash = false;

        if (string.IsNullOrEmpty(plainPassword) || string.IsNullOrEmpty(storedPassword))
            return false;

        if (IsBcryptHash(storedPassword))
        {
            return BCrypt.Net.BCrypt.Verify(plainPassword, storedPassword);
        }

        // Legacy plaintext account: verify in constant time and upgrade to BCrypt hash on login.
        var inputBytes = Encoding.UTF8.GetBytes(plainPassword);
        var storedBytes = Encoding.UTF8.GetBytes(storedPassword);
        var matches = inputBytes.Length == storedBytes.Length
                      && CryptographicOperations.FixedTimeEquals(inputBytes, storedBytes);

        if (matches)
            needsRehash = true;

        return matches;
    }
}
