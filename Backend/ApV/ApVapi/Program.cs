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


builder.Services.AddSingleton<IRepositorio<Usuario,string>,RepositorioUsuarios>();
builder.Services.AddSingleton<IRepositorio<GameFile, string>, RepositorioJuegos>();
builder.Services.AddSingleton<IRepositorio<Valoracion, string>, RepositorioValoraciones>();

builder.Services.AddSingleton<IServicioJuegos, ServicioJuegos>();
builder.Services.AddSingleton<IServicioUsuarios, ServicioUsuarios>();

var app = builder.Build();

// Asegurar que CORS se aplique antes de otras middleware críticas (preflight)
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
