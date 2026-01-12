using Modelo.GameFile;
using Repositorio;
using Amazon.S3;
using Amazon.S3.Transfer;
using System.Net;
using Dto.Juegos;
using Servicio.Valoraciones;
namespace Servicio.Juegos
{
    public interface IServicioJuegos
    {
        Task<string> SubirJuego(
            Stream archivoStream,
            string fileName,
            string descripcion,
            string nombreJuego,
            string nombreUsuario,
            string version,
            List<Categoria> categorias,
            IFormFile? coverImage = null);

        Task AddGalleryImages(string gameId, List<IFormFile> images, string currentUserId);
        Task AddTrailer(string gameId, IFormFile trailer, string currentUserId);
        Task<(Stream stream, string fileName, string contentType)> DescargarJuego(string gameId);

        Task UpdateGameInfo(string gameId, string? gameName, string? description, string currentUserId);
        Task UpdateGameFile(string gameId, IFormFile archivo, string version, string currentUserId);
        Task UpdateCoverImage(string gameId, IFormFile portada, string currentUserId);

        GameFile Get(string id);
        void Remove(string id);
        List<GameFile> GetTopMasDescargados();
        List<GameFile> GetTopMasValorados();
        List<GameFile> MisJuegos(string userId);
        Task<byte[]> GetCoverImage(string coverImageKey);
        Task<List<byte[]>> GetGalleryImages(List<string> galleryImageKeys);
        Task<byte[]> GetTrailerVideo(string trailerVideoKey);
        (List<GameFile> juegos, int total) BuscarJuegos(BusquedaJuegosDto filtros);
    }

    public class ServicioJuegos : IServicioJuegos
    {
        private IRepositorioJuegos _repositorio;
        private IAmazonS3 _s3Client;
        private string _bucket = string.Empty;
        private IConfiguration _cfg;
        private IServicioValoraciones _servicioValoraciones;
        private const int TOP_GAMES_COUNT = 5;

        public ServicioJuegos(
            IRepositorioJuegos repositorio, 
            IAmazonS3 s3Client, 
            IConfiguration cfg,
            IServicioValoraciones servicioValoraciones)
        {
            _repositorio = repositorio;
            _s3Client = s3Client;
            _cfg = cfg;
            _servicioValoraciones = servicioValoraciones;
            _bucket = cfg["Storage:S3:BucketName"] ?? string.Empty;
        }
      
        public async Task<string> SubirJuego(
            Stream archivoStream,
            string fileName,
            string descripcion,
            string nombreJuego,
            string nombreUsuario,
            string version,
            List<Categoria> categorias,
            IFormFile? coverImage = null)
        {
            var key = $"games/{nombreJuego}/{nombreUsuario}/{Guid.NewGuid()}_{fileName}";

            using var transferUtility = new TransferUtility(_s3Client);

            // Subir archivo principal
            await transferUtility.UploadAsync(archivoStream, _bucket, key);

            // Detectar ContentType basado en la extensión
            var extension = Path.GetExtension(fileName).ToLowerInvariant();
            var contentType = extension switch
            {
                ".zip" => "application/zip",
                ".rar" => "application/x-rar-compressed",
                ".7z" => "application/x-7z-compressed",
                ".exe" => "application/x-msdownload",
                ".apk" => "application/vnd.android.package-archive",
                _ => "application/octet-stream"
            };

            // Crear objeto GameFile
            var gameFile = new GameFile
            {
                GameName = nombreJuego,
                StorageKey = key,
                Size = archivoStream.Length,
                ContentType = contentType,
                UserId = nombreUsuario,
                Version = version,
                FechaCreacion = DateTime.UtcNow,
                Categorias = categorias,
                Description = descripcion,
                NumeroDescargas = 0,
                CoverImageKey = string.Empty // Inicializar vacío en lugar de portada por defecto
            };

            // Portada: solo si se envía
            if (coverImage != null)
            {
                var coverKey = $"games/{nombreJuego}/{nombreUsuario}/cover_{Guid.NewGuid()}_{coverImage.FileName}";
                using var coverStream = coverImage.OpenReadStream();
                await transferUtility.UploadAsync(coverStream, _bucket, coverKey);
                gameFile.CoverImageKey = coverKey;
            }

            return _repositorio.Add(gameFile);
        }

