import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from './contex/AuthContext'
import CabeceraUsuario from './components/Cabecera/CabeceraUsuario'
import CabeceraInvitado from './components/Cabecera/CabeceraInvitado'

export default function JuegoDetalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const [juego, setJuego] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showDownloadModal, setShowDownloadModal] = useState(false)
  const [descargando, setDescargando] = useState(false)

  useEffect(() => {
    const cargarJuego = async () => {
      try {
        const response = await fetch(`http://localhost:5261/api/juegos/${id}`, {
          method: 'GET',
          credentials: 'include',
        })

        if (!response.ok) {
          throw new Error('Error al cargar el juego')
        }

        const data = await response.json()
        setJuego(data)
      } catch (err) {
        console.error('Error al obtener el juego:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    cargarJuego()
  }, [id])

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatearTamaño = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  const handleDescargar = async () => {
  try {
    setDescargando(true)

    const response = await fetch(`http://localhost:5261/api/juegos/${id}/download`, {
      method: 'GET',
      credentials: 'include',
    })

    if (!response.ok) {
      throw new Error('Error al descargar el juego')
    }

    // Detectar tipo
    const contentType = response.headers.get('content-type') || ''
    let extension = '.zip'

    if (contentType.includes('zip')) extension = '.zip'
    else if (contentType.includes('rar')) extension = '.rar'
    else if (contentType.includes('7z')) extension = '.7z'
    else if (contentType.includes('msdownload')) extension = '.exe'
    else if (contentType.includes('android')) extension = '.apk'

    const fileName = `${juego.gameName}${extension}`

    // Crear blob
    const blob = await response.blob()
    const url = URL.createObjectURL(blob)

    // Crear link invisible
    const a = document.createElement('a')
    a.style.display = 'none'
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()

    // Liberar URL
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    document.body.removeChild(a)

    setShowDownloadModal(false)
  } catch (err) {
    console.error('Error al descargar:', err)
    alert('Error al descargar el juego: ' + err.message)
  } finally {
    setDescargando(false)
  }
}

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900">
        {usuario ? <CabeceraUsuario /> : <CabeceraInvitado />}
        <main className="container mx-auto px-4 py-8">
          <p className="text-gray-400 text-center mt-10">Cargando...</p>
        </main>
      </div>
    )
  }

  if (error || !juego) {
    return (
      <div className="min-h-screen bg-gray-900">
        {usuario ? <CabeceraUsuario /> : <CabeceraInvitado />}
        <main className="container mx-auto px-4 py-8">
          <div className="bg-red-600 text-white px-4 py-3 rounded-lg max-w-md mx-auto">
            {error || 'Juego no encontrado'}
          </div>
        </main>
      </div>
    )
  }

  const coverImageUrl = juego.coverImageBase64 
    ? `data:image/jpeg;base64,${juego.coverImageBase64}`
    : '/placeholder-game.jpg'

  return (
    <div className="min-h-screen bg-gray-900">
      {usuario ? <CabeceraUsuario /> : <CabeceraInvitado />}
      
      <main className="container mx-auto px-4 py-8">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
        >
          ← Volver
        </button>

        {/* Portada y Nombre */}
        <div className="bg-gray-800 rounded-lg shadow-xl overflow-hidden mb-6">
          {coverImageUrl && (
            <div className="w-full bg-gray-700" style={{ maxHeight: '600px', overflow: 'hidden' }}>
              <img 
                src={coverImageUrl} 
                alt={juego.gameName}
                className="w-full h-full object-contain"
              />
            </div>
          )}
          <div className="p-6">
            <h1 className="text-4xl font-bold text-white mb-4">{juego.gameName}</h1>
            
            {/* Categorías y Fecha */}
            <div className="flex flex-wrap gap-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="text-gray-400">Categorías:</span>
                <div className="flex gap-2">
                  {juego.categorias && juego.categorias.map((cat, index) => (
                    <span 
                      key={index}
                      className="px-3 py-1 bg-purple-600 text-white rounded-full text-sm"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-400">Fecha de creación:</span>
                <span className="text-white">{formatearFecha(juego.fechaCreacion)}</span>
              </div>
            </div>

            {/* Estadísticas */}
            <div className="flex gap-6 mb-6">
              <div className="flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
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

        {/* Videos y Trailer */}
        {juego.trailerVideoBase64 && (
          <div className="bg-gray-800 rounded-lg shadow-xl p-6 mb-6">
            <h2 className="text-2xl font-bold text-white mb-4">Tráiler</h2>
            <div className="aspect-video bg-gray-700 rounded-lg overflow-hidden">
              <video 
                controls 
                className="w-full h-full"
              >
                <source src={`data:video/mp4;base64,${juego.trailerVideoBase64}`} type="video/mp4" />
                Tu navegador no soporta videos
              </video>
            </div>
          </div>
        )}

        {/* Galería de imágenes */}
        {juego.galleryImagesBase64 && juego.galleryImagesBase64.length > 0 && (
          <div className="bg-gray-800 rounded-lg shadow-xl p-6 mb-6">
            <h2 className="text-2xl font-bold text-white mb-4">Galería</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {juego.galleryImagesBase64.map((imageBase64, index) => (
                <div key={index} className="aspect-video bg-gray-700 rounded-lg overflow-hidden">
                  <img 
                    src={`data:image/jpeg;base64,${imageBase64}`}
                    alt={`Galería ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Descripción */}
        <div className="bg-gray-800 rounded-lg shadow-xl p-6 mb-6">
          <h2 className="text-2xl font-bold text-white mb-4">Descripción</h2>
          <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
            {juego.description}
          </p>
        </div>

        {/* Otra información */}
        <div className="bg-gray-800 rounded-lg shadow-xl p-6">
          <h2 className="text-2xl font-bold text-white mb-4">Otra información</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex justify-between items-center border-b border-gray-700 pb-2">
              <span className="text-gray-400">Versión:</span>
              <span className="text-white font-semibold">{juego.version}</span>
            </div>
            <div className="flex justify-between items-center border-b border-gray-700 pb-2">
              <span className="text-gray-400">Tamaño:</span>
              <span className="text-white font-semibold">{formatearTamaño(juego.size)}</span>
            </div>
          </div>

          <button 
            onClick={() => setShowDownloadModal(true)}
            className="mt-6 w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
          >
            Descargar juego
          </button>
        </div>
      </main>

      {/* Modal de descarga */}
      {showDownloadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold text-white mb-4">Confirmar descarga</h2>
            
            <div className="space-y-4 mb-6">
              <p className="text-gray-300">
                Vas a descargar <span className="font-semibold text-white">{juego.gameName}</span>
              </p>
              
              <div className="bg-gray-700 rounded-lg p-4">
                <p className="text-gray-400 text-sm">Se necesitarán</p>
                <p className="text-white font-semibold text-lg">{formatearTamaño(juego.size)}</p>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setShowDownloadModal(false)}
                disabled={descargando}
                className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleDescargar}
                disabled={descargando}
                className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold disabled:opacity-50"
              >
                {descargando ? 'Descargando...' : 'Descargar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}