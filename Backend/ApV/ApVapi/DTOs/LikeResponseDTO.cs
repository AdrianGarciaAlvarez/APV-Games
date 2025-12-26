namespace Dto.Valoracion
{
    public class LikeResponseDTO
    {
        public string ValoracionId { get; set; } = string.Empty;
        public int LikesCount { get; set; }
        public bool Liked { get; set; }
        
    }
}
