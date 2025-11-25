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
        AuthResponseDto Register(RegisterDto dto);
        AuthResponseDto Login(LoginDto dto);
        Usuario Get(string id);
        void UpdatePassword(string id, string newPassword);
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

        public AuthResponseDto Register(RegisterDto dto)
        {
            
            var usuarioExistente = repositorio.GetByEmail(dto.Email);
            if (usuarioExistente != null)
                throw new InvalidOperationException("El correo ya está registrado");
            usuarioExistente = repositorio.GetByNombre(dto.Nombre);
             if (usuarioExistente != null)
                throw new InvalidOperationException("El nombre de usuario ya está registrado");
            var usuario = new Usuario
            {
                Nombre = dto.Nombre,
                Email = dto.Email
            };
            usuario.PasswordHash = hasher.HashPassword(usuario, dto.Password);
            
            var id = repositorio.Add(usuario);
            usuario.Id = id;

            var token = GenerateJwtToken(usuario);
            
            return new AuthResponseDto
            {
                Token = token,
                UserId = usuario.Id,
                Nombre = usuario.Nombre,
                Email = usuario.Email
            };
        }

        public AuthResponseDto Login(LoginDto dto)
        {
            var usuario = repositorio.GetByEmail(dto.Email);
            if (usuario == null)
                throw new UnauthorizedAccessException("Credenciales inválidas");

            var result = hasher.VerifyHashedPassword(usuario, usuario.PasswordHash, dto.Password);
            if (result == PasswordVerificationResult.Failed)
                throw new UnauthorizedAccessException("Credenciales inválidas");

            var token = GenerateJwtToken(usuario);
            
            return new AuthResponseDto
            {
                Token = token,
                UserId = usuario.Id,
                Nombre = usuario.Nombre,
                Email = usuario.Email
            };
        }
        private string GenerateJwtToken(Usuario usuario)
        {
            var key = configuration["Jwt:Key"];
            if (string.IsNullOrWhiteSpace(key))
                throw new InvalidOperationException("JWT key missing in configuration (Jwt:Key).");

            var issuer = configuration["Jwt:Issuer"];
            var audience = configuration["Jwt:Audience"];

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, usuario.Id ?? string.Empty),
                new Claim(ClaimTypes.Name, usuario.Nombre ?? string.Empty),
                new Claim(ClaimTypes.Email, usuario.Email ?? string.Empty)
            };

            var symmetricKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
            var creds = new SigningCredentials(symmetricKey, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: DateTime.UtcNow.AddDays(7),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        public Usuario Get(string id)
        {
            return repositorio.GetById(id);
        }

        public void UpdatePassword(string id, string newPassword)
        {
            if (string.IsNullOrWhiteSpace(id))
                throw new ArgumentException("Id no puede estar vacío.", nameof(id));

            if (string.IsNullOrWhiteSpace(newPassword))
                throw new ArgumentException("La nueva contraseña no puede estar vacía.", nameof(newPassword));

            var usuario = repositorio.GetById(id);
            if (usuario == null)
                throw new KeyNotFoundException("Usuario no encontrado.");

            usuario.PasswordHash = hasher.HashPassword(usuario, newPassword);
            repositorio.Update(usuario);
        }
    }
}
