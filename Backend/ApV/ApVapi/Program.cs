using MongoDB.Driver;
using Modelo.GameFile;
using Modelo.Usuario;
using Modelo.Valoracion;
using Repositorio;
using Servicio.Juegos;
using Servicio.Usuarios;
var builder = WebApplication.CreateBuilder(args);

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

builder.Services.AddSingleton<IRepositorio<Usuario,string>,RepositorioUsuarios>();
builder.Services.AddSingleton<IRepositorio<GameFile, string>, RepositorioJuegos>();
builder.Services.AddSingleton<IRepositorio<Valoracion, string>, RepositorioValoraciones>();

builder.Services.AddSingleton<IServicioJuegos, ServicioJuegos>();
builder.Services.AddSingleton<IServicioUsuarios, ServicioUsuarios>();

var app = builder.Build();
// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
