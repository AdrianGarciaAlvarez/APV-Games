namespace Dto.Juegos
{
    public class JuegoDto
    {
        public string Id { get; set; } = string.Empty;
        public string GameName { get; set; } = string.Empty;
        public int NumeroDescargas { get; set; }
        public double ValoracionMedia { get; set; }
        public string CoverImageKey { get; set; } = string.Empty;
        public string CoverImageBase64 { get; set; } = string.Empty;
    }
}