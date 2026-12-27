using Aplication.Attributes.Authorization;
using Aplication.Exceptions;
using Aplication.Interfaces;
using Aplication.Services;
using CrmPridnestrovye.Security;
using Microsoft.AspNetCore.Mvc;

namespace CrmPridnestrovye.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReportsController : ControllerBase
{
    private readonly IReportService _reportService;
    private readonly PlanLimitService _planLimitService;

    public ReportsController(IReportService reportService, PlanLimitService planLimitService)
    {
        _reportService = reportService;
        _planLimitService = planLimitService;
    }

    [AuthorizeNoSub]
    [HttpGet("monthly")]
    public async Task<IActionResult> GetMonthlyReport([FromQuery] int month, [FromQuery] int year)
    {
        if (month < 1 || month > 12)
            return BadRequest("Month must be between 1 and 12.");
        if (year < 2000 || year > 2100)
            return BadRequest("Year must be between 2000 and 2100.");

        if (!User.TryGetCompanyId(out var companyId))
            return Unauthorized();

        try
        {
            await _planLimitService.EnsureCanExportReportsAsync(companyId);
            var fileBytes = await _reportService.GenerateMonthlyReportAsync(companyId, month, year);
            var fileName = $"Отчёт_{month:D2}_{year}.xlsx";
            return File(fileBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", fileName);
        }
        catch (PlanLimitException ex)
        {
            return StatusCode(403, ex.ToPayload());
        }
    }
}
