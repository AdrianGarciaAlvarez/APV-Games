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
        List<Valoracion> GetByVideojuegoId(string videojuegoId);
        List<Valoracion> GetByUsuarioId(string usuarioId);
        Task<bool> AccionLike(string valoracionId, string usuarioId);
        Task DeleteValoracion(string valoracionId);
        double GetPuntuacionMedia(string videojuegoId);

        Task UpdateValoracion(string valoracionId, int puntuacion, string comentario);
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

            var yaValorado = _repositorio
                .GetByUsuarioId(usuarioId)
                .Any(v => v.VideojuegoId == videojuegoId);

            if (yaValorado)
                throw new InvalidOperationException("El usuario ya ha valorado este videojuego");

            var valoracion = new Valoracion
            {
                UsuarioId = usuarioId,
                VideojuegoId = videojuegoId,
                Puntuacion = puntuacion,
                Comentario = comentario,
                FechaCreacion = DateTime.UtcNow,
                LikesCount = 0,
                LikedByUserIds = new List<string>()
            };

            var id = _repositorio.Add(valoracion);
            return Task.FromResult(id);
        }

        public Valoracion Get(string id) => _repositorio.GetById(id);

        public List<Valoracion> GetByVideojuegoId(string videojuegoId) =>
            _repositorio.GetByVideojuegoId(videojuegoId);

        public List<Valoracion> GetByUsuarioId(string usuarioId) =>
            _repositorio.GetByUsuarioId(usuarioId);

        public Task<bool> AccionLike(string valoracionId, string usuarioId)
        {
            var valoracion = _repositorio.GetById(valoracionId);
            if (valoracion == null)
                throw new ArgumentException("Valoración no encontrada", nameof(valoracionId));

            bool liked;
            
            if (valoracion.LikedByUserIds.Contains(usuarioId))
            {
                valoracion.LikedByUserIds.Remove(usuarioId);
                valoracion.LikesCount--;
                liked = false;
            }
            else
            {
                valoracion.LikedByUserIds.Add(usuarioId);
                valoracion.LikesCount++;
                liked = true;
            }

            _repositorio.Update(valoracion);
            return Task.FromResult(liked);
        }

        public Task DeleteValoracion(string valoracionId)
        {
            var valoracion = _repositorio.GetById(valoracionId);
            if (valoracion == null)
                throw new ArgumentException("Valoración no encontrada", nameof(valoracionId));

            _repositorio.Delete(valoracion);
            return Task.CompletedTask;
        }

        public double GetPuntuacionMedia(string videojuegoId) =>
            _repositorio.GetPuntuacionMediaByVideojuegoId(videojuegoId);

        public Task UpdateValoracion(string valoracionId, int puntuacion, string comentario)
        {
            if (puntuacion < 1 || puntuacion > 5)
                throw new ArgumentException("La puntuación debe estar entre 1 y 5", nameof(puntuacion));

            var valoracion = _repositorio.GetById(valoracionId);
            if (valoracion == null)
                throw new ArgumentException("Valoración no encontrada", nameof(valoracionId));

            valoracion.Puntuacion = puntuacion;
            valoracion.Comentario = comentario;

            _repositorio.Update(valoracion);
            return Task.CompletedTask;
        }
    }
}