using Modelo.GameFile;
using Repositorio;
using Amazon.S3;
using Amazon.S3.Transfer;
using Microsoft.VisualBasic;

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
        List<Categoria> categorias);

        void Update(GameFile juego);

        GameFile Get(string id);

        void Remove(string id);
    }

    public class ServicioJuegos : IServicioJuegos
    {
        private IRepositorio<GameFile, string> repositorio;
        private IAmazonS3 _s3Client;
        private string _bucket = string.Empty;
        public ServicioJuegos(IRepositorio<GameFile, string> repositorio, IAmazonS3 s3Client, IConfiguration cfg)
        {
            this.repositorio = repositorio;
            _s3Client = s3Client;
            _bucket = cfg["Storage:S3:BucketName"]??" ";
        }
      
        public async Task<string> SubirJuego(
        Stream archivoStream,
        string fileName,
        string descripcion,
        string nombreJuego,
        string nombreUsuario,
        string version,
        List<Categoria> categorias)
    {
        var key = $"games/{nombreJuego}/{nombreUsuario}/{Guid.NewGuid()}_{fileName}";

        using var transferUtility = new TransferUtility(_s3Client);
       

        await transferUtility.UploadAsync(archivoStream, _bucket, key);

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

        return repositorio.Add(gameFile);

        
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
