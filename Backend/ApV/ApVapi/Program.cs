using MongoDB.Driver;
using Modelo.GameFile;
using Modelo.Usuario;
using Modelo.Valoracion;
using Modelo.Reporte;
using Modelo.Notificacion;
using Repositorio;
using RepositorioReporte;
using RepositorioNotificacion;
using Servicio.Juegos;
using Servicio.Usuarios;
using Servicio.Valoraciones;
using Servicio.Reportes;
using Servicio.Notificaciones;
using Amazon.S3;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// CONFIGURACIÓN GLOBAL DE LÍMITES - Lee desde appsettings.json
var maxRequestBodySizeMB = builder.Configuration.GetValue<long>("FileUpload:MaxSizeMB", 500);
var maxRequestBodySize = maxRequestBodySizeMB * 1024 * 1024;

// Configuración global para IIS
builder.Services.Configure<IISServerOptions>(options =>
{
    options.MaxRequestBodySize = maxRequestBodySize;
});

// Configuración global para formularios
builder.Services.Configure<FormOptions>(options =>
{
    options.ValueLengthLimit = int.MaxValue;
    options.MultipartBodyLengthLimit = maxRequestBodySize;
    options.MultipartHeadersLengthLimit = int.MaxValue;
});

// Configuración global para Kestrel
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.RequestHeadersTimeout = TimeSpan.FromMinutes(5);
    options.Limits.KeepAliveTimeout = TimeSpan.FromMinutes(5);
    options.Limits.MaxRequestBodySize = maxRequestBodySize;
});

var allowedOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>()
    ?.Where(origin => !string.IsNullOrWhiteSpace(origin))
    .Select(origin => origin.TrimEnd('/'))
    .Distinct(StringComparer.OrdinalIgnoreCase)
    .ToArray()
    ?? Array.Empty<string>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("PermitirFrontend", policy =>
    {
        if (allowedOrigins.Length > 0)
        {
            policy.WithOrigins(allowedOrigins);
        }
        else
        {
            policy.WithOrigins("http://localhost:5173");
        }

        policy
            .AllowAnyHeader()
            .WithMethods("GET", "POST", "PUT","PATCH", "DELETE", "OPTIONS")
            .AllowCredentials()
            .WithExposedHeaders("Content-Disposition");
    });
});

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();


var mongoUri = Environment.GetEnvironmentVariable("MONGO_URI")
    ?? builder.Configuration.GetConnectionString("MongoDb");

var mongoClient = new MongoClient(mongoUri);
var mongoDatabase = mongoClient.GetDatabase("APV");

builder.Services.AddSingleton<IMongoDatabase>(mongoDatabase);

builder.Services.AddSingleton<IAmazonS3>(sp =>
{
    var cfg = sp.GetRequiredService<IConfiguration>();
    var section = cfg.GetSection("Storage:S3");
    var useSsl = bool.TryParse(section["UseSSL"], out var parsedUseSsl) && parsedUseSsl;

    var s3Config = new AmazonS3Config
    {
        ServiceURL = section["ServiceUrl"],
        ForcePathStyle = true,
        UseHttp = !useSsl,
        Timeout = TimeSpan.FromMinutes(10),
    };

    return new AmazonS3Client(
        section["AccessKey"],
        section["SecretKey"],
        s3Config
    );
});


builder.Services.AddSingleton<IRepositorioJuegos, RepositorioJuegos>();
builder.Services.AddSingleton<IRepositorioValoraciones, RepositorioValoraciones>();
builder.Services.AddScoped<IRepositorioUsuarios, RepositorioUsuarios>();
builder.Services.AddScoped<IRepositorioReportes, RepositorioReportes>();
builder.Services.AddScoped<IRepositorioNotificaciones, RepositorioNotificaciones>();

// Mapear las interfaces genéricas a las específicas
builder.Services.AddSingleton<IRepositorio<GameFile, string>>(sp => sp.GetRequiredService<IRepositorioJuegos>());
builder.Services.AddSingleton<IRepositorio<Valoracion, string>>(sp => sp.GetRequiredService<IRepositorioValoraciones>());
builder.Services.AddScoped<IRepositorio<Usuario, string>>(sp => sp.GetRequiredService<IRepositorioUsuarios>());
builder.Services.AddScoped<IRepositorio<Report, string>>(sp => sp.GetRequiredService<IRepositorioReportes>());
builder.Services.AddScoped<IRepositorio<Notification, string>>(sp => sp.GetRequiredService<IRepositorioNotificaciones>());

// Servicios (orden correcto para inyección de dependencias)
builder.Services.AddSingleton<IServicioValoraciones, ServicioValoraciones>();
builder.Services.AddSingleton<IServicioJuegos, ServicioJuegos>();
builder.Services.AddScoped<IServicioUsuarios, ServicioUsuarios>();
builder.Services.AddScoped<IServicioReportes, ServicioReportes>();
builder.Services.AddScoped<IServicioNotificaciones, ServicioNotificaciones>();

// Añadir configuración de autenticación JWT
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    var key = builder.Configuration["Jwt:Key"] ?? throw new InvalidOperationException("Jwt:Key missing");
    options.RequireHttpsMetadata = !builder.Environment.IsDevelopment();
    options.TokenValidationParameters = new TokenValidationParameters {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
        ValidateIssuer = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidateAudience = true,
        ValidAudience = builder.Configuration["Jwt:Audience"],
        ValidateLifetime = true,
        RequireExpirationTime = true,
        RequireSignedTokens = true,
        ValidAlgorithms = new[] { SecurityAlgorithms.HmacSha256 },
        ClockSkew = TimeSpan.FromMinutes(1)
    };

    // Leer token desde cookie "jwt" (si usas cookie HttpOnly)
    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            if (context.Request.Cookies.TryGetValue("jwt", out var tokenFromCookie))
                context.Token = tokenFromCookie;
            return Task.CompletedTask;
        }
    };
});

var app = builder.Build();

var forwardedHeadersOptions = new ForwardedHeadersOptions
{
    ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto
};

forwardedHeadersOptions.KnownNetworks.Clear();
forwardedHeadersOptions.KnownProxies.Clear();
app.UseForwardedHeaders(forwardedHeadersOptions);

if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
}

app.UseCors("PermitirFrontend");

// Middleware de manejo de errores global
app.UseExceptionHandler(errorApp =>
{
    errorApp.Run(async context =>
    {
        context.Response.StatusCode = StatusCodes.Status500InternalServerError;
        context.Response.ContentType = "application/json";

        var exceptionHandlerPathFeature = context.Features.Get<IExceptionHandlerPathFeature>();
        var exception = exceptionHandlerPathFeature?.Error;
        var isDevelopment = app.Environment.IsDevelopment();

        await context.Response.WriteAsJsonAsync(new
        {
            error = exception?.Message,
            stackTrace = isDevelopment ? exception?.StackTrace : null
        });
    });
});

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();
app.MapGet("/health", () => Results.Ok(new { status = "ok" }));
app.MapControllers();

app.Run();
