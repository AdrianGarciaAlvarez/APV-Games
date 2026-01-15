import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../contex/AuthContext'
import CabeceraUsuario from '../components/Cabecera/CabeceraUsuario'
import CabeceraInvitado from '../components/Cabecera/CabeceraInvitado'
import CampoEditable from '../components/CampoEditable'
import NotificacionExito from '../components/NotificacionExito'
import ModalGenerico from '../components/ModalGenerico'
import { EditarJuegoHeader } from '../components/EditarJuego/EditarJuegoHeader'
import { PortadaJuegoEditable } from '../components/EditarJuego/PortadaJuegoEditable'
import { ModalActualizarArchivo } from '../components/EditarJuego/ModalActualizarArchivo'

import { useJuegoEditable } from '../hooks/useJuegoEditable'
import { useActualizarArchivoJuego } from '../hooks/useActualizarArchivoJuego'
import { useActualizarPortadaJuego } from '../hooks/useActualizarPortadaJuego'
import { useAgregarImagenesGaleria } from '../hooks/useAgregarImagenesGaleria'
import { useAgregarTrailer } from '../hooks/useAgregarTrailer'

export default function EditarJuego() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { usuario } = useAuth()

  // --- lógica principal de juego editable ---
  const {
    juego,
    setJuego,
    juegoOriginal,
    setJuegoOriginal,
    loading,
    error,
    camposModificados,
    guardando,
    mensajeError,
    setMensajeError,
    mostrarNotificacion,
    setMostrarNotificacion,
    handleCampoModificado,
    handleGuardarCambios,
    recargarJuego,
  } = useJuegoEditable(id, usuario, navigate)

  // helpers locales
  const formatearFecha = (fecha) =>
    new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })

  const formatearTamaño = (bytes) => {
    if (!bytes || bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  
  const archivo = useActualizarArchivoJuego(
    id,
    juego,
    setJuego,
    setJuegoOriginal,
    setMensajeError,
    setMostrarNotificacion,
  )

  const portada = useActualizarPortadaJuego(
    id,
    juego,
    setJuego,
    setJuegoOriginal,
    setMensajeError,
    setMostrarNotificacion,
  )

  const galeria = useAgregarImagenesGaleria(
    id,
    setMensajeError,
    setMostrarNotificacion,
    recargarJuego,
  )

  const trailer = useAgregarTrailer(
    id,
    setMensajeError,
    setMostrarNotificacion,
    recargarJuego,
  )

  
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

  const hayCambios = Object.keys(camposModificados).length > 0

  return (
    <div className="min-h-screen bg-gray-900 pb-24">
      {usuario ? <CabeceraUsuario /> : <CabeceraInvitado />}

      <main className="container mx-auto px-4 py-8">
        {/* Header con botones */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/mis-juegos')}
            className="mb-4 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            ← Volver
          </button>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={() => portada.setShowUpdateCoverModal(true)}
              className="px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-semibold"
            >
              📷 Editar portada
            </button>
            <button
              onClick={() => archivo.setShowUpdateFileModal(true)}
              className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
            >
              📦 Actualizar archivo
            </button>
            <button
              onClick={() => galeria.setShowModal(true)}
              className="px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold"
            >
              🖼️ Añadir imágenes
            </button>
            <button
              onClick={() => trailer.setShowModal(true)}
              className="px-4 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors font-semibold"
            >
              🎬 {juego?.trailerVideoBase64 ? 'Actualizar' : 'Añadir'} trailer
            </button>
          </div>
        </div>

        {/* Errores generales */}
        {mensajeError && (
          <div className="bg-red-600 text-white px-4 py-3 rounded-lg max-w-md mx-auto mb-6">
            {mensajeError}
          </div>
        )}

        {/* Portada + nombre + stats */}
        <PortadaJuegoEditable
          juego={juego}
          onCampoModificado={handleCampoModificado}
          formatearFecha={formatearFecha}
        />

        {/* Galería */}
        {juego.galleryImagesBase64 && juego.galleryImagesBase64.length > 0 && (
          <div className="bg-gray-800 rounded-lg shadow-xl p-6 mb-6">
            <h2 className="text-2xl font-bold text-white mb-4">Galería</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {juego.galleryImagesBase64.map((imageBase64, index) => (
                <div
                  key={index}
                  className="aspect-video bg-gray-700 rounded-lg overflow-hidden"
                >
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

        {/* Descripción editable */}
        <div className="bg-gray-800 rounded-lg shadow-xl p-6 mb-6">
          <h2 className="text-2xl font-bold text-white mb-4">Descripción</h2>
          <CampoEditable
            nombreCampo="description"
            etiqueta=""
            valorInicial={juego.description}
            onCampoModificado={handleCampoModificado}
            editable={true}
            multilinea={true}
          />
        </div>

        {/* Otra información (solo lectura) */}
        <div className="bg-gray-800 rounded-lg shadow-xl p-6">
          <h2 className="text-2xl font-bold text-white mb-4">Otra información</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex justify-between items-center border-b border-gray-700 pb-2">
              <span className="text-gray-400">Versión:</span>
              <span className="text-white font-semibold">{juego.version}</span>
            </div>
            <div className="flex justify-between items-center border-b border-gray-700 pb-2">
              <span className="text-gray-400">Tamaño:</span>
              <span className="text-white font-semibold">
                {formatearTamaño(juego.size)}
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Barra inferior de guardar cambios */}
      {hayCambios && (
        <div className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 p-4 shadow-lg">
          <div className="container mx-auto px-4">
            <button
              onClick={handleGuardarCambios}
              disabled={guardando}
              className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {guardando
                ? 'Guardando...'
                : `Guardar ${Object.keys(camposModificados).length} cambio(s)`}
            </button>
          </div>
        </div>
      )}

      {/* Modal para actualizar archivo */}
      <ModalActualizarArchivo
        visible={archivo.showUpdateFileModal}
        onCerrar={archivo.cerrarModalArchivo}
        nuevaVersion={archivo.nuevaVersion}
        setNuevaVersion={archivo.setNuevaVersion}
        nuevoArchivo={archivo.nuevoArchivo}
        onArchivoChange={archivo.handleArchivoChange}
        onActualizar={archivo.handleActualizarArchivo}
        actualizandoArchivo={archivo.actualizandoArchivo}
        formatearTamaño={formatearTamaño}
      />

      {/* Modal para actualizar portada */}
      <ModalGenerico
        visible={portada.showUpdateCoverModal}
        onCerrar={portada.cerrarModalPortada}
      >
        <h2 className="text-2xl font-bold text-white mb-4">Editar portada</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-gray-300 mb-2">Nueva portada (imagen)</label>
            <input
              ref={portada.coverInputRef}
              type="file"
              accept="image/*"
              onChange={portada.handlePortadaChange}
              className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-indigo-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-600 file:text-white hover:file:bg-indigo-700"
            />
            {portada.nuevaPortada && (
              <p className="mt-2 text-sm text-gray-400">
                Archivo seleccionado: {portada.nuevaPortada.name} (
                {formatearTamaño(portada.nuevaPortada.size)})
              </p>
            )}
          </div>

          {portada.previewPortada && (
            <div className="mt-4">
              <p className="text-gray-300 mb-2">Vista previa:</p>
              <div className="w-full h-40 bg-gray-700 rounded-lg overflow-hidden">
                <img
                  src={portada.previewPortada}
                  alt="Vista previa de la portada"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-4 mt-6">
          <button
            onClick={portada.cerrarModalPortada}
            disabled={portada.actualizandoPortada}
            className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={portada.handleActualizarPortada}
            disabled={portada.actualizandoPortada || !portada.nuevaPortada}
            className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {portada.actualizandoPortada ? 'Actualizando...' : 'Actualizar'}
          </button>
        </div>
      </ModalGenerico>

      {/* Modal para añadir imágenes a la galería */}
      <ModalGenerico
        visible={galeria.showModal}
        onCerrar={galeria.cerrarModal}
      >
        <h2 className="text-2xl font-bold text-white mb-4">Añadir imágenes a la galería</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-gray-300 mb-2">Seleccionar imágenes (puedes elegir varias)</label>
            <input
              ref={galeria.inputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={galeria.handleImagenesChange}
              className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-purple-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-purple-600 file:text-white hover:file:bg-purple-700"
            />
            {galeria.imagenesSeleccionadas.length > 0 && (
              <p className="mt-2 text-sm text-gray-400">
                {galeria.imagenesSeleccionadas.length} imagen(es) seleccionada(s)
              </p>
            )}
          </div>

          {galeria.previews.length > 0 && (
            <div className="mt-4">
              <p className="text-gray-300 mb-2">Vista previa:</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-60 overflow-y-auto">
                {galeria.previews.map((preview, index) => (
                  <div key={index} className="aspect-video bg-gray-700 rounded-lg overflow-hidden">
                    <img
                      src={preview}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-4 mt-6">
          <button
            onClick={galeria.cerrarModal}
            disabled={galeria.subiendo}
            className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={galeria.handleSubirImagenes}
            disabled={galeria.subiendo || galeria.imagenesSeleccionadas.length === 0}
            className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {galeria.subiendo ? 'Subiendo...' : 'Subir imágenes'}
          </button>
        </div>
      </ModalGenerico>

      {/* Modal para añadir/actualizar trailer */}
      <ModalGenerico
        visible={trailer.showModal}
        onCerrar={trailer.cerrarModal}
      >
        <h2 className="text-2xl font-bold text-white mb-4">
          {juego?.trailerVideoBase64 ? 'Actualizar' : 'Añadir'} trailer
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-gray-300 mb-2">Seleccionar video trailer</label>
            <input
              ref={trailer.inputRef}
              type="file"
              accept="video/*"
              onChange={trailer.handleTrailerChange}
              className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-pink-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-pink-600 file:text-white hover:file:bg-pink-700"
            />
            {trailer.trailerSeleccionado && (
              <p className="mt-2 text-sm text-gray-400">
                Archivo seleccionado: {trailer.trailerSeleccionado.name} ({formatearTamaño(trailer.trailerSeleccionado.size)})
              </p>
            )}
          </div>

          {trailer.preview && (
            <div className="mt-4">
              <p className="text-gray-300 mb-2">Vista previa:</p>
              <div className="w-full bg-gray-700 rounded-lg overflow-hidden">
                <video
                  src={trailer.preview}
                  controls
                  className="w-full max-h-60"
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-4 mt-6">
          <button
            onClick={trailer.cerrarModal}
            disabled={trailer.subiendo}
            className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={trailer.handleSubirTrailer}
            disabled={trailer.subiendo || !trailer.trailerSeleccionado}
            className="flex-1 px-4 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {trailer.subiendo ? 'Subiendo...' : juego?.trailerVideoBase64 ? 'Actualizar' : 'Subir trailer'}
          </button>
        </div>
      </ModalGenerico>

      {/* Notificación de éxito */}
      {mostrarNotificacion && (
        <NotificacionExito
          mensaje="¡Cambios guardados correctamente!"
          duracion={2000}
          onCerrar={() => setMostrarNotificacion(false)}
        />
      )}
    </div>
  )
}