        public async Task AddGalleryImages(string gameId, List<IFormFile> images, string currentUserId)
        {
            if (images == null || images.Count == 0) return;

            var game = _repositorio.GetById(gameId);
            if (game == null) throw new ArgumentException("Juego no encontrado", nameof(gameId));
            if (!string.Equals(game.UserId, currentUserId, StringComparison.Ordinal))
                throw new UnauthorizedAccessException("No eres el propietario del juego");

            using var transferUtility = new TransferUtility(_s3Client);

            foreach (var img in images)
            {
                var key = $"games/{game.GameName}/{game.UserId}/gallery/{Guid.NewGuid()}_{img.FileName}";
                using var stream = img.OpenReadStream();
                await transferUtility.UploadAsync(stream, _bucket, key);
                game.GalleryImageKeys.Add(key);
            }

            _repositorio.Update(game);
        }

        public async Task AddTrailer(string gameId, IFormFile trailer, string currentUserId)
        {
            if (trailer == null) throw new ArgumentNullException(nameof(trailer));

            var game = _repositorio.GetById(gameId);
            if (game == null) throw new ArgumentException("Juego no encontrado", nameof(gameId));
            if (!string.Equals(game.UserId, currentUserId, StringComparison.Ordinal))
                throw new UnauthorizedAccessException("No eres el propietario del juego");

            using var transferUtility = new TransferUtility(_s3Client);

            var key = $"games/{game.GameName}/{game.UserId}/trailer_{Guid.NewGuid()}_{trailer.FileName}";
            using var stream = trailer.OpenReadStream();
            await transferUtility.UploadAsync(stream, _bucket, key);

            game.TrailerVideoKey = key;
            _repositorio.Update(game);
        }

        public async Task<(Stream stream, string fileName, string contentType)> DescargarJuego(string gameId)
        {
            var game = _repositorio.GetById(gameId);
            if (game == null) throw new ArgumentException("Juego no encontrado", nameof(gameId));

            var response = await _s3Client.GetObjectAsync(_bucket, game.StorageKey);
            
            var extension = Path.GetExtension(game.StorageKey);
            var fileName = $"{game.GameName}_v{game.Version}{extension}";
            var contentType = game.ContentType;

            
            game.NumeroDescargas++;
            _repositorio.Update(game);

            return (response.ResponseStream, fileName, contentType);
        }

        public  Task UpdateGameInfo(string gameId, string? gameName, string? description, string currentUserId)
        {
            var game = _repositorio.GetById(gameId);
            if (game == null) throw new ArgumentException("Juego no encontrado", nameof(gameId));
            if (!string.Equals(game.UserId, currentUserId, StringComparison.Ordinal))
                throw new UnauthorizedAccessException("No eres el propietario del juego");

            if (!string.IsNullOrWhiteSpace(gameName))
                game.GameName = gameName;

            if (!string.IsNullOrWhiteSpace(description))
                game.Description = description;

            _repositorio.Update(game);
            
            return Task.CompletedTask;
        }

