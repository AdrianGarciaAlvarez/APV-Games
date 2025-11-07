using MongoDB.Driver;
using Modelo.Usuario;
using Repositorio;
public class RepositorioUsuarios : IRepositorio<Usuario, string>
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
    
}