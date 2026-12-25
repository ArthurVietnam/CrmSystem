namespace Aplication.Exceptions;

public class CompanyBlockedException : Exception
{
    public CompanyBlockedException()
        : base("Company account is blocked. Contact gera.gde.dom@list.ru.")
    {
    }

    public object ToPayload() => new
    {
        code = "COMPANY_BLOCKED",
        message = Message
    };
}
