using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
namespace Modelo.Valoracion
{
    public class Valoracion
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string UsuarioId { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string VideojuegoId { get; set; } = string.Empty;

        public int Puntuacion { get; set; }
        public string Comentario { get; set; } = string.Empty;
        public DateTime FechaCreacion { get; set; }
        
        // Nuevos campos para likes
        public int LikesCount { get; set; } = 0;
        
        [BsonRepresentation(BsonType.ObjectId)]
        public List<string> LikedByUserIds { get; set; } = new();
    }
}
