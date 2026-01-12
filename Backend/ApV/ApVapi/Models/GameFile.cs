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

    public string ContentType { get; set; } = string.Empty; // Tipo MIME del archivo principal

    public string UserId { get; set; } = string.Empty;

    public string Version { get; set; } = string.Empty;

    public DateTime FechaCreacion { get; set; }

    [BsonRepresentation(BsonType.String)]
    public List<Categoria> Categorias { get; set; } = new();

    
    public string CoverImageKey { get; set; } = string.Empty;

    
    public List<string> GalleryImageKeys { get; set; } = new();

    
    public string TrailerVideoKey { get; set; } = string.Empty;

    public int NumeroDescargas { get; set; } = 0;
}

    public enum Categoria
{
    Terror,
    Accion,
    Aventura,
    Rol,
    Simulacion,
    Estrategia,
    Deportes,
    Indie,
    Puzzle,
    Educativo,
    Disparos,
    Multijugador,
    MundoAbierto,
    Supervivencia
}

public static class CategoriaExtensions
{
    public static Categoria Parse(string valor)
    {
        if (string.IsNullOrWhiteSpace(valor))
            throw new ArgumentException("La categoría no puede estar vacía");
        
        if (Enum.TryParse<Categoria>(valor, ignoreCase: true, out var resultado))
            return resultado;
        
        throw new ArgumentException($"Categoría inválida: {valor}. Las categorías válidas son: {string.Join(", ", Enum.GetNames(typeof(Categoria)))}");
    }
    
    public static List<Categoria> ParseList(List<string> valores)
    {
        if (valores == null || valores.Count == 0)
            return new List<Categoria>();
        
        var resultado = new List<Categoria>();
        foreach (var valor in valores)
        {
            resultado.Add(Parse(valor));
        }
        return resultado;
    }
}
}

