using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Modelo.Reporte
{
    public enum ReportReason
    {
        ContenidoInapropiado,
        Copyright,
        Bugs,
        Spam,
        Malware
    }

    public enum ReportStatus
    {
        Pendiente,
        Activo,
        Revisado,
        Desestimado
    }
    
    public static class ReportReasonExtensions
    {
        public static ReportReason Parse(string valor)
        {
            if (string.IsNullOrWhiteSpace(valor))
                throw new ArgumentException("El motivo del reporte no puede estar vacío");
            
            if (Enum.TryParse<ReportReason>(valor, ignoreCase: true, out var resultado))
                return resultado;
            
            throw new ArgumentException($"Motivo del reporte inválido: {valor}. Los motivos válidos son: {string.Join(", ", Enum.GetNames(typeof(ReportReason)))}");
        }
    }
    
    public static class ReportStatusExtensions
    {
        public static ReportStatus Parse(string valor)
        {
            if (string.IsNullOrWhiteSpace(valor))
                throw new ArgumentException("El estado del reporte no puede estar vacío");
            
            if (Enum.TryParse<ReportStatus>(valor, ignoreCase: true, out var resultado))
                return resultado;
            
            throw new ArgumentException($"Estado del reporte inválido: {valor}. Los estados válidos son: {string.Join(", ", Enum.GetNames(typeof(ReportStatus)))}");
        }
    }

    public class Report
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string GameId { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string UserId { get; set; } = string.Empty; // Usuario que reporta

        [BsonRepresentation(BsonType.String)]
        public ReportReason Reason { get; set; }

        public string Description { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.String)]
        public ReportStatus Status { get; set; } = ReportStatus.Pendiente;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
