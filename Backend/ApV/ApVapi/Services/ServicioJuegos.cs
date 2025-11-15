using Modelo.GameFile;
using Repositorio;
using Amazon.S3;
using Amazon.S3.Transfer;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;

namespace Servicio.Juegos
{
    public interface IServicioJuegos
    {
        public Task<string> SubirJuego(
            Stream archivoStream,
            string fileName,
            string descripcion,
            string nombreJuego,
            string nombreUsuario,
            string version,
            List<Categoria> categorias,
            IFormFile? coverImage = null);

        Task AddGalleryImages(string gameId, List<IFormFile> images);
        Task AddTrailer(string gameId, IFormFile trailer);

        void Update(GameFile juego);

        GameFile Get(string id);

        void Remove(string id);
    }

    public class ServicioJuegos : IServicioJuegos
    {
        private IRepositorio<GameFile, string> repositorio;
        private IAmazonS3 _s3Client;
        private string _bucket = string.Empty;
        private string _defaultCoverKey = "defaults/cover.png";
        private IConfiguration _cfg;

        public ServicioJuegos(IRepositorio<GameFile, string> repositorio, IAmazonS3 s3Client, IConfiguration cfg)
        {
            this.repositorio = repositorio;
            _s3Client = s3Client;
            _cfg = cfg;
            _bucket = cfg["Storage:S3:BucketName"] ?? string.Empty;
            _defaultCoverKey = cfg["Storage:S3:DefaultCoverKey"] ?? _defaultCoverKey;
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

            // Crear objeto GameFile
            var gameFile = new GameFile
            {
                GameName = nombreJuego,
                StorageKey = key,
                Size = archivoStream.Length,
                UserId = nombreUsuario,
                Version = version,
                FechaCreacion = DateTime.UtcNow,
                Categorias = categorias,
                Description = descripcion
            };

            // Portada: si se envía, subirla; si no, usar portada por defecto
            if (coverImage != null)
            {
                var coverKey = $"games/{nombreJuego}/{nombreUsuario}/cover_{Guid.NewGuid()}_{coverImage.FileName}";
                using var coverStream = coverImage.OpenReadStream();
                await transferUtility.UploadAsync(coverStream, _bucket, coverKey);
                gameFile.CoverImageKey = coverKey;
            }
            else
            {
                gameFile.CoverImageKey = _defaultCoverKey;
            }

            // Guardar metadata en repositorio y devolver id
            return repositorio.Add(gameFile);
        }

        public async Task AddGalleryImages(string gameId, List<IFormFile> images)
        {
            if (images == null || images.Count == 0) return;

            var game = repositorio.GetById(gameId);
            if (game == null) throw new ArgumentException("Juego no encontrado", nameof(gameId));

            using var transferUtility = new TransferUtility(_s3Client);

            foreach (var img in images)
            {
                var key = $"games/{game.GameName}/{game.UserId}/gallery/{Guid.NewGuid()}_{img.FileName}";
                using var stream = img.OpenReadStream();
                await transferUtility.UploadAsync(stream, _bucket, key);
                game.GalleryImageKeys.Add(key);
            }

            repositorio.Update(game);
        }

        public async Task AddTrailer(string gameId, IFormFile trailer)
        {
            if (trailer == null) throw new ArgumentNullException(nameof(trailer));

            var game = repositorio.GetById(gameId);
            if (game == null) throw new ArgumentException("Juego no encontrado", nameof(gameId));

            using var transferUtility = new TransferUtility(_s3Client);

            var key = $"games/{game.GameName}/{game.UserId}/trailer_{Guid.NewGuid()}_{trailer.FileName}";
            using var stream = trailer.OpenReadStream();
            await transferUtility.UploadAsync(stream, _bucket, key);

            game.TrailerVideoKey = key;
            repositorio.Update(game);
        }

        public void Update(GameFile juego)
        {
            repositorio.Update(juego);
        }

        public GameFile Get(string id)
        {
            return repositorio.GetById(id);
        }

        public void Remove(string id)
        {
            GameFile juego = repositorio.GetById(id);
            repositorio.Delete(juego);
        }
    }
}
