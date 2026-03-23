using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Servicio.Usuarios;
using Servicio.Juegos;
using Servicio.Valoraciones;
using Modelo.Usuario;
using Modelo.GameFile;
using Modelo.Valoracion;
using Dto.subida;
using Dto.Usuario;
using Dto.Juegos;
using Dto.Valoracion;
using APV.Helpers;

namespace APV.Controladores
{
    [Route("api/usuarios")]
    [ApiController]
    public class ControladorUsurios : ControllerBase
    {
        private readonly IServicioUsuarios _servicio;
        private readonly IConfiguration _configuration;

        public ControladorUsurios(IServicioUsuarios servicio, IConfiguration configuration)
        {
            _servicio = servicio;
            _configuration = configuration;
        }
        

        [HttpPost]
        public ActionResult<AuthResponseDto> Registrar([FromBody] RegisterDto dto)
        {
            try
            {
                var response = _servicio.Register(dto.Nombre, dto.Email, dto.Password);
                Response.Cookies.Append("jwt", response.Token, BuildJwtCookieOptions());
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
                Response.Cookies.Append("jwt", response.Token, BuildJwtCookieOptions());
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
            var path = _configuration["Auth:Cookie:Path"] ?? "/";
            var domain = _configuration["Auth:Cookie:Domain"];
            Response.Cookies.Delete("jwt", new CookieOptions
            {
                Path = path,
                Domain = string.IsNullOrWhiteSpace(domain) ? null : domain
            });
            return NoContent();
        }

        [HttpPut("{id}")]
        [Authorize]
        public IActionResult ActualizarUsuario(string id, [FromBody] ActualizarUsuarioDto dto)
        {
            try
            {
                var authError = this.ValidateAuthentication(out var usuarioIdToken);
                if (authError != null) return authError;

                if (!string.IsNullOrWhiteSpace(dto.Id) && dto.Id != id)
                    return BadRequest(new { error = "El id del cuerpo no coincide con el id de la ruta" });

                var ownershipError = this.ValidatePropietario(id);
                if (ownershipError != null) return ownershipError;

                _servicio.Update(id, dto.Nombre, dto.Password, dto.Email);
                return NoContent();
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { error = ex.Message });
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

        private CookieOptions BuildJwtCookieOptions()
        {
            var secure = _configuration.GetValue("Auth:Cookie:Secure", true);
            var sameSiteRaw = _configuration["Auth:Cookie:SameSite"] ?? "Lax";
            var days = _configuration.GetValue("Auth:Cookie:Days", 7);
            var path = _configuration["Auth:Cookie:Path"] ?? "/";
            var domain = _configuration["Auth:Cookie:Domain"];

            var sameSite = sameSiteRaw.ToLowerInvariant() switch
            {
                "strict" => SameSiteMode.Strict,
                "none" => SameSiteMode.None,
                _ => SameSiteMode.Lax
            };

            return new CookieOptions
            {
                HttpOnly = true,
                Secure = secure,
                SameSite = sameSite,
                Path = path,
                Domain = string.IsNullOrWhiteSpace(domain) ? null : domain,
                Expires = DateTimeOffset.UtcNow.AddDays(days)
            };
        }

        
    }
    [Route("api/juegos")]
    [ApiController]
    public class ControladorJuegos : ControllerBase
    {
        private readonly IServicioJuegos _servicio;
        private readonly IServicioValoraciones _servicioValoraciones;
        private readonly IServicioUsuarios _servicioUsuarios;
        private readonly ILogger<ControladorJuegos> _logger;

        public ControladorJuegos(
            IServicioJuegos servicio, 
            IServicioValoraciones servicioValoraciones,
            IServicioUsuarios servicioUsuarios,
            ILogger<ControladorJuegos> logger)
        {
            _servicio = servicio;
            _servicioValoraciones = servicioValoraciones;
            _servicioUsuarios = servicioUsuarios;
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

                var authError = this.ValidateAuthentication(out var usuarioId);
                if (authError != null) return authError;

                try
                {
                    var categoriasEnum = CategoriaExtensions.ParseList(dto.Categorias);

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
                catch (ArgumentException ex)
                {
                    return BadRequest(new { error = ex.Message });
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al subir juego");
                return StatusCode(500, new { error = ex.Message, stackTrace = ex.StackTrace });
            }
        }

        
        [HttpGet("{id}", Name = "getJuego")]
        public async Task<ActionResult<JuegoCompletoDto>> GetJuego(string id)
        {
            try
            {
                var juego = _servicio.Get(id);
                if (juego == null) return NotFound();

                // Obtener información del usuario
                var usuario = _servicioUsuarios.Get(juego.UserId);
                var userName = usuario.Nombre;

                // Obtener imagen de portada solo si existe
                var coverImage = await _servicio.GetCoverImage(juego.CoverImageKey);
                var coverImageBase64 = ImageHelper.ToBase64OrNull(coverImage);

                // Obtener imágenes de galería
                var galleryImages = await _servicio.GetGalleryImages(juego.GalleryImageKeys);
                var galleryImagesBase64 = galleryImages.Select(img => Convert.ToBase64String(img)).ToList();

                // Obtener video trailer solo si existe
                var trailerVideo = await _servicio.GetTrailerVideo(juego.TrailerVideoKey);
                var trailerVideoBase64 = ImageHelper.ToBase64OrNull(trailerVideo);

                var juegoDto = new JuegoCompletoDto
                {
                    Id = juego.Id,
                    GameName = juego.GameName,
                    Description = juego.Description,
                    Size = juego.Size,
                    UserId = juego.UserId,
                    UserName = userName,
                    Version = juego.Version,
                    FechaCreacion = juego.FechaCreacion,
                    Categorias = juego.Categorias.Select(c => c.ToString()).ToList(),
                    CoverImageKey = ImageHelper.GetImageKeyOrNull(juego.CoverImageKey),
                    CoverImageBase64 = coverImageBase64,
                    GalleryImageKeys = juego.GalleryImageKeys,
                    GalleryImagesBase64 = galleryImagesBase64,
                    TrailerVideoKey = ImageHelper.GetImageKeyOrNull(juego.TrailerVideoKey),
                    TrailerVideoBase64 = trailerVideoBase64,
                    NumeroDescargas = juego.NumeroDescargas,
                    ValoracionMedia = Math.Round(_servicioValoraciones.GetPuntuacionMedia(juego.Id), 2)
                };

                return Ok(juegoDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener juego completo");
                return StatusCode(500, new { error = ex.Message });
            }
        }

       
        [HttpPost("{id}/media/imagenes")]
        [Authorize]
        public async Task<IActionResult> AddGalleryImages(string id, [FromForm] List<IFormFile> images)
        {
            try
            {
                if (images == null || images.Count == 0) 
                    return BadRequest("No images provided");

                var authError = this.ValidateAuthentication(out var usuarioId);
                if (authError != null) return authError;

                var juego = _servicio.Get(id);
                if (juego == null)
                    return NotFound(new { error = "Juego no encontrado" });

                var ownershipError = this.ValidatePropietario(juego.UserId);
                if (ownershipError != null) return ownershipError;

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
                if (trailer == null) 
                    return BadRequest("No trailer provided");

                var authError = this.ValidateAuthentication(out var usuarioId);
                if (authError != null) return authError;

                var juego = _servicio.Get(id);
                if (juego == null)
                    return NotFound(new { error = "Juego no encontrado" });

                var ownershipError = this.ValidatePropietario(juego.UserId);
                if (ownershipError != null) return ownershipError;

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
                
                // Intentar agregar al historial si el usuario está autenticado
                var usuarioId = this.GetCurrentUserId();
                if (!string.IsNullOrWhiteSpace(usuarioId))
                {
                    try 
                    { 
                        _servicioUsuarios.AddDescargaToHistorial(usuarioId, id); 
                    }
                    catch 
                    { 
                        // No romper descarga por fallo de historial
                    }
                }
                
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
                var authError = this.ValidateAuthentication(out var usuarioId);
                if (authError != null) return authError;

                var juego = _servicio.Get(id);
                if (juego == null)
                    return NotFound(new { error = "Juego no encontrado" });

                var ownershipError = this.ValidatePropietario(juego.UserId);
                if (ownershipError != null) return ownershipError;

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

                var authError = this.ValidateAuthentication(out var usuarioId);
                if (authError != null) return authError;

                var juego = _servicio.Get(id);
                if (juego == null)
                    return NotFound(new { error = "Juego no encontrado" });

                var ownershipError = this.ValidatePropietario(juego.UserId);
                if (ownershipError != null) return ownershipError;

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

        [HttpPut("{id}/portada")]
        [Authorize]
        public async Task<IActionResult> ActualizarPortada(string id, [FromForm] ActualizarPortadaDto dto)
        {
            try
            {
                if (dto?.Portada == null)
                    return BadRequest("No se recibió la portada");
                
                var authError = this.ValidateAuthentication(out var usuarioId);
                if (authError != null) return authError;

                var juego = _servicio.Get(id);
                if (juego == null)
                    return NotFound(new { error = "Juego no encontrado" });

                var ownershipError = this.ValidatePropietario(juego.UserId);
                if (ownershipError != null) return ownershipError;

                await _servicio.UpdateCoverImage(id, dto.Portada, usuarioId);
                return NoContent();
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (KeyNotFoundException)
            {
                return NotFound();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al actualizar portada");
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpGet("categorias")]
        public ActionResult<List<string>> GetCategorias()
        {
            try
            {
                var categorias = Enum.GetValues(typeof(Categoria))
                    .Cast<Categoria>()
                    .Select(c => c.ToString())
                    .ToList();
                
                return Ok(categorias);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener categorías");
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpGet("populares")]
        public async Task<ActionResult<List<JuegoDto>>> GetJuegosPopulares()
        {
            try
            {
                var juegos = _servicio.GetTopMasDescargados();
                var juegosDto = await juegos.ToJuegoDtoListAsync(_servicio, _servicioValoraciones);
                return Ok(juegosDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener juegos populares");
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpGet("mejor-valorados")]
        public async Task<ActionResult<List<JuegoDto>>> GetJuegosMejorValorados()
        {
            try
            {
                var juegos = _servicio.GetTopMasValorados();
                var juegosDto = await juegos.ToJuegoDtoListAsync(_servicio, _servicioValoraciones);
                return Ok(juegosDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener juegos mejor valorados");
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpGet("usuario/{userId}")]
        public Task<ActionResult<List<JuegoDto>>> GetJuegosPorUsuario(string userId)
        {
            return GetJuegosPorUsuario(userId, requireOwner: false);
        }

        [HttpGet("historial/{userId}")]
        [Authorize]
        public async Task<IActionResult> GetHistorialDescargas(string userId)
        {
            try
            {
                var ownershipError = this.ValidatePropietario(userId);
                if (ownershipError != null) return ownershipError;

                var usuario = _servicioUsuarios.Get(userId);
                if (usuario == null)
                    return NotFound(new { error = "Usuario no encontrado" });

                var historial = usuario.HistorialDescargas ?? new List<string>();
                var idsOrdenados = historial.AsEnumerable().Reverse();

                var juegos = idsOrdenados
                    .Select(id => _servicio.Get(id))
                    .Where(j => j != null)
                    .ToList();

                var juegosDto = await juegos.ToJuegoDtoListAsync(_servicio, _servicioValoraciones);
                return Ok(juegosDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener historial de descargas");
                return StatusCode(500, new { error = ex.Message });
            }
        }


        [HttpGet("mis-juegos/{userId}")]
        [Authorize]
        public Task<ActionResult<List<JuegoDto>>> GetMisJuegos(string userId)
        {
            this.ValidatePropietario(userId);
            return GetJuegosPorUsuario(userId, requireOwner: true);
        }

        private async Task<ActionResult<List<JuegoDto>>> GetJuegosPorUsuario(string userId, bool requireOwner)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(userId))
                    return BadRequest("Se requiere el id de usuario");

               
                
                

                var juegos = _servicio.MisJuegos(userId);
                var juegosDto = await juegos.ToJuegoDtoListAsync(_servicio, _servicioValoraciones);
                return Ok(juegosDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, requireOwner ? "Error al obtener mis juegos" : "Error al obtener juegos por usuario");
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpGet]
        public async Task<ActionResult<ResultadoBusquedaDto>> BuscarJuegos([FromQuery] BusquedaJuegosDto? filtros)
        {
            try
            {
                filtros ??= new BusquedaJuegosDto();
                if (filtros.Pagina <= 0) filtros.Pagina = 1;
                if (filtros.TamañoPagina <= 0) filtros.TamañoPagina = 20;

                var (juegos, total) = _servicio.BuscarJuegos(filtros);
                var juegosDto = await juegos.ToJuegoDtoListAsync(_servicio, _servicioValoraciones);

                var totalPaginas = (int)Math.Ceiling((double)total / filtros.TamañoPagina);

                var resultado = new ResultadoBusquedaDto
                {
                    Juegos = juegosDto,
                    TotalResultados = total,
                    PaginaActual = filtros.Pagina,
                    TotalPaginas = totalPaginas
                };

                return Ok(resultado);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error en búsqueda de juegos");
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        [Authorize]
        public IActionResult EliminarJuego(string id)
        {
            try
            {
                var authError = this.ValidateAuthentication(out var usuarioId);
                if (authError != null) return authError;

                var juego = _servicio.Get(id);
                if (juego == null)
                    return NotFound(new { error = "Juego no encontrado" });

                var ownershipError = this.ValidatePropietario(juego.UserId);
                if (ownershipError != null) return ownershipError;

                _servicio.Remove(id);
                _logger.LogInformation($"Usuario {usuarioId} eliminó el juego {id}");
                
                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al eliminar juego");
                return StatusCode(500, new { error = ex.Message });
            }
        }
    }

    [Route("api/valoraciones")]
    [ApiController]
    public class ControladorValoraciones : ControllerBase
    {
        private readonly IServicioValoraciones _servicio;
        private readonly IServicioUsuarios _servicioUsuarios;

        public ControladorValoraciones(IServicioValoraciones servicio, IServicioUsuarios servicioUsuarios)
        {
            _servicio = servicio;
            _servicioUsuarios = servicioUsuarios;
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> AddValoracion([FromBody] AddValoracioDTO dto)
        {
            try
            {
                var ownershipError = this.ValidatePropietario(dto.UsuarioId);
                if (ownershipError != null) return ownershipError;

                var id = await _servicio.AddValoracion(
                    dto.UsuarioId,
                    dto.VideojuegoId,
                    dto.Puntuacion,
                    dto.Comentario
                );

                return CreatedAtRoute("getValoracion", new { id }, new { id });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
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

        [HttpGet("{id}", Name = "getValoracion")]
        public ActionResult<ValoracionDto> GetValoracion(string id)
        {
            var valoracion = _servicio.Get(id);
            if (valoracion == null) 
                return NotFound();
            
            var usuario = _servicioUsuarios.Get(valoracion.UsuarioId);
            var currentUserId = this.GetCurrentUserId();
            
            var valoracionDTO = new ValoracionDto
            {
                Id = valoracion.Id,
                UsuarioNombre = usuario?.Nombre ?? string.Empty,
                Comentario = valoracion.Comentario ?? string.Empty,
                Puntuacion = valoracion.Puntuacion,
                LikesCount = valoracion.LikesCount,
                LikedByCurrentUser = !string.IsNullOrEmpty(currentUserId) && valoracion.LikedByUserIds.Contains(currentUserId)
            };
            
            return Ok(valoracionDTO);
        }

        [HttpGet("juego/{juegoId}")]
        public ActionResult<List<ValoracionDto>> GetValoracionesPorJuego(string juegoId)
        {
            var valoraciones = _servicio.GetByVideojuegoId(juegoId);
            var currentUserId = this.GetCurrentUserId();
            
            var valoracionesDTO = valoraciones.Select(v =>
            {
                var usuario = _servicioUsuarios.Get(v.UsuarioId);
                return new ValoracionDto
                {
                    Id = v.Id,
                    UsuarioNombre = usuario?.Nombre ?? string.Empty,
                    Comentario = v.Comentario ?? string.Empty,
                    Puntuacion = v.Puntuacion,
                    LikesCount = v.LikesCount,
                    LikedByCurrentUser = !string.IsNullOrEmpty(currentUserId) && v.LikedByUserIds.Contains(currentUserId)
                };
            }).ToList();
            
            return Ok(valoracionesDTO);
        }

        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> EliminarValoracion(string id)
        {
            try
            {
                var authError = this.ValidateAuthentication(out var usuarioId);
                if (authError != null) return authError;

                var valoracion = _servicio.Get(id);
                if (valoracion == null)
                    return NotFound(new { error = "Valoración no encontrada" });

                var ownershipError = this.ValidatePropietario(valoracion.UsuarioId);
                if (ownershipError != null) return ownershipError;

                await _servicio.DeleteValoracion(id);
                return NoContent();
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

        [HttpPut("{id}")]
        [Authorize]
        public async Task<IActionResult> ModificarValoracion(string id, [FromBody] ModificarValoracionDto dto)
        {
            try
            {
                var authError = this.ValidateAuthentication(out var usuarioId);
                if (authError != null) return authError;

                var valoracion = _servicio.Get(id);
                if (valoracion == null)
                    return NotFound(new { error = "Valoración no encontrada" });

                var ownershipError = this.ValidatePropietario(valoracion.UsuarioId);
                if (ownershipError != null) 
                    return Forbid("No eres el propietario de la valoracion");

                await _servicio.UpdateValoracion(id, dto.Puntuacion, dto.Comentario);
                return NoContent();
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

        [HttpPost("{id}/like")]
        [Authorize]
        public async Task<IActionResult> DarMeGusta(string id)
        {
            try
            {
                var authError = this.ValidateAuthentication(out var usuarioId);
                if (authError != null) return authError;

                var valoracion = _servicio.Get(id);
                if (valoracion == null)
                    return NotFound(new { error = "Valoración no encontrada" });

                var liked = await _servicio.AccionLike(id, usuarioId);
                var valoracionActualizada = _servicio.Get(id);

                return Ok(new LikeResponseDTO
                {
                    ValoracionId = id,
                    LikesCount = valoracionActualizada.LikesCount,
                    Liked = liked
                });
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
    }
}

