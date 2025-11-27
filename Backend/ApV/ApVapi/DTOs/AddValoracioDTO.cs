namespace Dto.Valoracion
{
    public class AddValoracioDTO
    {
        public string VideojuegoId { get; set; } = string.Empty;
        public string UsuarioId { get; set; } = string.Empty;
        public int Puntuacion { get; set; }
        public string Comentario { get; set; } = string.Empty;
    }
}