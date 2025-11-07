using Modelo.Usuario;
using Repositorio;
namespace Servicio.Usuarios
{
    public interface IServicioUsuarios
    {

        String Create(Usuario usuario);

        void Update(Usuario usuario);

        Usuario Get(string id);

        void Remove(string id);
    }

    public class ServicioUsuarios : IServicioUsuarios
    {
        private IRepositorio<Usuario, string> repositorio;
        public ServicioUsuarios(IRepositorio<Usuario, string> repositorio)
        {
            this.repositorio = repositorio;
        }
        public string Create(Usuario usuario)
        {
            return repositorio.Add(usuario);
        }
        public void Update(Usuario usuario)
        {
            repositorio.Update(usuario);
        }

        public Usuario Get(string id)
        {
            return repositorio.GetById(id);
        }

        public void Remove(string id)
        {
            Usuario usuario = repositorio.GetById(id);
            repositorio.Delete(usuario);
        }
    }
}
