using MongoDB.Driver;
using Modelo.GameFile;
using Modelo.Usuario;
using Modelo.Valoracion;
using Repositorio;
using Servicio.Juegos;
using Servicio.Usuarios;
using Amazon.S3;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using System.Threading.Tasks;

var builder = WebApplication.CreateBuilder(args);

// Aumentar límite de tamaño de archivo
builder.Services.Configure<IISServerOptions>(options =>
{
    options.MaxRequestBodySize = 500 * 1024 * 1024; // 500 MB
});

builder.Services.Configure<FormOptions>(options =>
{
    options.ValueLengthLimit = int.MaxValue;
    options.MultipartBodyLengthLimit = 500 * 1024 * 1024; // 500 MB
});

// AGREGAR ESTO: Aumentar timeouts
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.RequestHeadersTimeout = TimeSpan.FromMinutes(5);
    options.Limits.KeepAliveTimeout = TimeSpan.FromMinutes(5);
    options.Limits.MaxRequestBodySize = 500L * 1024 * 1024; // 500 MB
});

builder.Services.AddCors(options =>
{
    options.AddPolicy("PermitirFrontend", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173") // tu frontend
            .AllowAnyHeader()
            .WithMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
            .AllowCredentials()
            .WithExposedHeaders("Content-Disposition"); // Si descarga archivos
            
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

// --- Configurar el cliente MinIO / S3 ---
builder.Services.AddSingleton<IAmazonS3>(sp =>
{
    var cfg = sp.GetRequiredService<IConfiguration>();
    var section = cfg.GetSection("Storage:S3");

    var s3Config = new AmazonS3Config
    {
        ServiceURL = section["ServiceUrl"],
        ForcePathStyle = true,
        UseHttp = !bool.Parse(section["UseSSL"] ?? "false"),
        Timeout = TimeSpan.FromMinutes(10),  // AGREGAR ESTO
       // ReadWriteTimeout = TimeSpan.FromMinutes(10)  // Y ESTO
    };

    return new AmazonS3Client(
        section["AccessKey"],
        section["SecretKey"],
        s3Config
    );
});


builder.Services.AddSingleton<IRepositorio<GameFile, string>, RepositorioJuegos>();
builder.Services.AddSingleton<IRepositorio<Valoracion, string>, RepositorioValoraciones>();

builder.Services.AddSingleton<IServicioJuegos, ServicioJuegos>();
builder.Services.AddScoped<IRepositorioUsuarios, RepositorioUsuarios>();

// Si todavía necesitas la interfaz genérica en otros sitios, mapea a la misma instancia:
builder.Services.AddSingleton<IRepositorio<Usuario, string>>(sp => sp.GetRequiredService<IRepositorioUsuarios>());

// Registra el servicio de usuarios
builder.Services.AddScoped<IServicioUsuarios, ServicioUsuarios>();

// Añadir configuración de autenticación JWT
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    var key = builder.Configuration["Jwt:Key"] ?? throw new InvalidOperationException("Jwt:Key missing");
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
        ValidateIssuer = !string.IsNullOrWhiteSpace(builder.Configuration["Jwt:Issuer"]),
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidateAudience = !string.IsNullOrWhiteSpace(builder.Configuration["Jwt:Audience"]),
        ValidAudience = builder.Configuration["Jwt:Audience"],
        ValidateLifetime = true,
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

app.UseCors("PermitirFrontend");

// Añadir estos middlewares antes de MapControllers()
app.UseAuthentication();
app.UseAuthorization();

// Middleware de manejo de errores global
app.UseExceptionHandler(errorApp =>
{
    errorApp.Run(async context =>
    {
        context.Response.StatusCode = StatusCodes.Status500InternalServerError;
        context.Response.ContentType = "application/json";

        var exceptionHandlerPathFeature = context.Features.Get<IExceptionHandlerPathFeature>();
        var exception = exceptionHandlerPathFeature?.Error;

        await context.Response.WriteAsJsonAsync(new
        {
            error = exception?.Message,
            stackTrace = exception?.StackTrace
        });
    });
});

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

//app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();
