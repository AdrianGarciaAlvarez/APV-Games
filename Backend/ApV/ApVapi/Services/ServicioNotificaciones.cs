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
    }

    public class ServicioNotificaciones : IServicioNotificaciones
    {
        private readonly IRepositorioNotificaciones _repositorioNotificaciones;
        private readonly IRepositorioReportes _repositorioReportes;
        private readonly IRepositorioJuegos _repositorioJuegos;
        private readonly IRepositorioUsuarios _repositorioUsuarios;

        public ServicioNotificaciones(
            IRepositorioNotificaciones repositorioNotificaciones,
            IRepositorioReportes repositorioReportes,
            IRepositorioJuegos repositorioJuegos,
            IRepositorioUsuarios repositorioUsuarios)
        {
            _repositorioNotificaciones = repositorioNotificaciones;
            _repositorioReportes = repositorioReportes;
            _repositorioJuegos = repositorioJuegos;
            _repositorioUsuarios = repositorioUsuarios;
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
            var reports = _repositorioReportes.GetByGameIdAndStatus(notification.GameId, ReportStatus.Activo);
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
    }
}
