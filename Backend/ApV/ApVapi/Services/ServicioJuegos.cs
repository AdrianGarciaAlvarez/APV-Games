using Modelo.GameFile;
using Repositorio;
namespace Servicio.Juegos
{
    public interface IServicioJuegos
    {

        String Create(GameFile juego);

        void Update(GameFile juego);

        GameFile Get(string id);

        void Remove(string id);
    }

    public class ServicioJuegos : IServicioJuegos
    {
        private IRepositorio<GameFile, string> repositorio;
        public ServicioJuegos(IRepositorio<GameFile, string> repositorio)
        {
            this.repositorio = repositorio;
        }
        public string Create(GameFile juego)
        {
            return repositorio.Add(juego);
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
