using Microsoft.AspNetCore.Mvc;
using Servicio.Usuarios;
using Servicio.Juegos;
using Modelo.Usuario;
using Modelo.GameFile;
using Dto.subida;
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
        public ActionResult<Usuario> CrearUsuario([FromBody] Usuario usuario)
        {
            string id = _servicio.Create(usuario);
            return CreatedAtRoute("getUsuario", new { id = usuario.Id }, usuario);
        }
        [HttpGet("{id}", Name = "getUsuario")]
        public ActionResult<Usuario> getUsuario(string id)
        {
            var usuario = _servicio.Get(id);
            if (usuario == null)
                return NotFound();

            return Ok(usuario);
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
        [RequestFormLimits(MultipartBodyLengthLimit = 500L * 1024 * 1024)]
        [RequestSizeLimit(500L * 1024 * 1024)]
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

                var gameFile = await _servicio.SubirJuego(
                    dto.Archivo.OpenReadStream(),
                    dto.Archivo.FileName,
                    dto.Descripcion,
                    dto.NombreJuego,
                    dto.NombreUsuario,
                    dto.Version,
                    dto.Categorias
                );

                return Ok(gameFile);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al subir juego");
                return StatusCode(500, new { error = ex.Message, stackTrace = ex.StackTrace });
            }
        }
    }
    
}

