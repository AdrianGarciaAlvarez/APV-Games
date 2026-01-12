using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Servicio.Reportes;
using Servicio.Notificaciones;
using Servicio.Usuarios;
using Servicio.Juegos;
using Dto.Reporte;
using Dto.Notificacion;
using Modelo.Reporte;
using Modelo.Usuario;
using System.Security.Claims;

namespace APV.Controladores
{
    /// <summary>
    /// Controlador para gestionar reportes de videojuegos
    /// Permite a usuarios autenticados reportar contenido inapropiado, copyrights, bugs, etc.
    /// </summary>
    [Route("api/reportes")]
    [ApiController]
    [Authorize]
    public class ControladorReportes : ControllerBase
    {
        private readonly IServicioReportes _servicioReportes;
        private readonly IServicioUsuarios _servicioUsuarios;
        private readonly IServicioJuegos _servicioJuegos;
        private readonly ILogger<ControladorReportes> _logger;

        public ControladorReportes(
            IServicioReportes servicioReportes,
            IServicioUsuarios servicioUsuarios,
            IServicioJuegos servicioJuegos,
            ILogger<ControladorReportes> logger)
        {
            _servicioReportes = servicioReportes;
            _servicioUsuarios = servicioUsuarios;
            _servicioJuegos = servicioJuegos;
            _logger = logger;
        }

        /// <summary>
        /// Crea un nuevo reporte para un videojuego
        /// </summary>
        /// <param name="dto">Datos del reporte (gameId, reason, description)</param>
        /// <returns>201 Created con ID del reporte</returns>
        [HttpPost]
        public IActionResult CreateReport([FromBody] CreateReportDto dto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                var usuarioId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized(new { error = "No se pudo identificar al usuario" });

                try
                {
                    // Convertir string reason a modelo usando la función estática
                    var reason = ReportReasonExtensions.Parse(dto.Reason);

                    var reportId = _servicioReportes.CreateReport(
                        dto.GameId,
                        usuarioId,
                        reason,
                        dto.Description
                    );

                    _logger.LogInformation($"User {usuarioId} reported game {dto.GameId}");

                    return CreatedAtAction(nameof(GetReport), new { id = reportId }, new { id = reportId });
                }
                catch (ArgumentException ex)
                {
                    return BadRequest(new { error = ex.Message });
                }
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { error = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { error = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating report");
                return StatusCode(500, new { error = "Error al crear el reporte" });
            }
        }

        /// <summary>
        /// Obtiene un reporte específico por ID
        /// </summary>
        [HttpGet("{id}")]
        public IActionResult GetReport(string id)
        {
            try
            {
                var report = _servicioReportes.GetReportById(id);
                if (report == null)
                    return NotFound(new { error = "Reporte no encontrado" });

                var usuario = _servicioUsuarios.Get(report.UserId);
                var juego = _servicioJuegos.Get(report.GameId);

                var dto = MapReportToDetailDto(report, usuario?.Nombre, juego?.GameName);
                return Ok(dto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting report");
                return StatusCode(500, new { error = "Error al obtener el reporte" });
            }
        }

        /// <summary>
        /// Obtiene todos los reportes de un juego por su ID
        /// </summary>
        [HttpGet("juego/{gameId}")]
        public IActionResult GetReportsByGame(string gameId)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(gameId))
                    return BadRequest(new { error = "El ID del juego es requerido" });

                var juego = _servicioJuegos.Get(gameId);
                if (juego == null)
                    return NotFound(new { error = "Juego no encontrado" });

                var reports = _servicioReportes.GetGameReports(gameId);
                var dtos = reports.Select(r =>
                {
                    var usuario = _servicioUsuarios.Get(r.UserId);
                    return new GameReportDto
                    {
                        Id = r.Id,
                        GameId = r.GameId,
                        GameName = juego.GameName,
                        UserId = r.UserId,
                        UserName = usuario?.Nombre ?? "Desconocido",
                        Reason = r.Reason.ToString(),
                        Status = r.Status.ToString(),
                        Description = r.Description,
                        CreatedAt = r.CreatedAt
                    };
                }).ToList();

                return Ok(dtos);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting game reports");
                return StatusCode(500, new { error = "Error al obtener los reportes del juego" });
            }
        }

