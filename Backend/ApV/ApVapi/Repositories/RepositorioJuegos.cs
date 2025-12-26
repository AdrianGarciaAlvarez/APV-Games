using MongoDB.Driver;
using Modelo.GameFile;

namespace Repositorio
{
    public interface IRepositorioJuegos : IRepositorio<GameFile, string>
    {
        List<GameFile> GetTopDownloaded(int cantidad);
        List<GameFile> GetByUserId(string userId);
        (List<GameFile> juegos, int total) BuscarJuegos(
            string? texto,
            List<Categoria>? categorias,
            string? usuarioId,
            double? tamañoMinBytes,
            double? tamañoMaxBytes,
            DateTime? fechaDesde,
            DateTime? fechaHasta,
            int skip,
            int limit,
            string ordenarPor,
            bool descendente);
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

        public (List<GameFile> juegos, int total) BuscarJuegos(
            string? texto,
            List<Categoria>? categorias,
            string? usuarioId,
            double? tamañoMinBytes,
            double? tamañoMaxBytes,
            DateTime? fechaDesde,
            DateTime? fechaHasta,
            int skip,
            int limit,
            string ordenarPor,
            bool descendente)
        {
            var filterBuilder = Builders<GameFile>.Filter;
            var filters = new List<FilterDefinition<GameFile>>();

            // Búsqueda de texto en nombre y descripción
            if (!string.IsNullOrWhiteSpace(texto))
            {
                var textoFilter = filterBuilder.Or(
                    filterBuilder.Regex(g => g.GameName, new MongoDB.Bson.BsonRegularExpression(texto, "i")),
                    filterBuilder.Regex(g => g.Description, new MongoDB.Bson.BsonRegularExpression(texto, "i"))
                );
                filters.Add(textoFilter);
            }

            // Filtro por categorías
            if (categorias != null && categorias.Any())
            {
                filters.Add(filterBuilder.AnyIn(g => g.Categorias, categorias));
            }

            // Filtro por usuario
            if (!string.IsNullOrWhiteSpace(usuarioId))
            {
                filters.Add(filterBuilder.Eq(g => g.UserId, usuarioId));
            }

            // Filtro por tamaño
            if (tamañoMinBytes.HasValue)
            {
                filters.Add(filterBuilder.Gte(g => g.Size, tamañoMinBytes.Value));
            }
            if (tamañoMaxBytes.HasValue)
            {
                filters.Add(filterBuilder.Lte(g => g.Size, tamañoMaxBytes.Value));
            }

            // Filtro por fecha
            if (fechaDesde.HasValue)
            {
                filters.Add(filterBuilder.Gte(g => g.FechaCreacion, fechaDesde.Value));
            }
            if (fechaHasta.HasValue)
            {
                filters.Add(filterBuilder.Lte(g => g.FechaCreacion, fechaHasta.Value));
            }

            // Combinar todos los filtros
            var finalFilter = filters.Any() 
                ? filterBuilder.And(filters) 
                : filterBuilder.Empty;

            // Ordenamiento
            var sortDefinition = ordenarPor.ToLower() switch
            {
                "nombre" => descendente 
                    ? Builders<GameFile>.Sort.Descending(g => g.GameName)
                    : Builders<GameFile>.Sort.Ascending(g => g.GameName),
                "numerodescargas" => descendente
                    ? Builders<GameFile>.Sort.Descending(g => g.NumeroDescargas)
                    : Builders<GameFile>.Sort.Ascending(g => g.NumeroDescargas),
                "tamaño" => descendente
                    ? Builders<GameFile>.Sort.Descending(g => g.Size)
                    : Builders<GameFile>.Sort.Ascending(g => g.Size),
                _ => descendente // fechacreacion por defecto
                    ? Builders<GameFile>.Sort.Descending(g => g.FechaCreacion)
                    : Builders<GameFile>.Sort.Ascending(g => g.FechaCreacion)
            };

            // Obtener total de resultados
            var total = (int)juegos.CountDocuments(finalFilter);

            // Obtener resultados paginados
            var resultados = juegos
                .Find(finalFilter)
                .Sort(sortDefinition)
                .Skip(skip)
                .Limit(limit)
                .ToList();

            return (resultados, total);
        }
    }
}