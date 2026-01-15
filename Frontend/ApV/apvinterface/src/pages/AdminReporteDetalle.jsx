import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contex/AuthContext'
import { useNotificacionDetalle } from '../hooks/useNotificacionesAdmin'
import { useGestionReportes } from '../hooks/useGestionReportes'
import CabeceraUsuario from '../components/Cabecera/CabeceraUsuario'
import ModalGenerico from '../components/ModalGenerico'

const ESTADO_REPORTE_LABELS = {
  Pendiente: { label: 'Pendiente', color: 'bg-gray-600' },
  Activo: { label: 'Activo', color: 'bg-red-600' },
  Revisado: { label: 'Revisado', color: 'bg-green-600' },
  Desestimado: { label: 'Desestimado', color: 'bg-blue-600' },
}

const MOTIVO_LABELS = {
  ContenidoInapropiado: 'Contenido Inapropiado',
  Copyright: 'Violación de Copyright',
  Bugs: 'Errores técnicos graves',
  Spam: 'Spam o contenido engañoso',
  Malware: 'Malware o software malicioso',
}

export default function AdminReporteDetalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { esAdmin } = useAuth()
  const { notificacion, loading, error, marcarComoLeida, recargar } = useNotificacionDetalle(id)
  const { actualizarEstadoReporte, eliminarJuego, desestrimarNotificacion, actualizando, error: errorGestion } = useGestionReportes()

  const [mostrarModalEliminar, setMostrarModalEliminar] = useState(false)
  const [mostrarModalDesestimar, setMostrarModalDesestimar] = useState(false)
  const [reporteSeleccionado, setReporteSeleccionado] = useState(null)
  const [nuevoEstado, setNuevoEstado] = useState('')

  useEffect(() => {
    if (!esAdmin) {
      navigate('/')
    }
  }, [esAdmin, navigate])

  useEffect(() => {
    if (notificacion && notificacion.status === 'Nueva') {
      marcarComoLeida()
    }
  }, [notificacion])

  const handleActualizarReporte = async (reporteId, estado) => {
    const resultado = await actualizarEstadoReporte(reporteId, estado)
    if (resultado) {
      await recargar()
      setReporteSeleccionado(null)
      setNuevoEstado('')
    }
  }

  const handleEliminarJuego = async () => {
    if (!notificacion) return

    const resultado = await eliminarJuego(notificacion.gameId)
    if (resultado) {
      setMostrarModalEliminar(false)
      // Esperar un momento antes de redirigir
      setTimeout(() => {
        navigate('/admin')
      }, 2000)
    }
  }

  const handleDesestimar = async () => {
    if (!notificacion) return

    const resultado = await desestrimarNotificacion(notificacion.id)
    if (resultado) {
      setMostrarModalDesestimar(false)
      // Esperar un momento antes de redirigir
      setTimeout(() => {
        navigate('/admin')
      }, 1500)
    }
  }

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (!esAdmin) {
    return null
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900">
        <CabeceraUsuario />
        <main className="container mx-auto px-4 py-8">
          <p className="text-gray-400 text-center mt-10">Cargando...</p>
        </main>
      </div>
    )
  }

  if (error || !notificacion) {
    return (
      <div className="min-h-screen bg-gray-900">
        <CabeceraUsuario />
        <main className="container mx-auto px-4 py-8">
          <div className="bg-red-600 text-white px-4 py-3 rounded-lg max-w-md mx-auto">
            {error || 'Notificación no encontrada'}
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <CabeceraUsuario />
      
      <main className="container mx-auto px-4 py-8">
        <button
          onClick={() => navigate('/admin')}
          className="mb-6 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
        >
          ← Volver al panel
        </button>

        {/* Información del juego */}
        <div className="bg-gray-800 rounded-lg shadow-xl p-6 mb-6">
          <h1 className="text-3xl font-bold text-white mb-4">{notificacion.gameName}</h1>
          
          {notificacion.status === 'Resuelta' && (
            <div className="bg-green-900/30 border border-green-600 rounded-lg p-4 mb-4">
              <p className="text-green-300 font-semibold">
                ✅ Esta notificación ya fue resuelta
              </p>
              {notificacion.resolvedAt && (
                <p className="text-green-400 text-sm mt-1">
                  Fecha de resolución: {formatearFecha(notificacion.resolvedAt)}
                </p>
              )}
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <p className="text-gray-400 text-sm">Propietario</p>
              <p className="text-white font-semibold">{notificacion.gameOwnerName}</p>
              <p className="text-gray-500 text-sm">{notificacion.gameOwnerEmail}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm">Estado de la notificación</p>
              <p className="text-white font-semibold">{notificacion.status}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm">Total de reportes</p>
              <p className="text-red-400 font-bold text-2xl">{notificacion.reportCount}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm">Fecha de creación</p>
              <p className="text-white">{formatearFecha(notificacion.createdAt)}</p>
            </div>
          </div>

          {errorGestion && (
            <div className="bg-red-600 text-white px-4 py-3 rounded-lg mb-4">
              {errorGestion}
            </div>
          )}

          {notificacion.status !== 'Resuelta' && (
            <div className="flex gap-4">
              <button
                onClick={() => setMostrarModalDesestimar(true)}
                disabled={actualizando}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold disabled:opacity-50"
              >
                ✓ Desestimar notificación
              </button>
              <button
                onClick={() => setMostrarModalEliminar(true)}
                disabled={actualizando}
                className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold disabled:opacity-50"
              >
                🗑️ Eliminar juego
              </button>
            </div>
          )}
        </div>

        {/* Lista de reportes */}
        <div className="bg-gray-800 rounded-lg shadow-xl p-6">
          <h2 className="text-2xl font-bold text-white mb-6">Reportes ({(notificacion.reports || []).length})</h2>
          
          {(notificacion.reports || []).length === 0 && (
            <p className="text-gray-400">No hay reportes asociados a esta notificación.</p>
          )}

          <div className="space-y-4">
            {(notificacion.reports || []).map((reporte) => {
              const estadoInfo = ESTADO_REPORTE_LABELS[reporte.status] || ESTADO_REPORTE_LABELS.Pendiente
              const motivoLabel = MOTIVO_LABELS[reporte.reason] || reporte.reason
              
              return (
                <div key={reporte.id} className="bg-gray-700 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-white">{motivoLabel}</h3>
                        <span className={`px-3 py-1 ${estadoInfo.color} text-white rounded-full text-sm font-semibold`}>
                          {estadoInfo.label}
                        </span>
                      </div>
                      
                      <p className="text-gray-400 text-sm mb-2">
                        Reportado por: <span className="text-white">{reporte.userName}</span>
                      </p>
                      
                      <p className="text-gray-300 mb-3 whitespace-pre-wrap">{reporte.description}</p>
                      
                      <p className="text-gray-500 text-sm">
                        {formatearFecha(reporte.createdAt)}
                      </p>
                    </div>
                  </div>

                  {/* Acciones sobre el reporte - Solo mostrar si la notificación NO está resuelta */}
                  {notificacion.status !== 'Resuelta' && (
                    <div className="flex gap-2 mt-4">
                      {reporte.status !== 'Revisado' && (
                        <button
                          onClick={() => handleActualizarReporte(reporte.id, 'Revisado')}
                          disabled={actualizando}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm disabled:opacity-50"
                        >
                          ✓ Marcar como revisado
                        </button>
                      )}
                      
                      {reporte.status !== 'Desestimado' && (
                        <button
                          onClick={() => handleActualizarReporte(reporte.id, 'Desestimado')}
                          disabled={actualizando}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm disabled:opacity-50"
                        >
                          ✗ Desestimar
                        </button>
                      )}

                      {reporte.status !== 'Activo' && (
                        <button
                          onClick={() => handleActualizarReporte(reporte.id, 'Activo')}
                          disabled={actualizando}
                          className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm disabled:opacity-50"
                        >
                          ⚠ Marcar como activo
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </main>

      {/* Modal de confirmación de eliminación */}
      <ModalGenerico
        visible={mostrarModalEliminar}
        onCerrar={() => !actualizando && setMostrarModalEliminar(false)}
      >
        <h2 className="text-2xl font-bold text-white mb-4">⚠️ Confirmar eliminación</h2>
        
        <div className="space-y-4 mb-6">
          <p className="text-gray-300">
            Estás a punto de eliminar permanentemente el juego{' '}
            <span className="font-semibold text-white">{notificacion.gameName}</span>
          </p>
          
          <div className="bg-red-900/30 border border-red-600 rounded-lg p-4">
            <p className="text-red-300 text-sm">
              ⚠️ Esta acción no se puede deshacer. Se eliminarán:
            </p>
            <ul className="list-disc list-inside text-red-300 text-sm mt-2">
              <li>El juego y todos sus archivos</li>
              <li>Todas las valoraciones asociadas</li>
              <li>Todos los reportes asociados</li>
              <li>Esta notificación</li>
            </ul>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => setMostrarModalEliminar(false)}
            disabled={actualizando}
            className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleEliminarJuego}
            disabled={actualizando}
            className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold disabled:opacity-50"
          >
            {actualizando ? 'Eliminando...' : 'Eliminar juego'}
          </button>
        </div>
      </ModalGenerico>

          {/* Modal de confirmación para desestimar */}
          <ModalGenerico
            visible={mostrarModalDesestimar}
            onCerrar={() => !actualizando && setMostrarModalDesestimar(false)}
          >
            <h2 className="text-2xl font-bold text-white mb-4">✓ Confirmar desestimación</h2>
        
            <div className="space-y-4 mb-6">
              <p className="text-gray-300">
                Vas a desestimar la notificación del juego{' '}
                <span className="font-semibold text-white">{notificacion.gameName}</span>
              </p>
          
              <div className="bg-blue-900/30 border border-blue-600 rounded-lg p-4">
                <p className="text-blue-300 text-sm">
                  ℹ️ Al desestimar esta notificación:
                </p>
                <ul className="list-disc list-inside text-blue-300 text-sm mt-2">
                  <li>El juego NO será eliminado</li>
                  <li>Todos los reportes se marcarán como revisados</li>
                  <li>La notificación se marcará como resuelta</li>
                  <li>Aparecerá en la sección de notificaciones resueltas</li>
                </ul>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setMostrarModalDesestimar(false)}
                disabled={actualizando}
                className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleDesestimar}
                disabled={actualizando}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold disabled:opacity-50"
              >
                {actualizando ? 'Desestimando...' : 'Desestimar notificación'}
              </button>
            </div>
          </ModalGenerico>
    </div>
  )
}
