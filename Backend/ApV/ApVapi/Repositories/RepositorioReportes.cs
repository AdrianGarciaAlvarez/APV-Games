using MongoDB.Driver;
using Modelo.Reporte;
using Repositorio;

namespace RepositorioReporte
{
    public interface IRepositorioReportes : IRepositorio<Report, string>
    {
        Report? GetByGameAndUser(string gameId, string userId);
        List<Report> GetByGameId(string gameId);
        List<Report> GetByUserId(string userId);
        List<Report> GetByStatus(ReportStatus status);
        int GetReportCountByGameId(string gameId);
        List<Report> GetByGameIdAndStatus(string gameId, ReportStatus status);
    }

    public class RepositorioReportes : IRepositorioReportes
    {
        private readonly IMongoDatabase _database;
        private readonly IMongoCollection<Report> _collection;

        public RepositorioReportes(IMongoDatabase database)
        {
            _database = database;
            _collection = database.GetCollection<Report>("Reports");
            
            // Crear índices para optimizar búsquedas
            var indexKeys = Builders<Report>.IndexKeys
                .Ascending(r => r.GameId)
                .Ascending(r => r.UserId);
            _collection.Indexes.CreateOne(new CreateIndexModel<Report>(indexKeys));

            var gameIdIndex = Builders<Report>.IndexKeys.Ascending(r => r.GameId);
            _collection.Indexes.CreateOne(new CreateIndexModel<Report>(gameIdIndex));

            var userIdIndex = Builders<Report>.IndexKeys.Ascending(r => r.UserId);
            _collection.Indexes.CreateOne(new CreateIndexModel<Report>(userIdIndex));
        }

        public string Add(Report entity)
        {
            entity.CreatedAt = DateTime.UtcNow;
            entity.UpdatedAt = DateTime.UtcNow;
            _collection.InsertOne(entity);
            return entity.Id;
        }

        public void Update(Report entity)
        {
            entity.UpdatedAt = DateTime.UtcNow;
            _collection.ReplaceOne(r => r.Id == entity.Id, entity);
        }

        public void Delete(Report entity)
        {
            _collection.DeleteOne(r => r.Id == entity.Id);
        }

        public Report GetById(string id)
        {
            var result = _collection.Find(r => r.Id == id).FirstOrDefault();
            return result ?? throw new KeyNotFoundException($"Report with ID {id} not found");
        }

        public List<Report> GetAll()
        {
            return _collection.Find(_ => true).ToList();
        }

        public List<string> GetIds()
        {
            return _collection.Find(_ => true)
                .Project(r => r.Id)
                .ToList();
        }

        public Report? GetByGameAndUser(string gameId, string userId)
        {
            return _collection.Find(r => r.GameId == gameId && r.UserId == userId).FirstOrDefault();
        }

        public List<Report> GetByGameId(string gameId)
        {
            return _collection.Find(r => r.GameId == gameId)
                .SortByDescending(r => r.CreatedAt)
                .ToList();
        }

        public List<Report> GetByUserId(string userId)
        {
            return _collection.Find(r => r.UserId == userId)
                .SortByDescending(r => r.CreatedAt)
                .ToList();
        }

        public List<Report> GetByStatus(ReportStatus status)
        {
            return _collection.Find(r => r.Status == status)
                .SortByDescending(r => r.CreatedAt)
                .ToList();
        }

        public int GetReportCountByGameId(string gameId)
        {
            return (int)_collection.CountDocuments(r => r.GameId == gameId);
        }

        public List<Report> GetByGameIdAndStatus(string gameId, ReportStatus status)
        {
            return _collection.Find(r => r.GameId == gameId && r.Status == status)
                .SortByDescending(r => r.CreatedAt)
                .ToList();
        }
    }
}
