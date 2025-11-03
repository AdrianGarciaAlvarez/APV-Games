using Repositorio;
using MongoDB.Driver;

public class RepositorioValoraciones : IRepositorio<Valoracion, string>
{
    private readonly IMongoCollection<Valoracion> valoraciones;

    public RepositorioValoraciones(){
        var client = new MongoClient("uri");
        var database = client.GetDatabase("arso2025");
        valoraciones=database.GetCollection<Valoracion>("valoraciones");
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
            var todas =  valoraciones.Find(_ => true).ToList();

            return todas.Select(p => p.Id).ToList();

        }
    
}