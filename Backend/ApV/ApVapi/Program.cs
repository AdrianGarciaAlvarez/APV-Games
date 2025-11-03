using MongoDB.Driver;
using Repositorio;
var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();
var mongoUri = Environment.GetEnvironmentVariable("MONGO_URI")
    ?? builder.Configuration.GetConnectionString("MongoDb");

var mongoClient = new MongoClient(mongoUri);
var mongoDatabase = mongoClient.GetDatabase("arso2025");


builder.Services.AddSingleton<IMongoDatabase>(mongoDatabase);

builder.Services.AddSingleton<IRepositorio<Usuario,string>,RepositorioUsuarios>();
builder.Services.AddSingleton<IRepositorio<GameFile, string>, RepositorioJuegos>();
builder.Services.AddSingleton<IRepositorio<Valoracion, string>, RepositorioValoraciones>();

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
