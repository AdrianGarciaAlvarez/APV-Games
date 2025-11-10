using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Modelo.GameFile
{
    public class GameFile
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    public string GameName { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string StorageKey { get; set; } = string.Empty; //LLave Almacenamiento de MinIo

    public double Size { get; set; } //En Bytes

    public string UserId { get; set; } = string.Empty;

    public string Version { get; set; } = string.Empty;

    public DateTime FechaCreacion { get; set; }

    [BsonRepresentation(BsonType.String)]
    public List<Categoria> Categorias { get; set; } = new();
}

    public enum Categoria
{
    Terror,
    Accion,
    Aventura
}
}

