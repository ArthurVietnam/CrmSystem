namespace Aplication.Exceptions;

public sealed class CashShiftException : Exception
{
    public int StatusCode { get; }
    public string Code { get; }
    public decimal? AvailableCash { get; }
    public decimal? RequestedAmount { get; }

    public CashShiftException(
        int statusCode,
        string code,
        string message,
        decimal? availableCash = null,
        decimal? requestedAmount = null)
        : base(message)
    {
        StatusCode = statusCode;
        Code = code;
        AvailableCash = availableCash;
        RequestedAmount = requestedAmount;
    }

    public object ToPayload() => new
    {
        code = Code,
        message = Message,
        availableCash = AvailableCash,
        requestedAmount = RequestedAmount
    };
}
