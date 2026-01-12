using MongoDB.Driver;
using Modelo.Notificacion;
using Repositorio;

namespace RepositorioNotificacion
{
    public interface IRepositorioNotificaciones : IRepositorio<Notification, string>
    {
        Notification? GetByGameId(string gameId);
        List<Notification> GetByAdminId(string adminId);
        List<Notification> GetByStatus(NotificationStatus status);
        List<Notification> GetPendingNotifications();
        List<Notification> GetByAdminIdAndStatus(string adminId, NotificationStatus status);
    }

    public class RepositorioNotificaciones : IRepositorioNotificaciones
    {
        private readonly IMongoDatabase _database;
        private readonly IMongoCollection<Notification> _collection;

        public RepositorioNotificaciones(IMongoDatabase database)
        {
            _database = database;
            _collection = database.GetCollection<Notification>("Notifications");
            
            // Crear índices para optimizar búsquedas
            var gameIdIndex = Builders<Notification>.IndexKeys.Ascending(n => n.GameId);
            _collection.Indexes.CreateOne(new CreateIndexModel<Notification>(gameIdIndex));

            var adminIdIndex = Builders<Notification>.IndexKeys.Ascending(n => n.AdminId);
            _collection.Indexes.CreateOne(new CreateIndexModel<Notification>(adminIdIndex));

            var statusIndex = Builders<Notification>.IndexKeys.Ascending(n => n.Status);
            _collection.Indexes.CreateOne(new CreateIndexModel<Notification>(statusIndex));
        }

        public string Add(Notification entity)
        {
            entity.CreatedAt = DateTime.UtcNow;
            entity.UpdatedAt = DateTime.UtcNow;
            _collection.InsertOne(entity);
            return entity.Id;
        }

        public void Update(Notification entity)
        {
            entity.UpdatedAt = DateTime.UtcNow;
            _collection.ReplaceOne(n => n.Id == entity.Id, entity);
        }

        public void Delete(Notification entity)
        {
            _collection.DeleteOne(n => n.Id == entity.Id);
        }

        public Notification GetById(string id)
        {
            var result = _collection.Find(n => n.Id == id).FirstOrDefault();
            return result ?? throw new KeyNotFoundException($"Notification with ID {id} not found");
        }

        public List<Notification> GetAll()
        {
            return _collection.Find(_ => true).ToList();
        }

        public List<string> GetIds()
        {
            return _collection.Find(_ => true)
                .Project(n => n.Id)
                .ToList();
        }

        public Notification? GetByGameId(string gameId)
        {
            return _collection.Find(n => n.GameId == gameId)
                .FirstOrDefault();
        }

        public List<Notification> GetByAdminId(string adminId)
        {
            return _collection.Find(n => n.AdminId == adminId)
                .SortByDescending(n => n.CreatedAt)
                .ToList();
        }

        public List<Notification> GetByStatus(NotificationStatus status)
        {
            return _collection.Find(n => n.Status == status)
                .SortByDescending(n => n.CreatedAt)
                .ToList();
        }

        public List<Notification> GetPendingNotifications()
        {
            return _collection.Find(n => n.Status == NotificationStatus.Nueva)
                .SortByDescending(n => n.CreatedAt)
                .ToList();
        }

        public List<Notification> GetByAdminIdAndStatus(string adminId, NotificationStatus status)
        {
            return _collection.Find(n => n.AdminId == adminId && n.Status == status)
                .SortByDescending(n => n.CreatedAt)
                .ToList();
        }
    }
}
