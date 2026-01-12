using System.ComponentModel.DataAnnotations;

namespace Dto.Notificacion
{
    public class NotificationDto
    {
        public string Id { get; set; } = string.Empty;
        public string GameId { get; set; } = string.Empty;
        public string GameName { get; set; } = string.Empty;
        public string GameOwnerId { get; set; } = string.Empty;
        public string GameOwnerName { get; set; } = string.Empty;
        public int ReportCount { get; set; }
        public string Status { get; set; } = string.Empty;
        public int UnreviewedReportsCount { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ResolvedAt { get; set; }
    }

    public class NotificationDetailDto
    {
        public string Id { get; set; } = string.Empty;
        public string GameId { get; set; } = string.Empty;
        public string GameName { get; set; } = string.Empty;
        public string GameOwnerId { get; set; } = string.Empty;
        public string GameOwnerName { get; set; } = string.Empty;
        public string GameOwnerEmail { get; set; } = string.Empty;
        public int ReportCount { get; set; }
        public string Status { get; set; } = string.Empty;
        public List<ReportSummaryDto> Reports { get; set; } = new();
        public DateTime CreatedAt { get; set; }
        public DateTime? ResolvedAt { get; set; }
    }

    public class ReportSummaryDto
    {
        public string Id { get; set; } = string.Empty;
        public string UserId { get; set; } = string.Empty;
        public string UserName { get; set; } = string.Empty;
        public string Reason { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public class UpdateNotificationStatusDto
    {
        [Required(ErrorMessage = "El estado es requerido")]
        public string Status { get; set; } = string.Empty;
    }
}
