using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using Modelo.Reporte;

namespace Modelo.Notificacion
{
    public enum NotificationStatus
    {
        Nueva,
        Leida,
        Resuelta
    }
    
    public static class NotificationStatusExtensions
    {
        public static NotificationStatus Parse(string valor)
        {
            if (string.IsNullOrWhiteSpace(valor))
                throw new ArgumentException("El estado de la notificación no puede estar vacío");
            
            if (Enum.TryParse<NotificationStatus>(valor, ignoreCase: true, out var resultado))
                return resultado;
            
            throw new ArgumentException($"Estado de la notificación inválido: {valor}. Los estados válidos son: {string.Join(", ", Enum.GetNames(typeof(NotificationStatus)))}");
        }
    }

    public class Notification
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string GameId { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string AdminId { get; set; } = string.Empty;

        public int ReportCount { get; set; } = 0;

        [BsonRepresentation(BsonType.String)]
        public NotificationStatus Status { get; set; } = NotificationStatus.Nueva;

        // Información del juego
        public string GameName { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string GameOwnerId { get; set; } = string.Empty;

        // IDs de los reportes relacionados
        [BsonRepresentation(BsonType.ObjectId)]
        public List<string> ReportIds { get; set; } = new();

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? ResolvedAt { get; set; }

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
