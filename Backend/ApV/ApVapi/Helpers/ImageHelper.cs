namespace APV.Helpers
{
    /// <summary>
    /// Utilidades para manejo de imágenes
    /// </summary>
    public static class ImageHelper
    {
        /// <summary>
        /// Convierte una imagen a Base64 de forma segura
        /// </summary>
        /// <param name="imageBytes">Bytes de la imagen</param>
        /// <returns>String en Base64 o null si la imagen es nula</returns>
        public static string? ToBase64OrNull(byte[]? imageBytes)
        {
            return imageBytes != null ? Convert.ToBase64String(imageBytes) : null;
        }

        /// <summary>
        /// Obtiene un valor no vacío o null para keys de imágenes
        /// </summary>
        /// <param name="imageKey">Key de la imagen</param>
        /// <returns>El key si no está vacío, null en caso contrario</returns>
        public static string? GetImageKeyOrNull(string? imageKey)
        {
            return string.IsNullOrEmpty(imageKey) ? null : imageKey;
        }
    }
}
