using Shared.Dtos.CashDto;

namespace Aplication.Interfaces;

public interface ICashShiftService
{
    Task<CurrentShiftStatusDto> GetCurrentStatusAsync(Guid companyId, string? deviceToken);
    Task<BindDeviceResponseDto> BindDeviceAsync(Guid companyId);
    Task<CashRegisterDto> UnbindDeviceAsync(Guid companyId);
    Task<CashShiftSummaryDto> OpenShiftAsync(Guid companyId, decimal openingFloat, string? deviceToken);
    Task<CashShiftDetailDto> CloseShiftAsync(Guid companyId, Guid shiftId);
    Task<CashShiftSummaryDto> PayOrderAsync(Guid companyId, Guid orderId, PayRequestDto dto, string? deviceToken, bool requireDeviceToken);
    Task<CashShiftSummaryDto> PayAppointmentAsync(Guid companyId, Guid appointmentId, PayRequestDto dto, string? deviceToken, bool requireDeviceToken);
    Task<ShiftRefundLineDto> CreateRefundAsync(Guid companyId, CreateRefundRequestDto dto);
    Task<IReadOnlyList<CashShiftSummaryDto>> GetShiftsAsync(Guid companyId, int limit = 50);
    Task<CashShiftDetailDto?> GetShiftDetailAsync(Guid companyId, Guid shiftId);
    Task<IReadOnlyList<ShiftRefundLineDto>> GetDocumentRefundsAsync(Guid companyId, Guid? orderId, Guid? appointmentId);
}