        /// <summary>
        /// Obtiene los reportes del usuario autenticado
        /// </summary>
        [HttpGet("mis-reportes")]
        public IActionResult GetMyReports()
        {
            try
            {
                var usuarioId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized(new { error = "No se pudo identificar al usuario" });

                var reports = _servicioReportes.GetUserReports(usuarioId);
                var dtos = reports.Select(r =>
                {
                    var juego = _servicioJuegos.Get(r.GameId);
                    return new MyReportsDto
                    {
                        Id = r.Id,
                        GameId = r.GameId,
                        GameName = juego?.GameName ?? "Desconocido",
                        Reason = r.Reason.ToString(),
                        Status = r.Status.ToString(),
                        CreatedAt = r.CreatedAt
                    };
                }).ToList();

                return Ok(dtos);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting user reports");
                return StatusCode(500, new { error = "Error al obtener tus reportes" });
            }
        }

        /// <summary>
        /// Mapea un Report a ReportDetailDto
        /// </summary>
        private ReportDetailDto MapReportToDetailDto(Report report, string? userName, string? gameName)
        {
            return new ReportDetailDto
            {
                Id = report.Id,
                GameId = report.GameId,
                GameName = gameName ?? "Desconocido",
                UserId = report.UserId,
                UserName = userName ?? "Desconocido",
                Reason = report.Reason.ToString(),
                Description = report.Description,
                Status = report.Status.ToString(),
                CreatedAt = report.CreatedAt,
                UpdatedAt = report.UpdatedAt
            };
        }
    }

    /// <summary>
    /// Controlador administrativo para gestionar reportes y eliminar contenido
    /// Solo accesible por administradores del sistema
    /// </summary>
    [Route("api/admin")]
    [ApiController]
    [Authorize]
    public class ControladorAdmin : ControllerBase
    {
        private readonly IServicioReportes _servicioReportes;
        private readonly IServicioNotificaciones _servicioNotificaciones;
        private readonly IServicioJuegos _servicioJuegos;
        private readonly IServicioUsuarios _servicioUsuarios;
        private readonly ILogger<ControladorAdmin> _logger;

        public ControladorAdmin(
            IServicioReportes servicioReportes,
            IServicioNotificaciones servicioNotificaciones,
            IServicioJuegos servicioJuegos,
            IServicioUsuarios servicioUsuarios,
            ILogger<ControladorAdmin> logger)
        {
            _servicioReportes = servicioReportes;
            _servicioNotificaciones = servicioNotificaciones;
            _servicioJuegos = servicioJuegos;
            _servicioUsuarios = servicioUsuarios;
            _logger = logger;
        }

        /// <summary>
        /// Valida que el usuario sea administrador
        /// </summary>
        private IActionResult? ValidateAdmin()
        {
            var usuario = GetCurrentUser();
            if (usuario == null || usuario.Role != UserRole.Admin)
                return Forbid("Solo los administradores pueden acceder a este recurso");
            return null;
        }

        /// <summary>
        /// Obtiene el usuario actual desde el token JWT
        /// </summary>
        private Usuario? GetCurrentUser()
        {
            var usuarioId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(usuarioId))
                return null;
            return _servicioUsuarios.Get(usuarioId);
        }

        /// <summary>
        /// Obtiene notificaciones pendientes del administrador autenticado
        /// </summary>
        [HttpGet("notificaciones")]
        public IActionResult GetNotifications()
        {
            try
            {
                var adminCheck = ValidateAdmin();
                if (adminCheck != null) return adminCheck;

                var usuarioId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized(new { error = "No se pudo identificar al usuario" });

                var notifications = _servicioNotificaciones.GetPendingNotifications(usuarioId);

                var dtos = notifications.Select(n => MapNotificationToDto(n)).ToList();
                return Ok(dtos);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting notifications");
                return StatusCode(500, new { error = "Error al obtener notificaciones" });
            }
        }

        /// <summary>
        /// Obtiene notificaciones leídas del administrador autenticado
        /// </summary>
        [HttpGet("notificaciones/leidas")]
        public IActionResult GetReadNotifications()
        {
            try
            {
                var adminCheck = ValidateAdmin();
                if (adminCheck != null) return adminCheck;

                var usuarioId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized(new { error = "No se pudo identificar al usuario" });

                var notifications = _servicioNotificaciones.GetReadNotifications(usuarioId);

                var dtos = notifications.Select(n => MapNotificationToDto(n)).ToList();
                return Ok(dtos);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting read notifications");
                return StatusCode(500, new { error = "Error al obtener notificaciones leídas" });
            }
        }

        /// <summary>
        /// Obtiene notificaciones resueltas del administrador autenticado
        /// </summary>
        [HttpGet("notificaciones/resueltas")]
        public IActionResult GetResolvedNotifications()
        {
            try
            {
                var adminCheck = ValidateAdmin();
                if (adminCheck != null) return adminCheck;

                var usuarioId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized(new { error = "No se pudo identificar al usuario" });

                var notifications = _servicioNotificaciones.GetResolvedNotifications(usuarioId);

                var dtos = notifications.Select(n => MapNotificationToDto(n)).ToList();
                return Ok(dtos);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting resolved notifications");
                return StatusCode(500, new { error = "Error al obtener notificaciones resueltas" });
            }
        }

        /// <summary>
        /// Obtiene el detalle de una notificación específica
        /// </summary>
        [HttpGet("notificaciones/{id}")]
        public IActionResult GetNotificationDetail(string id)
        {
            try
            {
                var adminCheck = ValidateAdmin();
                if (adminCheck != null) return adminCheck;

                var notification = _servicioNotificaciones.GetNotificationById(id);
                if (notification == null)
                    return NotFound(new { error = "Notificación no encontrada" });

                var game = _servicioJuegos.Get(notification.GameId);
                var gameOwner = _servicioUsuarios.Get(notification.GameOwnerId);

                // Obtener reportes detallados
                var reports = notification.ReportIds
                    .Select(rid => _servicioReportes.GetReportById(rid))
                    .Where(r => r != null)
                    .Select(r => MapReportToSummaryDto(r!))
                    .ToList();

                var dto = new NotificationDetailDto
                {
                    Id = notification.Id,
                    GameId = notification.GameId,
                    GameName = game?.GameName ?? "Desconocido",
                    GameOwnerId = notification.GameOwnerId,
                    GameOwnerName = gameOwner?.Nombre ?? "Desconocido",
                    GameOwnerEmail = gameOwner?.Email ?? string.Empty,
                    ReportCount = notification.ReportCount,
                    Status = notification.Status.ToString(),
                    Reports = reports,
                    CreatedAt = notification.CreatedAt,
                    ResolvedAt = notification.ResolvedAt
                };

                return Ok(dto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting notification detail");
                return StatusCode(500, new { error = "Error al obtener detalle de notificación" });
            }
        }

        /// <summary>
        /// Marca una notificación como leída
        /// </summary>
        [HttpPatch("notificaciones/{id}/marcar-leida")]
        public IActionResult MarkNotificationAsRead(string id)
        {
            try
            {
                var adminCheck = ValidateAdmin();
                if (adminCheck != null) return adminCheck;

                _servicioNotificaciones.MarkAsRead(id);
                _logger.LogInformation($"Admin marked notification {id} as read");
                return NoContent();
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error marking notification as read");
                return StatusCode(500, new { error = "Error al marcar notificación como leída" });
            }
        }

        /// <summary>
        /// Desestima una notificación sin eliminar el juego
        /// Marca la notificación como resuelta y los reportes asociados como revisados
        /// </summary>
        [HttpPatch("notificaciones/{id}/desestimar")]
        public IActionResult DismissNotification(string id)
        {
            try
            {
                var adminCheck = ValidateAdmin();
                if (adminCheck != null) return adminCheck;

                var notification = _servicioNotificaciones.GetNotificationById(id);
                if (notification == null)
                    return NotFound(new { error = "Notificación no encontrada" });

                // Marcar todos los reportes asociados como revisados
                foreach (var reportId in notification.ReportIds)
                {
                    try
                    {
                        _servicioReportes.UpdateReportStatus(reportId, ReportStatus.Revisado);
                    }
                    catch (Exception ex)
                    {
                        _logger.LogWarning(ex, $"Error updating report {reportId} status");
                    }
                }

                // Marcar la notificación como resuelta
                _servicioNotificaciones.MarkAsResolved(id);

                _logger.LogInformation($"Admin dismissed notification {id} without deleting the game");

                return Ok(new { message = "Notificación desestimada correctamente" });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error dismissing notification");
                return StatusCode(500, new { error = "Error al desestimar la notificación" });
            }
        }

        /// <summary>
        /// Cambia el estado de un reporte
        /// </summary>
        [HttpPatch("reportes/{id}")]
        public IActionResult UpdateReportStatus(string id, [FromBody] UpdateReportStatusDto dto)
        {
            try
            {
                var adminCheck = ValidateAdmin();
                if (adminCheck != null) return adminCheck;

                try
                {
                    var newStatus = ReportStatusExtensions.Parse(dto.Status);
                    _servicioReportes.UpdateReportStatus(id, newStatus);
                    _logger.LogInformation($"Admin updated report {id} status to {newStatus}");

                    return NoContent();
                }
                catch (ArgumentException ex)
                {
                    return BadRequest(new { error = ex.Message });
                }
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating report status");
                return StatusCode(500, new { error = "Error al actualizar estado del reporte" });
            }
        }

        /// <summary>
        /// Elimina un juego reportado
        /// </summary>
        [HttpDelete("juegos/{gameId}")]
        public IActionResult DeleteReportedGame(string gameId)
        {
            try
            {
                var adminCheck = ValidateAdmin();
                if (adminCheck != null) return adminCheck;

                var game = _servicioJuegos.Get(gameId);
                if (game == null)
                    return NotFound(new { error = "Juego no encontrado" });

                // Verificar que tiene reportes activos
                var activeReports = _servicioReportes.GetActiveReportsByGameId(gameId);
                if (activeReports.Count == 0)
                    return BadRequest(new { error = "Solo se pueden eliminar juegos con reportes activos" });

                // Eliminar el juego
                _servicioJuegos.Remove(gameId);

                // Marcar reportes como revisados
                foreach (var report in activeReports)
                {
                    _servicioReportes.UpdateReportStatus(report.Id, ReportStatus.Revisado);
                }

                // Marcar notificación como resuelta
                var notificationId = GetNotificationIdByGameId(gameId);
                if (!string.IsNullOrEmpty(notificationId))
                {
                    var notification = _servicioNotificaciones.GetNotificationById(notificationId);
                    if (notification != null)
                    {
                        _servicioNotificaciones.MarkAsResolved(notification.Id);
                    }
                }

                _logger.LogWarning($"Admin deleted game {gameId} due to reports. Owner: {game.UserId}");

                return Ok(new { message = "Juego eliminado correctamente", gameId = gameId });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting reported game");
                return StatusCode(500, new { error = "Error al eliminar el juego" });
            }
        }

        /// <summary>
        /// Obtiene estadísticas de reportes
        /// </summary>
        [HttpGet("estadisticas")]
        public IActionResult GetReportsStatistics()
        {
            try
            {
                var adminCheck = ValidateAdmin();
                if (adminCheck != null) return adminCheck;

                var usuarioId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(usuarioId))
                    return Unauthorized(new { error = "No se pudo identificar al usuario" });

                var pendingNotifications = _servicioNotificaciones.GetPendingNotifications(usuarioId);
                var allNotifications = _servicioNotificaciones.GetNotificationsByAdmin(usuarioId);

                var stats = new
                {
                    TotalNotifications = allNotifications.Count,
                    PendingNotifications = pendingNotifications.Count,
                    ResolvedNotifications = allNotifications.Count(n => n.Status == Modelo.Notificacion.NotificationStatus.Resuelta),
                    ReadNotifications = allNotifications.Count(n => n.Status == Modelo.Notificacion.NotificationStatus.Leida),
                    NewNotifications = pendingNotifications.Count
                };

                return Ok(stats);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting statistics");
                return StatusCode(500, new { error = "Error al obtener estadísticas" });
            }
        }

        /// <summary>
        /// Obtiene el ID de una notificación por gameId
        /// Nota: En una implementación real, podrías mejorar esto con un método en el repositorio
        /// </summary>
        private string? GetNotificationIdByGameId(string gameId)
        {
            // Este es un helper simple - en un caso real, mejorarías esto
            var allNotifications = _servicioNotificaciones.GetNotificationsByStatus(Modelo.Notificacion.NotificationStatus.Nueva);
            return allNotifications.FirstOrDefault(n => n.GameId == gameId)?.Id;
        }

        /// <summary>
        /// Mapea una Notification a NotificationDto
        /// </summary>
        private NotificationDto MapNotificationToDto(Modelo.Notificacion.Notification n)
        {
            var game = _servicioJuegos.Get(n.GameId);
            var gameOwner = _servicioUsuarios.Get(n.GameOwnerId);
            var unreviewedCount = _servicioNotificaciones.GetUnreviewedReportCount(n.Id);

            return new NotificationDto
            {
                Id = n.Id,
                GameId = n.GameId,
                GameName = game?.GameName ?? "Desconocido",
                GameOwnerId = n.GameOwnerId,
                GameOwnerName = gameOwner?.Nombre ?? "Desconocido",
                ReportCount = n.ReportCount,
                Status = n.Status.ToString(),
                UnreviewedReportsCount = unreviewedCount,
                CreatedAt = n.CreatedAt,
                ResolvedAt = n.ResolvedAt
            };
        }

        /// <summary>
        /// Mapea un Report a ReportSummaryDto
        /// </summary>
        private ReportSummaryDto MapReportToSummaryDto(Report r)
        {
            var usuario = _servicioUsuarios.Get(r.UserId);
            return new ReportSummaryDto
            {
                Id = r.Id,
                UserId = r.UserId,
                UserName = usuario?.Nombre ?? "Desconocido",
                Reason = r.Reason.ToString(),
                Description = r.Description,
                Status = r.Status.ToString(),
                CreatedAt = r.CreatedAt
            };
        }
    }
}
