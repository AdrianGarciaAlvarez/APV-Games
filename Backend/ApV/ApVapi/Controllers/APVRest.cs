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

        [HttpPut("{id}")]
        [Authorize]
        public IActionResult ActualizarUsuario([FromBody] ActualizarUsuarioDto dto)
        {
            try
            {
                var usuarioIdToken = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioIdToken))
                    return Unauthorized("No se pudo identificar al usuario");

                if (string.IsNullOrWhiteSpace(dto.Id) || !string.Equals(dto.Id, usuarioIdToken, StringComparison.Ordinal))
                    return Forbid();

                _servicio.Update(dto.Id, dto.Nombre, dto.Password,dto.Email);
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

                
                var usuarioId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized("No se pudo identificar al usuario");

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
                string? coverImageBase64 = null;
                if (!string.IsNullOrEmpty(juego.CoverImageKey))
                {
                    var coverImage = await _servicio.GetCoverImage(juego.CoverImageKey);
                    coverImageBase64 = coverImage != null ? Convert.ToBase64String(coverImage) : null;
                }

                // Obtener imágenes de galería
                var galleryImages = await _servicio.GetGalleryImages(juego.GalleryImageKeys);
                var galleryImagesBase64 = galleryImages.Select(img => Convert.ToBase64String(img)).ToList();

                // Obtener video trailer solo si existe
                string? trailerVideoBase64 = null;
                if (!string.IsNullOrEmpty(juego.TrailerVideoKey))
                {
                    var trailerVideo = await _servicio.GetTrailerVideo(juego.TrailerVideoKey);
                    trailerVideoBase64 = trailerVideo != null ? Convert.ToBase64String(trailerVideo) : null;
                }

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
                    CoverImageKey = string.IsNullOrEmpty(juego.CoverImageKey) ? null : juego.CoverImageKey,
                    CoverImageBase64 = coverImageBase64,
                    GalleryImageKeys = juego.GalleryImageKeys,
                    GalleryImagesBase64 = galleryImagesBase64,
                    TrailerVideoKey = string.IsNullOrEmpty(juego.TrailerVideoKey) ? null : juego.TrailerVideoKey,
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
                var usuarioId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (!string.IsNullOrWhiteSpace(usuarioId))
                {
                    try { _servicioUsuarios.AddDescargaToHistorial(usuarioId, id); }
                    catch { /* no romper descarga por fallo de historial */ }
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

        [HttpPut("{id}/portada")]
        [Authorize]
        public async Task<IActionResult> ActualizarPortada(string id, [FromForm] ActualizarPortadaDto dto)
        {
            try
            {
                var usuarioId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized("No se pudo identificar al usuario");

                if (dto?.Portada == null)
                    return BadRequest("No se recibió la portada");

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
                
                var juegosDto = new List<JuegoDto>();
                foreach (var j in juegos)
                {
                    string? base64Image = null;
                    if (!string.IsNullOrEmpty(j.CoverImageKey))
                    {
                        var coverImage = await _servicio.GetCoverImage(j.CoverImageKey);
                        base64Image = coverImage != null ? Convert.ToBase64String(coverImage) : null;
                    }
                    
                    juegosDto.Add(new JuegoDto
                    {
                        Id = j.Id,
                        GameName = j.GameName,
                        NumeroDescargas = j.NumeroDescargas,
                        ValoracionMedia = Math.Round(_servicioValoraciones.GetPuntuacionMedia(j.Id), 2),
                        CoverImageKey = string.IsNullOrEmpty(j.CoverImageKey) ? null : j.CoverImageKey,
                        CoverImageBase64 = base64Image
                    });
                }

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
                
                var juegosDto = new List<JuegoDto>();
                foreach (var j in juegos)
                {
                    string? base64Image = null;
                    if (!string.IsNullOrEmpty(j.CoverImageKey))
                    {
                        var coverImage = await _servicio.GetCoverImage(j.CoverImageKey);
                        base64Image = coverImage != null ? Convert.ToBase64String(coverImage) : null;
                    }
                    
                    juegosDto.Add(new JuegoDto
                    {
                        Id = j.Id,
                        GameName = j.GameName,
                        NumeroDescargas = j.NumeroDescargas,
                        ValoracionMedia = Math.Round(_servicioValoraciones.GetPuntuacionMedia(j.Id), 2),
                        CoverImageKey = string.IsNullOrEmpty(j.CoverImageKey) ? null : j.CoverImageKey,
                        CoverImageBase64 = base64Image
                    });
                }

                return Ok(juegosDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener juegos mejor valorados");
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpGet("usuario/{userId}")]
        public async Task<ActionResult<List<JuegoDto>>> GetJuegosPorUsuario(string userId)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(userId))
                    return BadRequest("Se requiere el id de usuario");

                var juegos = _servicio.MisJuegos(userId);

                var juegosDto = new List<JuegoDto>();
                foreach (var j in juegos)
                {
                    string? base64Image = null;
                    if (!string.IsNullOrEmpty(j.CoverImageKey))
                    {
                        var coverImage = await _servicio.GetCoverImage(j.CoverImageKey);
                        base64Image = coverImage != null ? Convert.ToBase64String(coverImage) : null;
                    }

                    juegosDto.Add(new JuegoDto
                    {
                        Id = j.Id,
                        GameName = j.GameName,
                        NumeroDescargas = j.NumeroDescargas,
                        ValoracionMedia = Math.Round(_servicioValoraciones.GetPuntuacionMedia(j.Id), 2),
                        CoverImageKey = string.IsNullOrEmpty(j.CoverImageKey) ? null : j.CoverImageKey,
                        CoverImageBase64 = base64Image
                    });
                }

                return Ok(juegosDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener juegos por usuario");
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpGet("historial/{userId}")]
        [Authorize]
        public async Task<ActionResult<List<JuegoDto>>> GetHistorialDescargas(string userId)
        {
            try
            {
                var usuarioIdToken = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioIdToken))
                    return Unauthorized("No se pudo identificar al usuario");

                if (!string.Equals(userId, usuarioIdToken, StringComparison.Ordinal))
                    return Forbid();

                var usuario = _servicioUsuarios.Get(userId);
                if (usuario == null)
                    return NotFound(new { error = "Usuario no encontrado" });

                var historial = usuario.HistorialDescargas ?? new List<string>();
                var idsOrdenados = historial.AsEnumerable().Reverse().ToList();

                var juegosDto = new List<JuegoDto>();
                foreach (var juegoId in idsOrdenados)
                {
                    var juego = _servicio.Get(juegoId);
                    if (juego == null) continue;

                    string? base64Image = null;
                    if (!string.IsNullOrEmpty(juego.CoverImageKey))
                    {
                        var coverImage = await _servicio.GetCoverImage(juego.CoverImageKey);
                        base64Image = coverImage != null ? Convert.ToBase64String(coverImage) : null;
                    }

                    juegosDto.Add(new JuegoDto
                    {
                        Id = juego.Id,
                        GameName = juego.GameName,
                        NumeroDescargas = juego.NumeroDescargas,
                        ValoracionMedia = Math.Round(_servicioValoraciones.GetPuntuacionMedia(juego.Id), 2),
                        CoverImageKey = string.IsNullOrEmpty(juego.CoverImageKey) ? null : juego.CoverImageKey,
                        CoverImageBase64 = base64Image
                    });
                }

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
        public async Task<ActionResult<List<JuegoDto>>> GetMisJuegos(string userId)
        {
            try
            {
                var usuarioIdToken = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioIdToken))
                    return Unauthorized("No se pudo identificar al usuario");

                if (!string.Equals(userId, usuarioIdToken, StringComparison.Ordinal))
                    return Forbid();

                var juegos = _servicio.MisJuegos(userId);
                
                var juegosDto = new List<JuegoDto>();
                foreach (var j in juegos)
                {
                    string? base64Image = null;
                    if (!string.IsNullOrEmpty(j.CoverImageKey))
                    {
                        var coverImage = await _servicio.GetCoverImage(j.CoverImageKey);
                        base64Image = coverImage != null ? Convert.ToBase64String(coverImage) : null;
                    }
                    
                    juegosDto.Add(new JuegoDto
                    {
                        Id = j.Id,
                        GameName = j.GameName,
                        NumeroDescargas = j.NumeroDescargas,
                        ValoracionMedia = Math.Round(_servicioValoraciones.GetPuntuacionMedia(j.Id), 2),
                        CoverImageKey = string.IsNullOrEmpty(j.CoverImageKey) ? null : j.CoverImageKey,
                        CoverImageBase64 = base64Image
                    });
                }

                return Ok(juegosDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener mis juegos");
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpPost("buscar")]
        public async Task<ActionResult<ResultadoBusquedaDto>> BuscarJuegos([FromBody] BusquedaJuegosDto filtros)
        {
            try
            {
                var (juegos, total) = _servicio.BuscarJuegos(filtros);

                var juegosDto = new List<JuegoDto>();
                foreach (var j in juegos)
                {
                    string? base64Image = null;
                    if (!string.IsNullOrEmpty(j.CoverImageKey))
                    {
                        var coverImage = await _servicio.GetCoverImage(j.CoverImageKey);
                        base64Image = coverImage != null ? Convert.ToBase64String(coverImage) : null;
                    }

                    juegosDto.Add(new JuegoDto
                    {
                        Id = j.Id,
                        GameName = j.GameName,
                        NumeroDescargas = j.NumeroDescargas,
                        ValoracionMedia = Math.Round(_servicioValoraciones.GetPuntuacionMedia(j.Id), 2),
                        CoverImageKey = string.IsNullOrEmpty(j.CoverImageKey) ? null : j.CoverImageKey,
                        CoverImageBase64 = base64Image
                    });
                }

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
                var usuarioIdToken = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioIdToken))
                    return Unauthorized("No se pudo identificar al usuario");

                if (!string.Equals(dto.UsuarioId, usuarioIdToken, StringComparison.Ordinal))
                    return Forbid();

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
            if (valoracion == null) return NotFound();
            var usuario = _servicioUsuarios.Get(valoracion.UsuarioId);
            var currentUserId = User?.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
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
            var currentUserId = User?.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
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
                var usuarioId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized("No se pudo identificar al usuario");

                var valoracion = _servicio.Get(id);
                if (valoracion == null)
                    return NotFound(new { error = "Valoración no encontrada" });

                if (!string.Equals(valoracion.UsuarioId, usuarioId, StringComparison.Ordinal))
                    return Forbid();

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
                var usuarioId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized("No se pudo identificar al usuario");

                var valoracion = _servicio.Get(id);
                if (valoracion == null)
                    return NotFound(new { error = "Valoración no encontrada" });

                if (!string.Equals(valoracion.UsuarioId, usuarioId, StringComparison.Ordinal))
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
                var usuarioId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized("No se pudo identificar al usuario");

                var valoracionAntes = _servicio.Get(id);
                if (valoracionAntes == null)
                    return NotFound(new { error = "Valoración no encontrada" });

                var liked = await _servicio.AccionLike(id, usuarioId);
                var valoracionDespues = _servicio.Get(id);

                return Ok(new LikeResponseDTO
                {
                    ValoracionId = id,
                    LikesCount = valoracionDespues.LikesCount,
                    Liked = liked,
                   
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

