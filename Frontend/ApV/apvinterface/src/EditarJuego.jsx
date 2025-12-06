import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from './contex/AuthContext'
import CabeceraUsuario from './components/Cabecera/CabeceraUsuario'
import CabeceraInvitado from './components/Cabecera/CabeceraInvitado'
import CampoEditable from './components/CampoEditable'
import NotificacionExito from './components/NotificacionExito'
import ModalGenerico from './components/ModalGenerico'
import { EditarJuegoHeader } from './components/EditarJuego/EditarJuegoHeader'
import { PortadaJuegoEditable } from './components/EditarJuego/PortadaJuegoEditable'
import { ModalActualizarArchivo } from './components/EditarJuego/ModalActualizarArchivo'

import { useJuegoEditable } from './hooks/useJuegoEditable'
import { useActualizarArchivoJuego } from './hooks/useActualizarArchivoJuego'
import { useActualizarPortadaJuego } from './hooks/useActualizarPortadaJuego'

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

  // --- hooks de archivo y portada (usan juego + setters del hook principal) ---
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

  // estados de carga / error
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
        {/* Header con botones Volver / Editar portada / Actualizar archivo */}
        <EditarJuegoHeader
          onVolver={() => navigate('/mis-juegos')}
          onEditarPortada={() => portada.setShowUpdateCoverModal(true)}
          onActualizarArchivo={() => archivo.setShowUpdateFileModal(true)}
        />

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