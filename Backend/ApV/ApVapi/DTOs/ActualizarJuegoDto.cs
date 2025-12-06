namespace Dto.Juegos
{
    public class ActualizarJuegoDto
    {
        public string GameName { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
    }
    public class ActualizarArchivoJuegoDto
    {
        public IFormFile Archivo { get; set; } = null!;
        public string Version { get; set; } = string.Empty;
    }
    public class ActualizarPortadaDto
    {
        public IFormFile Portada { get; set; } = null!;
    }
}