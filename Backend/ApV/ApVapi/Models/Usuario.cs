using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Modelo.Usuario
{
    public class Usuario
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; }

        public string nombre { get; set; }
        public string correo { get; set; }
    }


}