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
    public string StorageKey { get; set; } = string.Empty; // Llave almacenamiento del fichero principal

    public double Size { get; set; } //En Bytes

    public string UserId { get; set; } = string.Empty;

    public string Version { get; set; } = string.Empty;

    public DateTime FechaCreacion { get; set; }

    [BsonRepresentation(BsonType.String)]
    public List<Categoria> Categorias { get; set; } = new();

    // Nueva: portada (opcional)
    public string CoverImageKey { get; set; } = string.Empty;

    // Nueva: galería de imágenes
    public List<string> GalleryImageKeys { get; set; } = new();

    // Nueva: trailer / video opcional
    public string TrailerVideoKey { get; set; } = string.Empty;
}

    public enum Categoria
{
    Terror,
    Accion,
    Aventura
}
}

