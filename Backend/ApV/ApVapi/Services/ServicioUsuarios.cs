using System.Text;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;
using Microsoft.AspNetCore.Identity;
using Modelo.Usuario;
using Repositorio;
using Dto.Usuario;

namespace Servicio.Usuarios
{
    public interface IServicioUsuarios
    {
        AuthResponseDto Register(string nombre, string email, string password);
        AuthResponseDto Login(string email, string password);
        Usuario Get(string id);
        void Update(string id, string newUsername,string newPassword,string newEmail);
        void AddDescargaToHistorial(string usuarioId, string juegoId);
        Usuario? GetPrimerAdmin();
    }

    public class ServicioUsuarios : IServicioUsuarios
    {
        private readonly IRepositorioUsuarios repositorio;
        private readonly IConfiguration configuration;
        private readonly PasswordHasher<Usuario> hasher = new PasswordHasher<Usuario>();

        public ServicioUsuarios(IRepositorioUsuarios repositorio, IConfiguration configuration)
        {
            this.repositorio = repositorio;
            this.configuration = configuration;
        }

        public AuthResponseDto Register(string nombre, string email, string password)
        {
            var usuarioExistente = repositorio.GetByEmail(email);
            if (usuarioExistente != null)
                throw new InvalidOperationException("El correo ya está registrado");
            
            usuarioExistente = repositorio.GetByNombre(nombre);
            if (usuarioExistente != null)
                throw new InvalidOperationException("El nombre de usuario ya está registrado");
            
            var usuario = new Usuario
            {
                Nombre = nombre,
                Email = email
            };
            usuario.PasswordHash = hasher.HashPassword(usuario, password);
            
            var id = repositorio.Add(usuario);
            usuario.Id = id;

            var token = GenerateJwtToken(usuario);
            
            return new AuthResponseDto
            {
                Token = token,
                UserId = usuario.Id,
                Nombre = usuario.Nombre,
                Email = usuario.Email,
                Role = usuario.Role.ToString()
            };
        }

        public AuthResponseDto Login(string email, string password)
        {
            var usuario = repositorio.GetByEmail(email);
            if (usuario == null)
                throw new UnauthorizedAccessException("Credenciales inválidas");

            var result = hasher.VerifyHashedPassword(usuario, usuario.PasswordHash, password);
            if (result == PasswordVerificationResult.Failed)
                throw new UnauthorizedAccessException("Credenciales inválidas");

            var token = GenerateJwtToken(usuario);
            
            return new AuthResponseDto
            {
                Token = token,
                UserId = usuario.Id,
                Nombre = usuario.Nombre,
                Email = usuario.Email,
                Role = usuario.Role.ToString()
            };
        }
        
        private string GenerateJwtToken(Usuario usuario)
        {
            var key = configuration["Jwt:Key"];
            if (string.IsNullOrWhiteSpace(key))
                throw new InvalidOperationException("JWT key missing in configuration (Jwt:Key).");

            var issuer = configuration["Jwt:Issuer"];
            var audience = configuration["Jwt:Audience"];

            var claims = new[] {
                new Claim(ClaimTypes.NameIdentifier, usuario.Id ?? string.Empty),
                new Claim(ClaimTypes.Name, usuario.Nombre ?? string.Empty),
                new Claim(ClaimTypes.Email, usuario.Email ?? string.Empty),
                new Claim(ClaimTypes.Role, usuario.Role.ToString()),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            };
            var symmetricKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
            var creds = new SigningCredentials(symmetricKey, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                notBefore: DateTime.UtcNow,
                expires: DateTime.UtcNow.AddMinutes(60), 
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        public Usuario Get(string id)
        {
            return repositorio.GetById(id);
        }

        public void Update(string id,string newUsername, string newPassword,string newEmail)
        {
            if (string.IsNullOrWhiteSpace(id))
                throw new ArgumentException("Id no puede estar vacío.", nameof(id));

            var usuario = repositorio.GetById(id);
            if (usuario == null)
                throw new KeyNotFoundException("Usuario no encontrado.");
            if (!string.IsNullOrWhiteSpace(newPassword))
                usuario.PasswordHash = hasher.HashPassword(usuario, newPassword);
            if (!string.IsNullOrWhiteSpace(newUsername))
                usuario.Nombre = newUsername;
            if (!string.IsNullOrWhiteSpace(newEmail))
                usuario.Email = newEmail;
            repositorio.Update(usuario);
        }

        public void AddDescargaToHistorial(string usuarioId, string juegoId)
        {
            if (string.IsNullOrWhiteSpace(usuarioId))
                throw new ArgumentException("usuarioId no puede estar vacío", nameof(usuarioId));
            if (string.IsNullOrWhiteSpace(juegoId))
                throw new ArgumentException("juegoId no puede estar vacío", nameof(juegoId));

            var usuario = repositorio.GetById(usuarioId);
            if (usuario == null)
                throw new KeyNotFoundException("Usuario no encontrado.");

            // Añadir al final (comportamiento de cola FIFO max 10)
            usuario.HistorialDescargas.Add(juegoId);
            if (usuario.HistorialDescargas.Count > 10)
            {
                // Eliminar el más antiguo (primero)
                usuario.HistorialDescargas.RemoveAt(0);
            }

            repositorio.Update(usuario);
        }

        public Usuario? GetPrimerAdmin()
        {
            var users = repositorio.GetAll();
            return users.FirstOrDefault(u => u.Role == UserRole.Admin);
        }
    }
}
