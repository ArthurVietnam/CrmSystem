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
    private const string WindowsFileName = "DniestrCRM-POS-Setup.exe";
    private const string AndroidFileName = "DniestrCRM-POS-Android.apk";
    private const string VersionFileName = "version.json";
    private readonly string _downloadsDir;

    public DownloadsController(IConfiguration configuration)
    {
        var configured = configuration["DownloadsSettings:Dir"];
        _downloadsDir = string.IsNullOrWhiteSpace(configured) ? "/app/downloads" : configured;
    }

    [HttpGet("pos/windows")]
    public IActionResult DownloadPosWindows() =>
        ServeFixedFile(WindowsFileName, "application/octet-stream", isAttachment: true);

    [HttpGet("pos/android")]
    public IActionResult DownloadPosAndroid() =>
        ServeFixedFile(AndroidFileName, "application/vnd.android.package-archive", isAttachment: true);

    [HttpGet("pos/version")]
    public IActionResult GetPosVersion() =>
        ServeFixedFile(VersionFileName, "application/json", isAttachment: false);

    private IActionResult ServeFixedFile(string fixedFileName, string contentType, bool isAttachment)
    {
        var fullBase = Path.GetFullPath(_downloadsDir);
        var fullPath = Path.GetFullPath(Path.Combine(fullBase, fixedFileName));

        if (!fullPath.StartsWith(fullBase.TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar, StringComparison.Ordinal))
        {
            return NotFound(new { code = "FILE_NOT_FOUND", message = "File is not available yet." });
        }

        if (!System.IO.File.Exists(fullPath))
        {
            return NotFound(new { code = "FILE_NOT_FOUND", message = "File is not available yet." });
        }

        var attrs = System.IO.File.GetAttributes(fullPath);
        if ((attrs & FileAttributes.ReparsePoint) != 0)
        {
            return NotFound(new { code = "FILE_NOT_FOUND", message = "File is not available yet." });
        }

        Response.Headers["X-Content-Type-Options"] = "nosniff";
        Response.Headers["Cache-Control"] = isAttachment ? "no-cache" : "no-store";
        if (isAttachment)
        {
            return PhysicalFile(fullPath, contentType, fixedFileName, enableRangeProcessing: true);
        }
        return PhysicalFile(fullPath, contentType);
    }
}
