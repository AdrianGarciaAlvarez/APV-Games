using MongoDB.Driver;
using Modelo.Usuario;

namespace Repositorio
{
    public interface IRepositorioUsuarios : IRepositorio<Usuario, string>
    {
        Usuario GetByEmail(string email);
        Usuario GetByNombre(string nombre);
    }

    public class RepositorioUsuarios : IRepositorioUsuarios
    {
        private readonly IMongoCollection<Usuario> usuarios;

        public RepositorioUsuarios(IMongoDatabase database){
            
            usuarios=database.GetCollection<Usuario>("usuarios");
        }
        public string Add(Usuario entity)
            {
                usuarios.InsertOne(entity);

                return entity.Id;
            }

            public void Update(Usuario entity)
            {
                usuarios.ReplaceOne(actividad => actividad.Id == entity.Id, entity);
            }

            public void Delete(Usuario entity)
            {
                usuarios.DeleteOne(actividad => actividad.Id == entity.Id);
            }

            public List<Usuario> GetAll()
            {
                return usuarios.Find(_ => true).ToList();
            }

            public Usuario GetById(string id)
            {
                return usuarios
                    .Find(usuario => usuario.Id == id)
                    .FirstOrDefault();
            }

            public List<string> GetIds()
            {
                var todas =  usuarios.Find(_ => true).ToList();

                return todas.Select(p => p.Id).ToList();

            }

            public Usuario GetByEmail(string email)
            {
                return usuarios
                    .Find(usuario => usuario.Email == email)
                    .FirstOrDefault();
            }

            public Usuario GetByNombre(string nombre)
            {
                return usuarios
                    .Find(usuario => usuario.Nombre == nombre)
                    .FirstOrDefault();
            }
    }
}