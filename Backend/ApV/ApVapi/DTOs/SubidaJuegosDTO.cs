
using Modelo.GameFile;


namespace Dto.subida
{
   public class SubidaJuegosDTO
    {
     
    public IFormFile Archivo { get; set; } = default!;

    // Portada opcional al crear el juego
    public IFormFile? CoverImage { get; set; }

    public string NombreJuego { get; set; } = string.Empty;

    public string Version { get; set; } = string.Empty;

    public string Descripcion { get; set; } = string.Empty;

    public List<Categoria> Categorias { get; set; } = new();
    }
 
}