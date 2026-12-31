using System.Text;
using Aplication.Interfaces;
using Aplication.Interfaces.Repository;
using Aplication.Mapping;
using Aplication.Services;
using CrmPridnestrovye.Caching;
using CrmPridnestrovye.Dal.EntityFrameworkCore;
using CrmPridnestrovye.Dal.Repositories;
using CrmPridnestrovye.Security;
using CrmPridnestrovye.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

#region  Repositories

builder.Services.AddScoped<IAppointmentRepository, AppointmentRepository>();
builder.Services.AddScoped<IAppointmentServiceRepository, AppointmentServiceRepository>();
builder.Services.AddScoped<IClientRepository, ClientRepository>();
builder.Services.AddScoped<ICompanyRepository, CompanyRepository>();
builder.Services.AddScoped<IOrderRepository, OrderRepository>();
builder.Services.AddScoped<IOrderServiceRepository, OrderServiceRepository>();
builder.Services.AddScoped<IServiceRepository, ServiceRepository>();
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IVerificationCodeRepository,VerificationCodeRepository>();
builder.Services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();

#endregion

#region Other

builder.Services.AddDbContext<ProjectDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));
builder.Services.AddHttpContextAccessor();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "CRM API", Version = "v1" });
    
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter JWT token starting with 'Bearer' (eg Bearer eyJhbGciOi...)"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Id = "Bearer",
                    Type = ReferenceType.SecurityScheme
                }
            },
            Array.Empty<string>()
        }
    });
});

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = null; 
    });

#endregion

#region Services

builder.Services.AddScoped<AppointmentService>();
builder.Services.AddScoped<AppointmentServiceService>();
builder.Services.AddScoped<ClientService>();
builder.Services.AddScoped<CompanyService>();
builder.Services.AddScoped<PlanLimitService>();
builder.Services.AddScoped<OrderServices>();
builder.Services.AddScoped<OrderServiceService>();
builder.Services.AddScoped<ServiceService>();
builder.Services.AddScoped<UserService>();
builder.Services.AddScoped<VerificationService>(); 
builder.Services.AddScoped<JwtService>();
builder.Services.AddScoped<IRequestContext, RequestContextService>();
builder.Services.AddScoped<IAuditTrailService, AuditTrailService>();
builder.Services.AddScoped<IAuditEventQueryService, AuditEventQueryService>();
builder.Services.AddScoped<ICashShiftService, CashShiftService>();
builder.Services.AddScoped<IReportService, ReportService>();
builder.Services.AddSingleton<IAdminAuditLogService, AdminAuditLogService>();
builder.Services.AddSingleton<IAdminVerificationTicketService, AdminVerificationTicketService>();
builder.Services.AddSingleton<ILoginProtectionService, LoginProtectionService>();
builder.Services.AddCrmRateLimiting();
builder.Services.AddScoped<IAdminCompanyService, AdminCompanyService>();
builder.Services.Configure<EmailSettings>(builder.Configuration.GetSection("EmailSettings"));
builder.Services.AddScoped<IEmailService, EmailService>();

builder.Services.AddDataProtection()
    .PersistKeysToFileSystem(new DirectoryInfo("/app/keys"))
    .SetApplicationName("CRM");

#endregion

#region Mappers

builder.Services.AddAutoMapper(cfg =>
{
    var licenseKey = builder.Configuration["AutoMapper:LicenseKey"];
    if (!string.IsNullOrWhiteSpace(licenseKey))
    {
        cfg.LicenseKey = licenseKey;
    }
}, typeof(AppointmentProfile).Assembly);

#endregion

#region Cache

builder.Services.AddSingleton<ICacheService, RedisCacheService>();
builder.Services.AddStackExchangeRedisCache(options =>
{
    options.Configuration = builder.Configuration.GetConnectionString("Redis") ?? "crm-redis";
});

#endregion

#region Auth

var jwtSecret = builder.Configuration["JwtSettings:Secret"]
                ?? Environment.GetEnvironmentVariable("JwtSettings__Secret");
if (string.IsNullOrWhiteSpace(jwtSecret) || jwtSecret.Length < 32)
{
    throw new InvalidOperationException("JwtSettings:Secret must be configured with at least 32 characters.");
}