        public async Task UpdateGameFile(string gameId, IFormFile archivo, string version, string currentUserId)
        {
            var game = _repositorio.GetById(gameId);
            if (game == null) throw new ArgumentException("Juego no encontrado", nameof(gameId));
            if (!string.Equals(game.UserId, currentUserId, StringComparison.Ordinal))
                throw new UnauthorizedAccessException("No eres el propietario del juego");

            if (archivo == null) throw new ArgumentNullException(nameof(archivo));
            if (string.IsNullOrWhiteSpace(version)) throw new ArgumentException("Versión requerida", nameof(version));

            using var transferUtility = new TransferUtility(_s3Client);

            await _s3Client.DeleteObjectAsync(_bucket, game.StorageKey);

            var newKey = $"games/{game.GameName}/{game.UserId}/{Guid.NewGuid()}_{archivo.FileName}";
            using var stream = archivo.OpenReadStream();
            await transferUtility.UploadAsync(stream, _bucket, newKey);

            var extension = Path.GetExtension(archivo.FileName).ToLowerInvariant();
            var contentType = extension switch
            {
                ".zip" => "application/zip",
                ".rar" => "application/x-rar-compressed",
                ".7z" => "application/x-7z-compressed",
                ".exe" => "application/x-msdownload",
                _ => "application/octet-stream"
            };

            game.StorageKey = newKey;
            game.Size = archivo.Length;
            game.ContentType = contentType;
            game.Version = version;

            _repositorio.Update(game);
        }

        public async Task UpdateCoverImage(string gameId, IFormFile portada, string currentUserId)
        {
            var game = _repositorio.GetById(gameId);
            if (game == null) throw new KeyNotFoundException("Juego no encontrado");
            if (!string.Equals(game.UserId, currentUserId, StringComparison.Ordinal))
                throw new UnauthorizedAccessException("No puedes actualizar este juego");

            if (portada == null) throw new ArgumentNullException(nameof(portada));

            // Eliminar portada anterior si existe
            if (!string.IsNullOrWhiteSpace(game.CoverImageKey))
            {
                try
                {
                    await _s3Client.DeleteObjectAsync(_bucket, game.CoverImageKey);
                }
                catch (Exception ex)
                {
                    // Log pero continuar
                    Console.WriteLine($"Error al eliminar portada anterior: {ex.Message}");
                }
            }

            var extension = Path.GetExtension(portada.FileName);
            var newKey = $"covers/{game.GameName}/{game.UserId}/{Guid.NewGuid()}{extension}";

            using var transferUtility = new TransferUtility(_s3Client);
            using var stream = portada.OpenReadStream();
            var request = new TransferUtilityUploadRequest
            {
                InputStream = stream,
                BucketName = _bucket,
                Key = newKey,
                ContentType = portada.ContentType
            };
            await transferUtility.UploadAsync(request);

            game.CoverImageKey = newKey;
            _repositorio.Update(game);
        }

        public GameFile Get(string id)
        {
            return _repositorio.GetById(id);
        }

        public void Remove(string id)
        {
            GameFile juego = _repositorio.GetById(id);
            _repositorio.Delete(juego);
        }

        public List<GameFile> GetTopMasDescargados()
        {
            return _repositorio.GetTopDownloaded(TOP_GAMES_COUNT);
        }

        public List<GameFile> MisJuegos(string userId)
        {
            return _repositorio.GetByUserId(userId);
        }

        public List<GameFile> GetTopMasValorados()
        {
            var todosLosJuegos = _repositorio.GetAll();
            return todosLosJuegos
                .OrderByDescending(j => _servicioValoraciones.GetPuntuacionMedia(j.Id))
                .Take(TOP_GAMES_COUNT)
                .ToList();
        }

#pragma warning disable CS8613 // Nullability of reference types in return type doesn't match implicitly implemented member.
        public async Task<byte[]?> GetCoverImage(string coverImageKey)
#pragma warning restore CS8613 // Nullability of reference types in return type doesn't match implicitly implemented member.
        {
            try
            {
                if (string.IsNullOrEmpty(coverImageKey))
                    return null;

                var response = await _s3Client.GetObjectAsync(_bucket, coverImageKey);
                using var memoryStream = new MemoryStream();
                await response.ResponseStream.CopyToAsync(memoryStream);
                return memoryStream.ToArray();
            }
            catch (Amazon.S3.AmazonS3Exception ex) when (ex.StatusCode == HttpStatusCode.NotFound)
            {
                // La clave no existe en S3
                return null;
            }
            catch (Exception)
            {
                // Cualquier otro error, no romper la respuesta
                return null;
            }
        }

