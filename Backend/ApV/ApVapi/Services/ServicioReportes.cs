using Modelo.Reporte;
using RepositorioReporte;
using Servicio.Notificaciones;
using Servicio.Juegos;
using Servicio.Usuarios;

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

        List<Report> GetByGameIdAndStatus(string gameId, ReportStatus status);
    }

    public class ServicioReportes : IServicioReportes
    {
        private const int DefaultReportThreshold = 5;
        private const int ReportCooldownDays = 7;
        
        private readonly IRepositorioReportes _repositorioReportes;
        private readonly IServiceProvider _serviceProvider;
        private readonly IServicioJuegos _servicioJuegos;
        private readonly IServicioUsuarios _servicioUsuarios;
        private readonly int _reportThreshold;

        public ServicioReportes(
            IRepositorioReportes repositorioReportes,
            IConfiguration configuration,
            IServiceProvider serviceProvider,
            IServicioJuegos servicioJuegos,
            IServicioUsuarios servicioUsuarios)
        {
            _repositorioReportes = repositorioReportes ?? throw new ArgumentNullException(nameof(repositorioReportes));
            _serviceProvider = serviceProvider ?? throw new ArgumentNullException(nameof(serviceProvider));
            _servicioJuegos = servicioJuegos ?? throw new ArgumentNullException(nameof(servicioJuegos));
            _servicioUsuarios = servicioUsuarios ?? throw new ArgumentNullException(nameof(servicioUsuarios));
            _reportThreshold = configuration?.GetValue<int>("Reports:ThresholdForNotification", DefaultReportThreshold) ?? DefaultReportThreshold;
        }

        public string CreateReport(string gameId, string userId, ReportReason reason, string description)
        {
            ValidateCreateReportParameters(gameId, userId, description);
            ValidateGameExists(gameId);
            ValidateReportCooldown(gameId, userId);

            var report = CreateReportEntity(gameId, userId, reason, description);
            var reportId = _repositorioReportes.Add(report);

            ProcessReportThreshold(gameId);

            return reportId;
        }

        private void ValidateCreateReportParameters(string gameId, string userId, string description)
        {
            if (string.IsNullOrWhiteSpace(gameId))
                throw new ArgumentException("El ID del juego es requerido", nameof(gameId));
            
            if (string.IsNullOrWhiteSpace(userId))
                throw new ArgumentException("El ID del usuario es requerido", nameof(userId));
            
            if (string.IsNullOrWhiteSpace(description))
                throw new ArgumentException("La descripción es requerida", nameof(description));
        }

        private void ValidateGameExists(string gameId)
        {
            var game = _servicioJuegos.Get(gameId);
            if (game == null)
                throw new KeyNotFoundException($"No se encontró el juego con ID {gameId}");
        }

        private void ValidateReportCooldown(string gameId, string userId)
        {
            var existingReport = _repositorioReportes.GetByGameAndUser(gameId, userId);
            if (existingReport == null)
                return;

            var daysSinceReport = (DateTime.UtcNow - existingReport.CreatedAt).TotalDays;
            if (daysSinceReport < ReportCooldownDays)
            {
                var daysRemaining = Math.Ceiling(ReportCooldownDays - daysSinceReport);
                throw new InvalidOperationException(
                    $"Ya has reportado este juego. Podrás reportarlo nuevamente en {daysRemaining} día(s)");
            }
        }

        private static Report CreateReportEntity(string gameId, string userId, ReportReason reason, string description)
        {
            return new Report
            {
                GameId = gameId,
                UserId = userId,
                Reason = reason,
                Description = description,
                Status = ReportStatus.Pendiente,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
        }

        private void ProcessReportThreshold(string gameId)
        {
            var totalReports = _repositorioReportes.GetReportCountByGameId(gameId);
            
            if (totalReports < _reportThreshold)
                return;

            var admin = _servicioUsuarios.GetPrimerAdmin();
            if (admin == null)
                return;

            ActivatePendingReports(gameId);
            CreateAdminNotification(gameId, admin.Id, totalReports);
        }

        private void ActivatePendingReports(string gameId)
        {
            var gameReports = _repositorioReportes.GetByGameId(gameId);
            foreach (var report in gameReports.Where(r => r.Status == ReportStatus.Pendiente))
            {
                report.Status = ReportStatus.Activo;
                _repositorioReportes.Update(report);
            }
        }

        private void CreateAdminNotification(string gameId, string adminId, int totalReports)
        {
            var servicioNotificaciones = _serviceProvider.GetRequiredService<IServicioNotificaciones>();
            servicioNotificaciones.CreateNotification(gameId, adminId, totalReports);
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

        public List<Report> GetByGameIdAndStatus(string gameId, ReportStatus status)
        {
            if (string.IsNullOrWhiteSpace(gameId))
                throw new ArgumentException("El ID del juego es requerido", nameof(gameId));

            return _repositorioReportes.GetByGameIdAndStatus(gameId, status);
        }
    }
}
