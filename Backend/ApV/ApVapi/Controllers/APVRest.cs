using Microsoft.AspNetCore.Mvc;
using Servicio.Usuarios;
using Servicio.Juegos;
using Modelo.Usuario;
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
        public ActionResult<Usuario> CrearUsuario([FromBody]Usuario usuario)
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
}

