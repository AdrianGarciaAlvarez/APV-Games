using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace APV.Helpers
{
    /// <summary>
    /// Extensiones para controladores que proporcionan métodos de utilidad comunes
    /// </summary>
    public static class ControllerExtensions
    {
        /// <summary>
        /// Obtiene el ID del usuario autenticado desde el token JWT
        /// </summary>
        /// <param name="controller">El controlador actual</param>
        /// <returns>El ID del usuario o null si no está autenticado</returns>
        public static string? GetCurrentUserId(this ControllerBase controller)
        {
            return controller.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        }

        /// <summary>
        /// Valida que el usuario esté autenticado y retorna su ID
        /// </summary>
        /// <param name="controller">El controlador actual</param>
        /// <param name="userId">ID del usuario si está autenticado</param>
        /// <returns>UnauthorizedObjectResult si no está autenticado, null si todo está bien</returns>
        public static IActionResult? ValidateAuthentication(this ControllerBase controller, out string userId)
        {
            userId = controller.GetCurrentUserId() ?? string.Empty;
            
            if (string.IsNullOrEmpty(userId))
                return controller.Unauthorized(new { error = "No se pudo identificar al usuario" });
            
            return null;
        }

        /// <summary>
        /// Valida que el usuario autenticado sea el propietario del recurso
        /// </summary>
        /// <param name="controller">El controlador actual</param>
        /// <param name="resourceOwnerId">ID del propietario del recurso</param>
        /// <returns>ForbidResult si no es el propietario, null si todo está bien</returns>
        public static IActionResult? ValidateOwnership(this ControllerBase controller, string resourceOwnerId)
        {
            var currentUserId = controller.GetCurrentUserId();
            
            if (string.IsNullOrEmpty(currentUserId) || !string.Equals(currentUserId, resourceOwnerId, StringComparison.Ordinal))
                return controller.Forbid();
            
            return null;
        }
    }
}