var jwtSettings = builder.Configuration.GetSection("Jwt");
builder.Services.AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret))
        };
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                if (!context.Request.Headers.ContainsKey("Authorization") &&
                    context.Request.Cookies.TryGetValue(AuthCookieHelper.AccessTokenCookie, out var cookieToken) &&
                    !string.IsNullOrWhiteSpace(cookieToken))
                {
                    context.Token = cookieToken;
                }
                return Task.CompletedTask;
            }
        };
    });

var configuredOrigins = (builder.Configuration["Cors:AllowedOrigins"] ?? string.Empty)
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
var allowedOrigins = configuredOrigins.Length > 0
    ? configuredOrigins
    : new[]
    {
        "https://muntyandev.ru",
        "https://www.muntyandev.ru",
        "https://dniestrcrm.ru",
        "https://www.dniestrcrm.ru",
    };

builder.Services.AddCors(options =>
{
    options.AddPolicy("Dev", policy =>
    {
        policy.SetIsOriginAllowed(_ => true)
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials();
    });

    options.AddPolicy("Prod", policy =>
    {
        policy.WithOrigins(allowedOrigins)
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials();
    });
});

#endregion

#region StartUp

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseDeveloperExceptionPage();
    app.UseSwagger();
    app.UseSwaggerUI();
}
else
{
    app.UseExceptionHandler(errorApp =>
    {
        errorApp.Run(async context =>
        {
            var feature = context.Features.Get<Microsoft.AspNetCore.Diagnostics.IExceptionHandlerFeature>();
            if (feature?.Error != null)
            {
                var logger = context.RequestServices.GetRequiredService<ILoggerFactory>().CreateLogger("GlobalExceptionHandler");
                logger.LogError(feature.Error, "Unhandled exception (traceId={TraceId})", context.TraceIdentifier);
            }
            context.Response.StatusCode = StatusCodes.Status500InternalServerError;
            context.Response.ContentType = "application/json";
            await context.Response.WriteAsJsonAsync(new
            {
                code = "INTERNAL_ERROR",
                traceId = context.TraceIdentifier,
                message = "Internal server error."
            });
        });
    });
    app.UseHsts();
}

using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<ProjectDbContext>();
    try 
    {
        Console.WriteLine("Applying migrations...");
        await dbContext.Database.MigrateAsync();
        Console.WriteLine("Migrations applied successfully");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"Migration failed: {ex.Message}");
        throw;
    }
}

app.UseRouting();

app.UseCors(app.Environment.IsDevelopment() ? "Dev" : "Prod");

app.Use(async (context, next) =>
{
    if (AuthCookieHelper.IsStateChangingMethod(context.Request.Method) &&
        !context.Request.Headers.ContainsKey("Authorization") &&
        (context.Request.Cookies.ContainsKey(AuthCookieHelper.AccessTokenCookie) ||
         context.Request.Cookies.ContainsKey(AuthCookieHelper.RefreshTokenCookie)))
    {
        var hasCustomHeader = context.Request.Headers.ContainsKey(AuthCookieHelper.CsrfHeaderName);
        var origin = context.Request.Headers.Origin.ToString();
        var originAllowed = string.IsNullOrEmpty(origin) ||
                            app.Environment.IsDevelopment() ||
                            allowedOrigins.Any(o => string.Equals(o, origin, StringComparison.OrdinalIgnoreCase));

        if (!hasCustomHeader || !originAllowed)
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            context.Response.ContentType = "application/json";
            await context.Response.WriteAsJsonAsync(new
            {
                code = "CSRF_REJECTED",
                message = "Cross-site request blocked."
            });
            return;
        }
    }

    await next();
});

app.UseRateLimiter();

app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/health", async (ProjectDbContext db) =>
{
    try
    {
        var canConnect = await db.Database.CanConnectAsync();
        return canConnect
            ? Results.Ok(new { status = "ok" })
            : Results.Json(new { status = "unhealthy" }, statusCode: StatusCodes.Status503ServiceUnavailable);
    }
    catch
    {
        return Results.Json(new { status = "unhealthy" }, statusCode: StatusCodes.Status503ServiceUnavailable);
    }
});

app.MapControllers();

app.Run();

#endregion