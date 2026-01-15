import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contex/AuthContext'
import { useJuegoDetalle } from '../hooks/useJuegoDetalle'
import { useDescargaJuego } from '../hooks/useDescargaJuego'
import { useValoracionesJuego } from '../hooks/useValoracionesJuego'
import CabeceraUsuario from '../components/Cabecera/CabeceraUsuario'
import CabeceraInvitado from '../components/Cabecera/CabeceraInvitado'
import placeholderImage from '../assets/portadaDefecto.png'
import ModalGenerico from '../components/ModalGenerico'
import ModalReportarJuego from '../components/ModalReportarJuego'
import { FormularioValoracion } from '../components/Valoraciones/FormularioValoracion'
import { ListaValoraciones } from '../components/Valoraciones/ListaValoraciones'

export default function JuegoDetalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { usuario } = useAuth()

  const { juego, loading, error } = useJuegoDetalle(id)

  const [mostrarFormularioValoracion, setMostrarFormularioValoracion] = useState(false)
  const [mostrarModalReporte, setMostrarModalReporte] = useState(false)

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

  const {
    showDownloadModal,
    setShowDownloadModal,
    descargando,
    handleDescargar,
  } = useDescargaJuego(id, juego, formatearTamaño)

  const {
    valoraciones,
    loadingValoraciones,
    errorValoraciones,
    enviandoValoracion,
    haValoradoUsuario,
    addValoracion,
    recargarValoraciones,
    toggleLike,
  } = useValoracionesJuego(id, usuario)

  const handleValoracionActualizada = async () => {
    await recargarValoraciones()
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

  const coverImageUrl = juego?.coverImageBase64
    ? `data:image/jpeg;base64,${juego.coverImageBase64}`
    : placeholderImage

  const esPropietario = usuario && juego && usuario.userId === juego.userId
  // Evita mostrar el botón mientras se cargan las valoraciones
  const puedeReportar = !!usuario && !esPropietario
  const puedeValorar = !!usuario && !loadingValoraciones && !haValoradoUsuario && !esPropietario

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
            <div className="w-full bg-gray-700 flex items-center justify-center relative" style={{ maxHeight: '600px' }}>
              <img 
                src={coverImageUrl} 
                alt={juego.gameName}
                className="w-full h-full max-h-[600px] object-contain bg-gray-900"
              />
              {/* Botón para reportar el juego (solo usuarios no propietarios) */}
              {puedeReportar && (
                <button
                  onClick={() => setMostrarModalReporte(true)}
                  className="absolute top-4 right-4 px-4 py-2 bg-red-600/90 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold shadow-lg backdrop-blur-sm"
                >
                  ⚠ Reportar
                </button>
              )}
            </div>
          )}
          <div className="p-6">
            <h1 className="text-4xl font-bold text-white mb-4">{juego.gameName}</h1>
            
            {/* Categorías, Usuario y Fecha */}
            <div className="space-y-3 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <span className="text-gray-400">Creado por:</span>
                <button
                  onClick={() => navigate(`/usuario/${juego.userId}/juegos`, { state: { userName: juego.userName } })}
                  className="text-purple-400 hover:text-purple-300 font-semibold transition-colors underline break-words"
                >
                  {juego.userName}
                </button>
              </div>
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
              <div className="flex flex-col sm:flex-row sm:items-start gap-2">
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

        {/* Botón para abrir formulario de valoración (solo si puede valorar) */}
        {puedeValorar && (
          <div className="max-w-2xl mx-auto mt-8">
            {!mostrarFormularioValoracion ? (
              <button
                onClick={() => setMostrarFormularioValoracion(true)}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
              >
                Añadir valoración
              </button>
            ) : (
              <button
                onClick={() => setMostrarFormularioValoracion(false)}
                className="w-full px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors font-semibold mb-4"
              >
                Cancelar valoración
              </button>
            )}
          </div>
        )}

        {/* Formulario de valoración (solo visible cuando se pulsa el botón) */}
        {puedeValorar && mostrarFormularioValoracion && (
          <FormularioValoracion
            onEnviar={async (data) => {
              await addValoracion(data)
              setMostrarFormularioValoracion(false)
              await handleValoracionActualizada()
            }}
            enviando={enviandoValoracion}
            usuario={usuario}
          />
        )}

        {/* Lista de valoraciones */}
        <ListaValoraciones
          valoraciones={valoraciones}
          loading={loadingValoraciones}
          error={errorValoraciones}
          usuario={usuario}
          onActualizado={handleValoracionActualizada}
          onToggleLike={usuario ? toggleLike : undefined}
        />
      </main>

      {/* Modal de descarga */}
      <ModalGenerico
        visible={showDownloadModal}
        onCerrar={() => !descargando && setShowDownloadModal(false)}
      >
        <h2 className="text-2xl font-bold text-white mb-4">Confirmar descarga</h2>
        
        <div className="space-y-4 mb-6">
          <p className="text-gray-300">
            Vas a descargar{' '}
            <span className="font-semibold text-white">{juego.gameName}</span>
          </p>

          <div className="bg-gray-700 rounded-lg p-4">
            <p className="text-gray-400 text-sm">Se necesitarán</p>
            <p className="text-white font-semibold text-lg">
              {formatearTamaño(juego.size)}
            </p>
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
      </ModalGenerico>

      {/* Modal de reporte */}
      <ModalReportarJuego
        visible={mostrarModalReporte}
        onCerrar={() => setMostrarModalReporte(false)}
        gameId={id}
        gameName={juego?.gameName || ''}
      />
    </div>
  )
}