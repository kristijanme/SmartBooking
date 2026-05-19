using System.Diagnostics;
using SmartBooking.API.Exceptions;

namespace SmartBooking.API.Middleware;

public class ApiExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ApiExceptionMiddleware> _logger;
    private readonly IWebHostEnvironment _environment;

    public ApiExceptionMiddleware(
        RequestDelegate next,
        ILogger<ApiExceptionMiddleware> logger,
        IWebHostEnvironment environment)
    {
        _next = next;
        _logger = logger;
        _environment = environment;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex) when (!context.Response.HasStarted)
        {
            await WriteErrorAsync(context, ex);
        }
    }

    private async Task WriteErrorAsync(HttpContext context, Exception exception)
    {
        var statusCode = exception is ApiException apiException
            ? apiException.StatusCode
            : StatusCodes.Status500InternalServerError;

        if (statusCode == StatusCodes.Status500InternalServerError)
        {
            _logger.LogError(exception, "Unhandled API exception.");
        }
        else
        {
            _logger.LogWarning(exception, "Handled API exception.");
        }

        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/json";

        var response = new Dictionary<string, object?>
        {
            ["message"] = statusCode == StatusCodes.Status500InternalServerError
                ? "An unexpected error occurred."
                : exception.Message,
            ["status"] = statusCode,
            ["traceId"] = Activity.Current?.Id ?? context.TraceIdentifier
        };

        if (exception is ApiException { Errors: not null } apiWithErrors)
        {
            response["errors"] = apiWithErrors.Errors;
        }

        if (_environment.IsDevelopment() && statusCode == StatusCodes.Status500InternalServerError)
        {
            response["detail"] = exception.Message;
        }

        await context.Response.WriteAsJsonAsync(response);
    }
}
