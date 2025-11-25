using Modelo.Valoracion;
using Repositorio;

namespace Servicio.Valoraciones
{
    public interface IServicioValoraciones
    {
        Task<string> AddValoracion(
            string usuarioId,
            string videojuegoId,
            int puntuacion,
            string comentario);
        
        Valoracion Get(string id);
        
    }

    public class ServicioValoraciones : IServicioValoraciones
    {
        private readonly IRepositorioValoraciones _repositorio;

        public ServicioValoraciones(IRepositorioValoraciones repositorio)
        {
            _repositorio = repositorio;
        }

        public Task<string> AddValoracion(string usuarioId, string videojuegoId, int puntuacion, string comentario)
        {
            if (puntuacion < 1 || puntuacion > 5)
                throw new ArgumentException("La puntuación debe estar entre 1 y 5", nameof(puntuacion));

            var valoracion = new Valoracion
            {
                UsuarioId = usuarioId,
                VideojuegoId = videojuegoId,
                Puntuacion = puntuacion,
                Comentario = comentario,
            };

            var id = _repositorio.Add(valoracion);
            return Task.FromResult(id);
        }

        public Valoracion Get(string id)
        {
            return _repositorio.GetById(id);
        }


    }
}