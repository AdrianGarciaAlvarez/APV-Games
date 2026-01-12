using Modelo.Reporte;
using Modelo.Notificacion;
using RepositorioReporte;
using RepositorioNotificacion;
using Repositorio;
using Modelo.GameFile;
using Modelo.Usuario;
using Dto.Reporte;

namespace Servicio.Reportes
{
    public interface IServicioReportes
    {
        
        string CreateReport(string gameId, string userId, ReportReason reason, string description);

        List<Report> GetUserReports(string userId);

        
        List<Report> GetGameReports(string gameId);

       
        Report? GetReportById(string id);

        
        void UpdateReportStatus(string reportId, ReportStatus newStatus);

       
        int GetReportCountByGameId(string gameId);

       
        List<Report> GetActiveReportsByGameId(string gameId);
    }

    public class ServicioReportes : IServicioReportes
    {
        private readonly IRepositorioReportes _repositorioReportes;
        private readonly IRepositorioNotificaciones _repositorioNotificaciones;
        private readonly IRepositorioJuegos _repositorioJuegos;
        private readonly IRepositorioUsuarios _repositorioUsuarios;
        private readonly IConfiguration _configuration;
        private readonly int _reportThreshold;

        public ServicioReportes(
            IRepositorioReportes repositorioReportes,
            IRepositorioNotificaciones repositorioNotificaciones,
            IRepositorioJuegos repositorioJuegos,
            IRepositorioUsuarios repositorioUsuarios,
            IConfiguration configuration)
        {
            _repositorioReportes = repositorioReportes;
            _repositorioNotificaciones = repositorioNotificaciones;
            _repositorioJuegos = repositorioJuegos;
            _repositorioUsuarios = repositorioUsuarios;
            _configuration = configuration;
            _reportThreshold = configuration.GetValue<int>("Reports:ThresholdForNotification", 5);
        }

