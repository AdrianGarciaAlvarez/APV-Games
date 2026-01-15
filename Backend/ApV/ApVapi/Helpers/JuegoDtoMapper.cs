using Dto.Juegos;
using Modelo.GameFile;
using Servicio.Juegos;
using Servicio.Valoraciones;

namespace APV.Helpers
{
    /// <summary>
    /// Mapper para convertir entidades de juegos a DTOs
    /// </summary>
    public static class JuegoDtoMapper
    {
        /// <summary>
        /// Convierte un GameFile a JuegoDto con su imagen de portada
        /// </summary>
        public static async Task<JuegoDto> ToJuegoDtoAsync(
            this GameFile juego,
            IServicioJuegos servicioJuegos,
            IServicioValoraciones servicioValoraciones)
        {
            var coverImage = await servicioJuegos.GetCoverImage(juego.CoverImageKey);
            var coverImageBase64 = ImageHelper.ToBase64OrNull(coverImage);

            return new JuegoDto
            {
                Id = juego.Id,
                GameName = juego.GameName,
                NumeroDescargas = juego.NumeroDescargas,
                ValoracionMedia = Math.Round(servicioValoraciones.GetPuntuacionMedia(juego.Id), 2),
                CoverImageKey = ImageHelper.GetImageKeyOrNull(juego.CoverImageKey),
                CoverImageBase64 = coverImageBase64
            };
        }

        /// <summary>
        /// Convierte una lista de GameFile a lista de JuegoDto
        /// </summary>
        public static async Task<List<JuegoDto>> ToJuegoDtoListAsync(
            this IEnumerable<GameFile> juegos,
            IServicioJuegos servicioJuegos,
            IServicioValoraciones servicioValoraciones)
        {
            var juegosDto = new List<JuegoDto>();
            foreach (var juego in juegos)
            {
                var dto = await juego.ToJuegoDtoAsync(servicioJuegos, servicioValoraciones);
                juegosDto.Add(dto);
            }
            return juegosDto;
        }
    }
}
