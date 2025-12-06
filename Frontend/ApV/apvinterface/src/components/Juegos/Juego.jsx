import { useNavigate } from 'react-router-dom'
import placeholderImage from '../../assets/portadaDefecto.png'

function Juego({ juego, esMiJuego = false }) {
  const navigate = useNavigate()

  const imagenPortada = juego?.coverImageBase64
    ? `data:image/jpeg;base64,${juego.coverImageBase64}`
    : placeholderImage

  const handleClick = () => {
    if (esMiJuego) {
      navigate(`/editar-juego/${juego.id}`)
    } else {
      navigate(`/juego/${juego.id}`)
    }
  }

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
      <div
        className="aspect-video w-full bg-gray-700 cursor-pointer flex items-center justify-center"
        onClick={handleClick}
      >
        <img
          src={imagenPortada}
          alt={juego.gameName}
          className="w-full h-full object-contain bg-gray-900"
        />
      </div>
      
      <div className="p-4">
        <h3 
          className="text-xl font-bold text-white mb-3 truncate cursor-pointer hover:text-blue-400 transition-colors"
          onClick={handleClick}
        >
          {juego.gameName}
        </h3>
        
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-gray-400">Descargas:</span>
            <div className="flex items-center gap-2">
              <span className="text-white font-semibold">{juego.numeroDescargas}</span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-gray-400">Valoración:</span>
            <div className="flex items-center gap-2">
              <span className="text-yellow-400 font-semibold">
                {juego.valoracionMedia}
              </span>
              <span className="text-yellow-400">★</span>
            </div>
          </div>
        </div>

        {esMiJuego && (
          <button 
            onClick={handleClick}
            className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Editar
          </button>
        )}
      </div>
    </div>
  )
}

export default Juego