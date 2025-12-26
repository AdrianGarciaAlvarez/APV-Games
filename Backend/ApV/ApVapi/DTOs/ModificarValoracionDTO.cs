namespace Dto.Valoracion
{
    public class ModificarValoracionDto
    {
        public string Id { get; set; } = string.Empty;
        public int Puntuacion { get; set; }
        public string Comentario { get; set; } = string.Empty;
    }
}
