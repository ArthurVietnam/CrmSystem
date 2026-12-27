using System.Security.Claims;

namespace CrmPridnestrovye.Security;

public static class ClaimsPrincipalExtensions
{
    public static bool TryGetCompanyId(this ClaimsPrincipal user, out Guid companyId)
    {
        var value = user.FindFirst("companyId")?.Value;
        return Guid.TryParse(value, out companyId);
    }

    public static bool TryGetUserId(this ClaimsPrincipal user, out Guid userId)
    {
        var value = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.TryParse(value, out userId);
    }
}
