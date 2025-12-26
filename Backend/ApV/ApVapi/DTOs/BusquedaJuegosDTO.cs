using Modelo.GameFile;

namespace Dto.Juegos
{
    public class BusquedaJuegosDto
    {
        // Texto de búsqueda general
        public string? Texto { get; set; }
        
        // Filtros específicos
        public List<Categoria>? Categorias { get; set; }
        public string? UsuarioId { get; set; }
        public double? TamañoMinMB { get; set; }
        public double? TamañoMaxMB { get; set; }
        public DateTime? FechaDesde { get; set; }
        public DateTime? FechaHasta { get; set; }
        public int? ValoracionMinima { get; set; }
        
        // Ordenamiento
        public OrdenCampo? OrdenarPor { get; set; }
        public bool OrdenDescendente { get; set; } = true;
        
        // Paginación
        public int Pagina { get; set; } = 1;
        public int TamañoPagina { get; set; } = 20;
    }

    public enum OrdenCampo
    {
        FechaCreacion,
        NumeroDescargas,
        Nombre,
        Tamaño,
        Valoracion
    }

    public class ResultadoBusquedaDto
    {
        public List<JuegoDto> Juegos { get; set; } = new();
        public int TotalResultados { get; set; }
        public int PaginaActual { get; set; }
        public int TotalPaginas { get; set; }
    }
}
