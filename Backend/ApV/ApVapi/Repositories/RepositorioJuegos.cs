using MongoDB.Driver;
using Modelo.GameFile;

namespace Repositorio
{
    public interface IRepositorioJuegos : IRepositorio<GameFile, string>
    {
        List<GameFile> GetTopDownloaded(int cantidad);
        List<GameFile> GetByUserId(string userId);
    }

    public class RepositorioJuegos : IRepositorioJuegos
    {
        private readonly IMongoCollection<GameFile> juegos;

        public RepositorioJuegos(IMongoDatabase database)
        {
            juegos = database.GetCollection<GameFile>("juegos");
        }

        public string Add(GameFile entity)
        {
            juegos.InsertOne(entity);
            return entity.Id;
        }

        public void Update(GameFile entity)
        {
            juegos.ReplaceOne(actividad => actividad.Id == entity.Id, entity);
        }

        public void Delete(GameFile entity)
        {
            juegos.DeleteOne(actividad => actividad.Id == entity.Id);
        }

        public List<GameFile> GetAll()
        {
            return juegos.Find(_ => true).ToList();
        }

        public GameFile GetById(string id)
        {
            return juegos
                .Find(juego => juego.Id == id)
                .FirstOrDefault();
        }

        public List<string> GetIds()
        {
            var todas = juegos.Find(_ => true).ToList();
            return todas.Select(p => p.Id).ToList();
        }

        public List<GameFile> GetTopDownloaded(int cantidad)
        {
            return juegos
                .Find(_ => true)
                .SortByDescending(j => j.NumeroDescargas)
                .Limit(cantidad)
                .ToList();
        }

        public List<GameFile> GetByUserId(string userId)
        {
            return juegos
                .Find(juego => juego.UserId == userId)
                .ToList();
        }
    }
}