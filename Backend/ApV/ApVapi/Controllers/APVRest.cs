using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Servicio.Usuarios;
using Servicio.Juegos;
using Modelo.Usuario;
using Modelo.GameFile;
using Dto.subida;
using Dto.Usuario;
using Dto.Juegos;
using Dto.Valoracion;
using Microsoft.AspNetCore.Authorization;
using Servicio.Valoraciones;
using Modelo.Valoracion;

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
                var response = _servicio.Register(dto.Nombre, dto.Email, dto.Password);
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
                var response = _servicio.Login(dto.Email, dto.Password);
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
        
        [HttpPost("logout")]
        [Authorize]
        public IActionResult Logout()
        {
            Response.Cookies.Delete("jwt");
            return NoContent();
        }
    }
    [Route("api/juegos")]
    [ApiController]
    public class ControladorJuegos : ControllerBase
    {
        private readonly IServicioJuegos _servicio;
        private readonly IServicioValoraciones _servicioValoraciones;
        private readonly ILogger<ControladorJuegos> _logger;

        public ControladorJuegos(
            IServicioJuegos servicio, 
            IServicioValoraciones servicioValoraciones,
            ILogger<ControladorJuegos> logger)
        {
            _servicio = servicio;
            _servicioValoraciones = servicioValoraciones;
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

                
                var usuarioId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized("No se pudo identificar al usuario");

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

                var id = await _servicio.SubirJuego(
                    dto.Archivo.OpenReadStream(),
                    dto.Archivo.FileName,
                    dto.Descripcion,
                    dto.NombreJuego,
                    usuarioId, 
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

        
        [HttpGet("{id}", Name = "getJuego")]
        public ActionResult<JuegoCompletoDto> GetJuego(string id)
        {
            var juego = _servicio.Get(id);
            if (juego == null) return NotFound();
            
            var juegoDto = new JuegoCompletoDto
            {
                Id = juego.Id,
                GameName = juego.GameName,
                Description = juego.Description,
                Size = juego.Size,
                UserId = juego.UserId,
                Version = juego.Version,
                FechaCreacion = juego.FechaCreacion,
                Categorias = juego.Categorias.Select(c => c.ToString()).ToList(),
                CoverImageKey = juego.CoverImageKey,
                GalleryImageKeys = juego.GalleryImageKeys,
                TrailerVideoKey = juego.TrailerVideoKey,
                NumeroDescargas = juego.NumeroDescargas,
                ValoracionMedia = Math.Round(_servicioValoraciones.GetPuntuacionMedia(juego.Id), 2)
            };
            
            return Ok(juegoDto);
        }

       
        [HttpPost("{id}/media/imagenes")]
        [Authorize]
        public async Task<IActionResult> AddGalleryImages(string id, [FromForm] List<IFormFile> images)
        {
            try
            {
                if (images == null || images.Count == 0) return BadRequest("No images provided");

                var usuarioId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized("No se pudo identificar al usuario");

                await _servicio.AddGalleryImages(id, images, usuarioId);
                return NoContent();
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al subir imágenes de galería");
                return StatusCode(500, new { error = ex.Message });
            }
        }

         
        [HttpPost("{id}/media/trailer")]
        [Authorize]
        public async Task<IActionResult> AddTrailer(string id, [FromForm] IFormFile trailer)
        {
            try
            {
                if (trailer == null) return BadRequest("No trailer provided");

                var usuarioId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized("No se pudo identificar al usuario");

                await _servicio.AddTrailer(id, trailer, usuarioId);
                return NoContent();
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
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

       
        [HttpPatch("{id}")]
        [Authorize]
        public async Task<IActionResult> ActualizarInfoJuego(string id, [FromBody] ActualizarJuegoDto dto)
        {
            try
            {
                var usuarioId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized("No se pudo identificar al usuario");

                await _servicio.UpdateGameInfo(id, dto.GameName, dto.Description, usuarioId);
                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return NotFound(new { error = ex.Message });
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al actualizar información del juego");
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpPut("{id}/archivo")]
        [Authorize]
        public async Task<IActionResult> ActualizarArchivoJuego(string id, [FromForm] ActualizarArchivoJuegoDto dto)
        {
            try
            {
                if (dto?.Archivo == null)
                    return BadRequest("No se recibió archivo");

                var usuarioId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized("No se pudo identificar al usuario");

                await _servicio.UpdateGameFile(id, dto.Archivo, dto.Version, usuarioId);
                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return NotFound(new { error = ex.Message });
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al actualizar archivo del juego");
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpGet("populares")]
        public ActionResult<List<JuegoDto>> GetJuegosPopulares()
        {
            try
            {
                var juegos = _servicio.GetTop5MasDescargados();
                
                var juegosDto = juegos.Select(j => new JuegoDto
                {
                    Id = j.Id,
                    GameName = j.GameName,
                    NumeroDescargas = j.NumeroDescargas,
                    ValoracionMedia = Math.Round(_servicioValoraciones.GetPuntuacionMedia(j.Id), 2)
                }).ToList();

                return Ok(juegosDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener juegos populares");
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpGet("mis-juegos/{userId}")]
        [Authorize]
        public ActionResult<List<JuegoDto>> GetMisJuegos(string userId)
        {
            try
            {
                var usuarioIdToken = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioIdToken))
                    return Unauthorized("No se pudo identificar al usuario");

                if (!string.Equals(userId, usuarioIdToken, StringComparison.Ordinal))
                    return Forbid();

                var juegos = _servicio.MisJuegos(userId);
                
                var juegosDto = juegos.Select(j => new JuegoDto
                {
                    Id = j.Id,
                    GameName = j.GameName,
                    NumeroDescargas = j.NumeroDescargas,
                    ValoracionMedia = Math.Round(_servicioValoraciones.GetPuntuacionMedia(j.Id), 2)
                }).ToList();

                return Ok(juegosDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener mis juegos");
                return StatusCode(500, new { error = ex.Message });
            }
        }
    }

    [Route("api/valoraciones")]
    [ApiController]
    public class ControladorValoraciones : ControllerBase
    {
        private readonly IServicioValoraciones _servicio;

        public ControladorValoraciones(IServicioValoraciones servicio)
        {
            _servicio = servicio;
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> AgregarValoracion([FromBody] AddValoracioDTO dto)
        {
            try
            {
                
                var usuarioId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized("No se pudo identificar al usuario");

                var id = await _servicio.AddValoracion(usuarioId, dto.VideojuegoId, dto.Puntuacion, dto.Comentario);
                return CreatedAtRoute("getValoracion", new { id }, new { id });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpGet("{id}", Name = "getValoracion")]
        public ActionResult<Valoracion> GetValoracion(string id)
        {
            var valoracion = _servicio.Get(id);
            if (valoracion == null) return NotFound();
            return Ok(valoracion);
        }

        [HttpGet("juego/{juegoId}")]
        public ActionResult<List<Valoracion>> GetValoracionesPorJuego(string juegoId)
        {
            var valoraciones = _servicio.GetByVideojuegoId(juegoId);
            return Ok(valoraciones);
        }

        [HttpGet("juego/{juegoId}/puntuacion-media")]
        public ActionResult<PuntuacionMediaDto> GetPuntuacionMedia(string juegoId)
        {
            var puntuacionMedia = _servicio.GetPuntuacionMedia(juegoId);
            var totalValoraciones = _servicio.GetByVideojuegoId(juegoId).Count;

            return Ok(new PuntuacionMediaDto
            {
                PuntuacionMedia = Math.Round(puntuacionMedia, 2), 
                TotalValoraciones = totalValoraciones
            });
        }

        [HttpPost("{valoracionId}/like")]
        [Authorize]
        public async Task<IActionResult> AddOrRemoveLike(string valoracionId)
        {
            try
            {
               
                var usuarioId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized("No se pudo identificar al usuario");

                var liked = await _servicio.AccionLike(valoracionId, usuarioId);
                var valoracion = _servicio.Get(valoracionId);

                return Ok(new AccionLikeResponseDto
                {
                    Liked = liked,
                    LikesCount = valoracion.LikesCount
                });
            }
            catch (ArgumentException ex)
            {
                return NotFound(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> EliminarValoracion(string id)
        {
            try
            {
                
                var usuarioId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized("No se pudo identificar al usuario");

                await _servicio.DeleteValoracion(id, usuarioId);
                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return NotFound(new { error = ex.Message });
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }
    }
}

