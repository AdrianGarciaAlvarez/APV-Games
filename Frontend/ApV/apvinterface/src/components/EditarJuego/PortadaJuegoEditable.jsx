import CampoEditable from '../CampoEditable'
import placeholderImage from '../../assets/portadaDefecto.png'

export function PortadaJuegoEditable({ juego, onCampoModificado, formatearFecha }) {
  const coverImageUrl = juego?.coverImageBase64
    ? `data:image/jpeg;base64,${juego.coverImageBase64}`
    : placeholderImage

  return (
    <div className="bg-gray-800 rounded-lg shadow-xl overflow-hidden mb-6">
      {coverImageUrl && (
        <div className="w-full bg-gray-700 flex items-center justify-center" style={{ maxHeight: '600px' }}>
          <img
            src={coverImageUrl}
            alt={juego.gameName}
            className="w-full h-full max-h-[600px] object-contain bg-gray-900"
          />
        </div>
      )}
      <div className="p-6">
        <div className="mb-6">
          <CampoEditable
            nombreCampo="gameName"
            etiqueta="Nombre:"
            valorInicial={juego.gameName}
            onCampoModificado={onCampoModificado}
            editable={true}
            claseTexto="text-3xl md:text-4xl font-bold text-white"  
          />
        </div>

        {/* Categorías y fecha */}
        <div className="space-y-3 mb-6">
          <div className="flex flex-col gap-2">
            <span className="text-gray-400">Categorías:</span>
            <div className="flex flex-wrap gap-2">
              {juego.categorias && juego.categorias.map((cat, index) => (
                <span
                  key={index}
                  className="inline-block px-2 sm:px-3 py-1 bg-purple-600 text-white rounded-full text-xs sm:text-sm max-w-full overflow-hidden text-ellipsis"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <span className="text-gray-400">Fecha de creación:</span>
            <span className="text-white">{formatearFecha(juego.fechaCreacion)}</span>
          </div>
        </div>

        {/* Estadísticas */}
        <div className="flex gap-6 mb-6">
          <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-white font-semibold">{juego.numeroDescargas} descargas</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-yellow-400">★</span>
            <span className="text-white font-semibold">{juego.valoracionMedia} / 5</span>
          </div>
        </div>
      </div>
    </div>
  )
}