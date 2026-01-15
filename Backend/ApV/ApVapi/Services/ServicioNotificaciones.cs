using Modelo.Notificacion;
using Modelo.Reporte;
using RepositorioNotificacion;
using RepositorioReporte;
using Repositorio;
using Modelo.GameFile;
using Modelo.Usuario;

namespace Servicio.Notificaciones
{
    public interface IServicioNotificaciones
    {
       
        List<Notification> GetPendingNotifications(string adminId);

       
        Notification? GetNotificationById(string id);

        
        void MarkAsRead(string notificationId);

       
        void MarkAsResolved(string notificationId);

       
        int GetUnreviewedReportCount(string notificationId);

       
        List<Notification> GetNotificationsByAdmin(string adminId);

        
        List<Notification> GetNotificationsByStatus(NotificationStatus status);

        
        List<Notification> GetReadNotifications(string adminId);

       
        List<Notification> GetResolvedNotifications(string adminId);
    
        Notification GetNotificationByGameId(string gameId);

        void CreateNotification(string gameId, string adminId, int reportCount);
    }

    public class ServicioNotificaciones : IServicioNotificaciones
    {
        private readonly IRepositorioNotificaciones _repositorioNotificaciones;
        private readonly Servicio.Reportes.IServicioReportes _servicioReportes;
        private readonly Servicio.Juegos.IServicioJuegos _servicioJuegos;

        public ServicioNotificaciones(
            IRepositorioNotificaciones repositorioNotificaciones,
            Servicio.Reportes.IServicioReportes servicioReportes,
            Servicio.Juegos.IServicioJuegos servicioJuegos)
        {
            _repositorioNotificaciones = repositorioNotificaciones;
            _servicioReportes = servicioReportes;
            _servicioJuegos = servicioJuegos;
        }

        public List<Notification> GetPendingNotifications(string adminId)
        {
            if (string.IsNullOrWhiteSpace(adminId))
                throw new ArgumentException("El ID del administrador es requerido", nameof(adminId));

            return _repositorioNotificaciones.GetByAdminIdAndStatus(adminId, NotificationStatus.Nueva);
        }

        public Notification? GetNotificationById(string id)
        {
            if (string.IsNullOrWhiteSpace(id))
                throw new ArgumentException("El ID de la notificación es requerido", nameof(id));

            return _repositorioNotificaciones.GetById(id);
        }

        public void MarkAsRead(string notificationId)
        {
            if (string.IsNullOrWhiteSpace(notificationId))
                throw new ArgumentException("El ID de la notificación es requerido", nameof(notificationId));

            var notification = _repositorioNotificaciones.GetById(notificationId);
            if (notification == null)
                throw new KeyNotFoundException($"No se encontró la notificación con ID {notificationId}");

            notification.Status = NotificationStatus.Leida;
            notification.UpdatedAt = DateTime.UtcNow;
            _repositorioNotificaciones.Update(notification);
        }

        public void MarkAsResolved(string notificationId)
        {
            if (string.IsNullOrWhiteSpace(notificationId))
                throw new ArgumentException("El ID de la notificación es requerido", nameof(notificationId));

            var notification = _repositorioNotificaciones.GetById(notificationId);
            if (notification == null)
                throw new KeyNotFoundException($"No se encontró la notificación con ID {notificationId}");

            notification.Status = NotificationStatus.Resuelta;
            notification.ResolvedAt = DateTime.UtcNow;
            notification.UpdatedAt = DateTime.UtcNow;
            _repositorioNotificaciones.Update(notification);
        }

        public int GetUnreviewedReportCount(string notificationId)
        {
            if (string.IsNullOrWhiteSpace(notificationId))
                throw new ArgumentException("El ID de la notificación es requerido", nameof(notificationId));

            var notification = _repositorioNotificaciones.GetById(notificationId);
            if (notification == null)
                throw new KeyNotFoundException($"No se encontró la notificación con ID {notificationId}");

            // Contar reportes que aún están en estado Activo (no revisados)
            var reports = _servicioReportes.GetByGameIdAndStatus(notification.GameId, ReportStatus.Activo);
            return reports.Count;
        }

        public List<Notification> GetNotificationsByAdmin(string adminId)
        {
            if (string.IsNullOrWhiteSpace(adminId))
                throw new ArgumentException("El ID del administrador es requerido", nameof(adminId));

            return _repositorioNotificaciones.GetByAdminId(adminId);
        }

        public List<Notification> GetNotificationsByStatus(NotificationStatus status)
        {
            return _repositorioNotificaciones.GetByStatus(status);
        }

        public List<Notification> GetReadNotifications(string adminId)
        {
            if (string.IsNullOrWhiteSpace(adminId))
                throw new ArgumentException("El ID del administrador es requerido", nameof(adminId));

            return _repositorioNotificaciones.GetByAdminIdAndStatus(adminId, NotificationStatus.Leida);
        }

        public List<Notification> GetResolvedNotifications(string adminId)
        {
            if (string.IsNullOrWhiteSpace(adminId))
                throw new ArgumentException("El ID del administrador es requerido", nameof(adminId));

            return _repositorioNotificaciones.GetByAdminIdAndStatus(adminId, NotificationStatus.Resuelta);
        }

        public Notification GetNotificationByGameId(string gameId)
        {
            if (string.IsNullOrWhiteSpace(gameId))
                throw new ArgumentException("El ID del juego es requerido", nameof(gameId));

            var notification = _repositorioNotificaciones.GetByGameId(gameId);
            if (notification == null)
                throw new KeyNotFoundException($"No se encontró la notificación para el juego con ID {gameId}");

            return notification;
        }

        public void CreateNotification(string gameId, string adminId, int reportCount)
        {
            // Verificar si ya existe notificación para este juego
            var existingNotification = _repositorioNotificaciones.GetByGameId(gameId);
            if (existingNotification != null)
            {
                // Si la notificación está resuelta, crear una nueva notificación
                if (existingNotification.Status == NotificationStatus.Resuelta)
                {
                    var game = _servicioJuegos.Get(gameId);
                    if (game == null) return;

                    var reports = _servicioReportes.GetByGameIdAndStatus(gameId, ReportStatus.Activo);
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
                var currentActiveReports = _servicioReportes.GetByGameIdAndStatus(gameId, ReportStatus.Activo);
                existingNotification.ReportIds = currentActiveReports.Select(r => r.Id).ToList();
                existingNotification.ReportCount = reportCount;
                existingNotification.UpdatedAt = DateTime.UtcNow;
                _repositorioNotificaciones.Update(existingNotification);
                return;
            }

            // Si no existe notificación, crear una nueva
            {
                var game = _servicioJuegos.Get(gameId);
                if (game == null) return;

                var reports = _servicioReportes.GetByGameIdAndStatus(gameId, ReportStatus.Activo);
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
    }
}
