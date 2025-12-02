using MongoDB.Driver;
using Modelo.Valoracion;

namespace Repositorio
{
    public interface IRepositorioValoraciones : IRepositorio<Valoracion, string>
    {
        List<Valoracion> GetByVideojuegoId(string videojuegoId);
        List<Valoracion> GetByUsuarioId(string usuarioId);
        double GetPuntuacionMediaByVideojuegoId(string videojuegoId);
    }

    public class RepositorioValoraciones : IRepositorioValoraciones
    {
        private readonly IMongoCollection<Valoracion> valoraciones;

        public RepositorioValoraciones(IMongoDatabase database)
        {
            valoraciones = database.GetCollection<Valoracion>("valoraciones");
        }

        public string Add(Valoracion entity)
        {
            valoraciones.InsertOne(entity);
            return entity.Id;
        }

        public void Update(Valoracion entity)
        {
            valoraciones.ReplaceOne(actividad => actividad.Id == entity.Id, entity);
        }

        public void Delete(Valoracion entity)
        {
            valoraciones.DeleteOne(actividad => actividad.Id == entity.Id);
        }

        public List<Valoracion> GetAll()
        {
            return valoraciones.Find(_ => true).ToList();
        }

        public Valoracion GetById(string id)
        {
            return valoraciones
                .Find(valoracion => valoracion.Id == id)
                .FirstOrDefault();
        }

        public List<string> GetIds()
        {
            var todas = valoraciones.Find(_ => true).ToList();
            return todas.Select(p => p.Id).ToList();
        }

        public List<Valoracion> GetByVideojuegoId(string videojuegoId)
        {
            return valoraciones
                .Find(v => v.VideojuegoId == videojuegoId)
                .ToList();
        }

        public List<Valoracion> GetByUsuarioId(string usuarioId)
        {
            return valoraciones
                .Find(v => v.UsuarioId == usuarioId)
                .ToList();
        }

        public double GetPuntuacionMediaByVideojuegoId(string videojuegoId)
        {
            var valoracionesJuego = valoraciones
                .Find(v => v.VideojuegoId == videojuegoId)
                .ToList();

            if (valoracionesJuego.Count == 0)
                return 0.0;

            return valoracionesJuego.Average(v => v.Puntuacion);
        }
    }
}