        public async Task<List<byte[]>> GetGalleryImages(List<string> galleryImageKeys)
        {
            var images = new List<byte[]>();
            
            if (galleryImageKeys == null || !galleryImageKeys.Any())
                return images;

            foreach (var key in galleryImageKeys)
            {
                try
                {
                    var response = await _s3Client.GetObjectAsync(_bucket, key);
                    using var memoryStream = new MemoryStream();
                    await response.ResponseStream.CopyToAsync(memoryStream);
                    images.Add(memoryStream.ToArray());
                }
                catch (Exception ex)
                {
                    // Log error pero continúa con las demás imágenes
                    Console.WriteLine($"Error al obtener imagen de galería {key}: {ex.Message}");
                }
            }

            return images;
        }

        public async Task<byte[]> GetTrailerVideo(string trailerVideoKey)
        {
            try
            {
                if (string.IsNullOrEmpty(trailerVideoKey))
                    return Array.Empty<byte>();

                var response = await _s3Client.GetObjectAsync(_bucket, trailerVideoKey);
                using var memoryStream = new MemoryStream();
                await response.ResponseStream.CopyToAsync(memoryStream);
                return memoryStream.ToArray();
            }
            catch (Exception ex)
            {
                throw new Exception("Error al obtener el video trailer", ex);
            }
        }

        public (List<GameFile> juegos, int total) BuscarJuegos(BusquedaJuegosDto filtros)
        {
            // Validar paginación
            if (filtros.Pagina < 1) filtros.Pagina = 1;
            if (filtros.TamañoPagina < 1 || filtros.TamañoPagina > 100) 
                filtros.TamañoPagina = 20;

            // Convertir tamaños de MB a bytes
            double? tamañoMinBytes = filtros.TamañoMinMB.HasValue 
                ? filtros.TamañoMinMB.Value * 1024 * 1024 
                : null;
            double? tamañoMaxBytes = filtros.TamañoMaxMB.HasValue 
                ? filtros.TamañoMaxMB.Value * 1024 * 1024 
                : null;

            // Convertir categorías de strings a enums
            List<Categoria>? categoriasEnum = null;
            if (filtros.Categorias != null && filtros.Categorias.Any())
            {
                try
                {
                    categoriasEnum = CategoriaExtensions.ParseList(filtros.Categorias);
                }
                catch (ArgumentException ex)
                {
                    throw new ArgumentException($"Error en categorías: {ex.Message}");
                }
            }

            // Si hay filtro de valoración, obtener más resultados para filtrar después
            int skip = (filtros.Pagina - 1) * filtros.TamañoPagina;
            int limit = filtros.TamañoPagina;
            
            // Si hay filtro de valoración, obtener más registros de los necesarios
            if (filtros.ValoracionMinima.HasValue)
            {
                skip = 0;
                limit = int.MaxValue; // Obtener todos para filtrar
            }

            // Determinar campo de ordenamiento
            string ordenarPor = filtros.OrdenarPor?.ToString() ?? "FechaCreacion";

            var (juegos, totalSinFiltroValoracion) = _repositorio.BuscarJuegos(
                filtros.Texto,
                categoriasEnum,
                filtros.UsuarioId,
                tamañoMinBytes,
                tamañoMaxBytes,
                filtros.FechaDesde,
                filtros.FechaHasta,
                skip,
                limit,
                ordenarPor,
                filtros.OrdenDescendente
            );

            // Filtrar por valoración mínima si se especificó
            if (filtros.ValoracionMinima.HasValue)
            {
                var juegosFiltrados = juegos.Where(j => 
                    _servicioValoraciones.GetPuntuacionMedia(j.Id) >= filtros.ValoracionMinima.Value
                ).ToList();

                var total = juegosFiltrados.Count;
                var paginados = juegosFiltrados
                    .Skip((filtros.Pagina - 1) * filtros.TamañoPagina)
                    .Take(filtros.TamañoPagina)
                    .ToList();

                return (paginados, total);
            }

            return (juegos, totalSinFiltroValoracion);
        }
    }
}