                public string CreateReport(string gameId, string userId, ReportReason reason, string description)
        {
            if (string.IsNullOrWhiteSpace(gameId))
                throw new ArgumentException("El ID del juego es requerido", nameof(gameId));
            
            if (string.IsNullOrWhiteSpace(userId))
                throw new ArgumentException("El ID del usuario es requerido", nameof(userId));
            
            if (string.IsNullOrWhiteSpace(description))
                throw new ArgumentException("La descripción es requerida", nameof(description));

            // Validar que el juego exista
            var game = _repositorioJuegos.GetById(gameId);
            if (game == null)
                throw new KeyNotFoundException($"No se encontró el juego con ID {gameId}");

            // Validar que el usuario no haya reportado este juego en la última semana
            var existingReport = _repositorioReportes.GetByGameAndUser(gameId, userId);
            if (existingReport != null)
            {
                var diasDesdeReporte = (DateTime.UtcNow - existingReport.CreatedAt).TotalDays;
                if (diasDesdeReporte < 7)
                {
                    var diasRestantes = Math.Ceiling(7 - diasDesdeReporte);
                    throw new InvalidOperationException($"Ya has reportado este juego. Podrás reportarlo nuevamente en {diasRestantes} día(s)");
                }
            }

            // Crear el reporte
            var report = new Report
            {
                GameId = gameId,
                UserId = userId,
                Reason = reason,
                Description = description,
                Status = ReportStatus.Pendiente,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            var reportId = _repositorioReportes.Add(report);

            // Obtener el conteo de reportes para este juego
            var totalReports = _repositorioReportes.GetReportCountByGameId(gameId);

            // Si se alcanza el umbral, actualizar estado de reportes y crear notificación
            if (totalReports >= _reportThreshold)
            {
                var admin = GetPrimerAdmin();
                if (admin != null)
                {
                    // Cambiar estado de todos los reportes a "Activo" antes de crear la notificación
                    var gameReports = _repositorioReportes.GetByGameId(gameId);
                    foreach (var r in gameReports)
                    {
                        if (r.Status == ReportStatus.Pendiente)
                        {
                            r.Status = ReportStatus.Activo;
                            _repositorioReportes.Update(r);
                        }
                    }

                    // Crear la notificación con los IDs de reportes ya activos
                    CreateNotification(gameId, admin.Id, totalReports);
                }
            }

            return reportId;
        }

        public List<Report> GetUserReports(string userId)
        {
            if (string.IsNullOrWhiteSpace(userId))
                throw new ArgumentException("El ID del usuario es requerido", nameof(userId));

            return _repositorioReportes.GetByUserId(userId);
        }

        public List<Report> GetGameReports(string gameId)
        {
            if (string.IsNullOrWhiteSpace(gameId))
                throw new ArgumentException("El ID del juego es requerido", nameof(gameId));

            return _repositorioReportes.GetByGameId(gameId);
        }

        public Report? GetReportById(string id)
        {
            if (string.IsNullOrWhiteSpace(id))
                throw new ArgumentException("El ID del reporte es requerido", nameof(id));

            return _repositorioReportes.GetById(id);
        }

        public void UpdateReportStatus(string reportId, ReportStatus newStatus)
        {
            if (string.IsNullOrWhiteSpace(reportId))
                throw new ArgumentException("El ID del reporte es requerido", nameof(reportId));

            var report = _repositorioReportes.GetById(reportId);
            if (report == null)
                throw new KeyNotFoundException($"No se encontró el reporte con ID {reportId}");

            report.Status = newStatus;
            report.UpdatedAt = DateTime.UtcNow;
            _repositorioReportes.Update(report);
        }

        public int GetReportCountByGameId(string gameId)
        {
            if (string.IsNullOrWhiteSpace(gameId))
                throw new ArgumentException("El ID del juego es requerido", nameof(gameId));

            return _repositorioReportes.GetReportCountByGameId(gameId);
        }

        public List<Report> GetActiveReportsByGameId(string gameId)
        {
            if (string.IsNullOrWhiteSpace(gameId))
                throw new ArgumentException("El ID del juego es requerido", nameof(gameId));

            return _repositorioReportes.GetByGameIdAndStatus(gameId, ReportStatus.Activo);
        }

        
        private void CreateNotification(string gameId, string adminId, int reportCount)
        {
            // Verificar si ya existe notificación para este juego
            var existingNotification = _repositorioNotificaciones.GetByGameId(gameId);
            if (existingNotification != null)
            {
                // Si la notificación está resuelta, crear una nueva notificación
                if (existingNotification.Status == NotificationStatus.Resuelta)
                {
                    var game = _repositorioJuegos.GetById(gameId);
                    if (game == null) return;

                    var reports = _repositorioReportes.GetByGameIdAndStatus(gameId, ReportStatus.Activo);
                    var reportIds = reports.Select(r => r.Id).ToList();

                    var newNotification = new Notification
                    {
                        GameId = gameId,
                        AdminId = adminId,
                        ReportCount = reportCount,
                        GameName = game.GameName,
                        GameOwnerId = game.UserId,
                        ReportIds = reportIds,
                        Status = NotificationStatus.Nueva,
                        CreatedAt = DateTime.UtcNow,
                        UpdatedAt = DateTime.UtcNow
                    };

                    _repositorioNotificaciones.Add(newNotification);
                    return;
                }

                // Si la notificación NO está resuelta, actualizarla
                var currentActiveReports = _repositorioReportes.GetByGameIdAndStatus(gameId, ReportStatus.Activo);
                existingNotification.ReportIds = currentActiveReports.Select(r => r.Id).ToList();
                existingNotification.ReportCount = reportCount;
                existingNotification.UpdatedAt = DateTime.UtcNow;
                _repositorioNotificaciones.Update(existingNotification);
                return;
            }

            // Si no existe notificación, crear una nueva
            {
                var game = _repositorioJuegos.GetById(gameId);
                if (game == null) return;

                var reports = _repositorioReportes.GetByGameIdAndStatus(gameId, ReportStatus.Activo);
                var reportIds = reports.Select(r => r.Id).ToList();

                var notification = new Notification
                {
                    GameId = gameId,
                    AdminId = adminId,
                    ReportCount = reportCount,
                    GameName = game.GameName,
                    GameOwnerId = game.UserId,
                    ReportIds = reportIds,
                    Status = NotificationStatus.Nueva,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                _repositorioNotificaciones.Add(notification);
            }
        }

       
        private Usuario? GetPrimerAdmin()
        {
            var users = _repositorioUsuarios.GetAll();
            return users.FirstOrDefault(u => u.Role == Modelo.Usuario.UserRole.Admin);
        }
    }
}
