using CrmPridnestrovye.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace CrmPridnestrovye.Controllers;

/// <summary>
/// Serves fixed POS installer binaries from a read-only directory.
/// Accepts no user-supplied filenames or paths to prevent path traversal.
/// </summary>
[ApiController]
[Route("api/[controller]")]
[AllowAnonymous]
[EnableRateLimiting(RateLimitingSetup.DownloadsPolicy)]
public class DownloadsController : ControllerBase
{
    private const string WindowsFileName = "DniestrCRM-POS-Windows.zip";
    private const string AndroidFileName = "DniestrCRM-POS-Android.apk";
    private readonly string _downloadsDir;

    public DownloadsController(IConfiguration configuration)
    {
        var configured = configuration["DownloadsSettings:Dir"];
        _downloadsDir = string.IsNullOrWhiteSpace(configured) ? "/app/downloads" : configured;
    }

    [HttpGet("pos/windows")]
    public IActionResult DownloadPosWindows() =>
        ServeFixedFile(WindowsFileName, "application/zip");

    [HttpGet("pos/android")]
    public IActionResult DownloadPosAndroid() =>
        ServeFixedFile(AndroidFileName, "application/vnd.android.package-archive");

    private IActionResult ServeFixedFile(string fixedFileName, string contentType)
    {
        var fullBase = Path.GetFullPath(_downloadsDir);
        var fullPath = Path.GetFullPath(Path.Combine(fullBase, fixedFileName));

        if (!fullPath.StartsWith(fullBase.TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar, StringComparison.Ordinal))
        {
            return NotFound(new { code = "FILE_NOT_FOUND", message = "Installer is not available yet." });
        }

        if (!System.IO.File.Exists(fullPath))
        {
            return NotFound(new { code = "FILE_NOT_FOUND", message = "Installer is not available yet." });
        }

        var attrs = System.IO.File.GetAttributes(fullPath);
        if ((attrs & FileAttributes.ReparsePoint) != 0)
        {
            return NotFound(new { code = "FILE_NOT_FOUND", message = "Installer is not available yet." });
        }

        Response.Headers["X-Content-Type-Options"] = "nosniff";
        Response.Headers["Cache-Control"] = "no-cache";
        return PhysicalFile(fullPath, contentType, fixedFileName, enableRangeProcessing: true);
    }
}
