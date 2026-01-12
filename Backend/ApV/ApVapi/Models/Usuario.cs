using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Modelo.Usuario
{
    public enum UserRole
    {
        User,
        Admin
    }

    public class Usuario
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = string.Empty;

        public string Nombre { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty; // Almacena el hash de la contraseña

        // Historial de las últimas 10 descargas (IDs de juegos)
        [BsonRepresentation(BsonType.ObjectId)]
        public List<string> HistorialDescargas { get; set; } = new();

        // Rol del usuario
        [BsonRepresentation(BsonType.String)]
        public UserRole Role { get; set; } = UserRole.User;
    }
}



