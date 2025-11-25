using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Servicio.Usuarios;
using Servicio.Juegos;
using Modelo.Usuario;
using Modelo.GameFile;
using Dto.subida;
using Dto.Usuario;
using Microsoft.AspNetCore.Authorization;

namespace APV.Controladores
{
    [Route("api/usuarios")]
    [ApiController]
    public class ControladorUsurios : ControllerBase
    {
        private readonly IServicioUsuarios _servicio;

        public ControladorUsurios(IServicioUsuarios servicio)
        {
            _servicio = servicio;
        }
        

        [HttpPost]
        public ActionResult<AuthResponseDto> Registrar([FromBody] RegisterDto dto)
        {
            try
            {
                var response = _servicio.Register(dto);
                var cookieOptions = new CookieOptions
                {
                    HttpOnly = true,
                    Secure = true,
                    SameSite = SameSiteMode.Strict,
                    Expires = DateTimeOffset.UtcNow.AddDays(7)
                };
                Response.Cookies.Append("jwt", response.Token, cookieOptions);
                return  Ok(response);

            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpPost("login")]
        public ActionResult<AuthResponseDto> Login([FromBody] LoginDto dto)
        {
            try
            {
                var response = _servicio.Login(dto);
                var cookieOptions = new CookieOptions
                {
                    HttpOnly = true,
                    Secure = true,
                    SameSite = SameSiteMode.Strict,
                    Expires = DateTimeOffset.UtcNow.AddDays(7)
                };
                Response.Cookies.Append("jwt", response.Token, cookieOptions);
                return Ok(response);
            }
            catch (UnauthorizedAccessException)
            {
                return Unauthorized(new { error = "Credenciales inválidas" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }
        
    }
    [Route("api/juegos")]
    [ApiController]
    public class ControladorJuegos : ControllerBase
    {
        private readonly IServicioJuegos _servicio;
        private readonly ILogger<ControladorJuegos> _logger;

        public ControladorJuegos(IServicioJuegos servicio, ILogger<ControladorJuegos> logger)
        {
            _servicio = servicio;
            _logger = logger;
        }  

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> SubirJuego([FromForm] SubidaJuegosDTO dto)
        {
            _logger.LogInformation("Iniciando carga de juego");
            try
            {
                if (dto?.Archivo == null)
                    return BadRequest("No se recibió archivo");

                _logger.LogInformation($"Archivo recibido: {dto.Archivo.FileName}, Tamaño: {dto.Archivo.Length} bytes");

                var categoriasEnum = new List<Categoria>();
                foreach (var cat in dto.Categorias)
                {
                    if (Enum.TryParse<Categoria>(cat.ToString(), ignoreCase: true, out var categoria))
                    {
                        categoriasEnum.Add(categoria);
                    }
                    else
                    {
                        return BadRequest($"Categoría inválida: {cat}");
                    }
                }

                // Llamada al servicio: se pasa la portada opcional
                var id = await _servicio.SubirJuego(
                    dto.Archivo.OpenReadStream(),
                    dto.Archivo.FileName,
                    dto.Descripcion,
                    dto.NombreJuego,
                    dto.NombreUsuario,
                    dto.Version,
                    categoriasEnum,
                    dto.CoverImage
                );

                return CreatedAtRoute("getJuego", new { id }, new { id });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al subir juego");
                return StatusCode(500, new { error = ex.Message, stackTrace = ex.StackTrace });
            }
        }

        // Obtener juego (añadir ruta para CreatedAtRoute)
        [HttpGet("{id}", Name = "getJuego")]
        public ActionResult<GameFile> GetJuego(string id)
        {
            var juego = _servicio.Get(id);
            if (juego == null) return NotFound();
            return Ok(juego);
        }

        // Endpoint para añadir imágenes de galería 
        [HttpPost("{id}/media/imagenes")]
        public async Task<IActionResult> AddGalleryImages(string id, [FromForm] List<IFormFile> images)
        {
            try
            {
                if (images == null || images.Count == 0) return BadRequest("No images provided");
                await _servicio.AddGalleryImages(id, images);
                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al subir imágenes de galería");
                return StatusCode(500, new { error = ex.Message });
            }
        }

        // Endpoint para añadir trailer 
        [HttpPost("{id}/media/trailer")]
        public async Task<IActionResult> AddTrailer(string id, [FromForm] IFormFile trailer)
        {
            try
            {
                if (trailer == null) return BadRequest("No trailer provided");
                await _servicio.AddTrailer(id, trailer);
                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al subir trailer");
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpGet("{id}/download")]
        public async Task<IActionResult> DescargarJuego(string id)
        {
            try
            {
                var (stream, fileName, contentType) = await _servicio.DescargarJuego(id);
                
                return File(stream, contentType, fileName, enableRangeProcessing: true);
            }
            catch (ArgumentException ex)
            {
                return NotFound(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al descargar juego");
                return StatusCode(500, new { error = ex.Message });
            }
        }
    }
}

