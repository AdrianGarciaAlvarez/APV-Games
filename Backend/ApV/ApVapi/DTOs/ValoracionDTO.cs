namespace Dto.Valoracion
{
    public class ValoracionDto
    {
        public string Id { get; set; } = string.Empty;
        public string UsuarioNombre { get; set; } = string.Empty;
        public string Comentario { get; set; } = string.Empty;
        public int Puntuacion { get; set; }
        public int LikesCount { get; set; }
        public bool LikedByCurrentUser { get; set; }
    }
}