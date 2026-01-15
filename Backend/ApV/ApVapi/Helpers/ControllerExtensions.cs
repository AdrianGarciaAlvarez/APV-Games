using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace APV.Helpers
{
   
    public static class ControllerExtensions
    {
       
        public static string? GetCurrentUserId(this ControllerBase controller)
        {
            return controller.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        }

       
        public static IActionResult? ValidateAuthentication(this ControllerBase controller, out string userId)
        {
            userId = controller.GetCurrentUserId() ?? string.Empty;
            
            if (string.IsNullOrEmpty(userId))
                return controller.Unauthorized(new { error = "No se pudo identificar al usuario" });
            
            return null;
        }

       
        public static IActionResult? ValidatePropietario(this ControllerBase controller, string resourceOwnerId)
        {
            var currentUserId = controller.GetCurrentUserId();
            
            if (string.IsNullOrEmpty(currentUserId) || !string.Equals(currentUserId, resourceOwnerId, StringComparison.Ordinal))
                return controller.Unauthorized(new { error = "No eres el propietario del recurso" });
            
            return null;
        }
    }
}
