using System.Globalization;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace Aplication.Attributes.Authorization;

/// <summary>
/// Allows only Company owners or Users with UserRole.Admin ("Admin" in userRole claim)
/// and requires an active subscription.
/// </summary>
public class AuthorizeCompanyOrAdminAttribute : AuthorizeAttribute, IAsyncAuthorizationFilter
{
    public Task OnAuthorizationAsync(AuthorizationFilterContext context)
    {
        var user = context.HttpContext.User;

        if (!(user.Identity?.IsAuthenticated ?? false))
        {
            context.Result = new UnauthorizedResult();
            return Task.CompletedTask;
        }

        var isActive = user.Claims.Any(c =>
            c.Type == "expired" &&
            DateTime.TryParse(
                c.Value,
                CultureInfo.InvariantCulture,
                DateTimeStyles.AdjustToUniversal | DateTimeStyles.AssumeUniversal,
                out var expiry) &&
            expiry > DateTime.UtcNow);

        if (!isActive)
        {
            context.Result = new UnauthorizedResult();
            return Task.CompletedTask;
        }

        var isCompany = user.Claims.Any(c =>
            (c.Type == "role" || c.Type == ClaimTypes.Role) && c.Value == "Company");

        var isUserAdmin = user.Claims.Any(c =>
            c.Type == "userRole" && string.Equals(c.Value, "Admin", StringComparison.OrdinalIgnoreCase));

        if (!isCompany && !isUserAdmin)
        {
            context.Result = new ObjectResult(new
            {
                code = "FORBIDDEN_ROLE",
                message = "Only company owners or admins can modify clients and services."
            })
            {
                StatusCode = Microsoft.AspNetCore.Http.StatusCodes.Status403Forbidden
            };
        }

        return Task.CompletedTask;
    }
}
