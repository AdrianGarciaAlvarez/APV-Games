using Modelo.GameFile;

namespace Dto.Juegos
{
    public class JuegoCompletoDto
    {
        public string Id { get; set; } = string.Empty;
        public string GameName { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public double Size { get; set; }
        public string UserId { get; set; } = string.Empty;
        public string UserName { get; set; } = string.Empty;
        public string Version { get; set; } = string.Empty;
        public DateTime FechaCreacion { get; set; }
        public List<string> Categorias { get; set; } = new();
        public string? CoverImageKey { get; set; }
        public string? CoverImageBase64 { get; set; }
        public List<string> GalleryImageKeys { get; set; } = new();
        public List<string> GalleryImagesBase64 { get; set; } = new();
        public string? TrailerVideoKey { get; set; }
        public string? TrailerVideoBase64 { get; set; }
        public int NumeroDescargas { get; set; }
        public double ValoracionMedia { get; set; }
    }
}