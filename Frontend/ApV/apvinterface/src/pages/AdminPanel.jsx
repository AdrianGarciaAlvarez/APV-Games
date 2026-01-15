import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contex/AuthContext'
import { useNotificacionesAdmin } from '../hooks/useNotificacionesAdmin'
import CabeceraUsuario from '../components/Cabecera/CabeceraUsuario'
import { useEffect, useState } from 'react'

const ESTADO_LABELS = {
  Nueva: { label: 'Nueva', color: 'bg-red-600' },
  Leida: { label: 'Leída', color: 'bg-yellow-600' },
  Resuelta: { label: 'Resuelta', color: 'bg-green-600' },
}

export default function AdminPanel() {
  const navigate = useNavigate()
  const { esAdmin } = useAuth()
  const { notificaciones, loading, error, recargar } = useNotificacionesAdmin()
  const [filtroEstado, setFiltroEstado] = useState('todas') // 'todas', 'nuevas', 'leidas', 'resueltas'

  // Redirigir si no es admin
  useEffect(() => {
    if (!esAdmin) {
      navigate('/')
    }
  }, [esAdmin, navigate])

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // Filtrar notificaciones según el estado seleccionado
  const notificacionesFiltradas = notificaciones.filter(n => {
    if (filtroEstado === 'todas') return true
    if (filtroEstado === 'nuevas') return n.status === 'Nueva'
    if (filtroEstado === 'leidas') return n.status === 'Leida'
    if (filtroEstado === 'resueltas') return n.status === 'Resuelta'
    return true
  })

  // Ordenar "todas" para mostrar: Nuevas -> Leídas -> Resueltas
  const prioridadEstado = { Nueva: 0, Leida: 1, Resuelta: 2 }
  const notificacionesOrdenadas = filtroEstado === 'todas'
    ? [...notificacionesFiltradas].sort((a, b) => {
        const pa = prioridadEstado[a.status] ?? 99
        const pb = prioridadEstado[b.status] ?? 99
        if (pa !== pb) return pa - pb
        // secundario: más recientes primero
        const da = new Date(a.createdAt).getTime()
        const db = new Date(b.createdAt).getTime()
        return db - da
      })
    : notificacionesFiltradas

  if (!esAdmin) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <CabeceraUsuario />
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-white">Panel de Administración</h1>
          <button
            onClick={recargar}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            🔄 Actualizar
          </button>
        </div>

        {/* Filtros */}
        <div className="flex gap-3 mb-6 flex-wrap">
          <button
            onClick={() => setFiltroEstado('todas')}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              filtroEstado === 'todas'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            Todas ({notificaciones.length})
          </button>
          <button
            onClick={() => setFiltroEstado('nuevas')}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              filtroEstado === 'nuevas'
                ? 'bg-red-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            🆕 Nuevas ({notificaciones.filter(n => n.status === 'Nueva').length})
          </button>
          <button
            onClick={() => setFiltroEstado('leidas')}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              filtroEstado === 'leidas'
                ? 'bg-yellow-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            📋 Por calificar ({notificaciones.filter(n => n.status === 'Leida').length})
          </button>
          <button
            onClick={() => setFiltroEstado('resueltas')}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              filtroEstado === 'resueltas'
                ? 'bg-green-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            ✅ Resueltas ({notificaciones.filter(n => n.status === 'Resuelta').length})
          </button>
        </div>

        {loading && (
          <p className="text-gray-400 text-center mt-10">Cargando notificaciones...</p>
        )}

        {error && (
          <div className="bg-red-600 text-white px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {!loading && !error && notificacionesFiltradas.length === 0 && (
          <div className="bg-gray-800 rounded-lg shadow-xl p-8 text-center">
            <p className="text-gray-400 text-lg">
              {filtroEstado === 'todas' 
                ? 'No hay notificaciones pendientes'
                : `No hay notificaciones ${filtroEstado === 'nuevas' ? 'nuevas' : filtroEstado === 'leidas' ? 'por calificar' : 'resueltas'}`
              }
            </p>
          </div>
        )}

        {!loading && notificacionesFiltradas.length > 0 && (
          <div className="space-y-4">
            <div className="bg-gray-800 rounded-lg shadow-xl p-4 mb-4">
              <h2 className="text-xl font-bold text-white mb-2">
                Resumen
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-700 rounded-lg p-4">
                  <p className="text-gray-400 text-sm">Total notificaciones</p>
                  <p className="text-white font-bold text-2xl">{notificaciones.length}</p>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <p className="text-gray-400 text-sm">Nuevas</p>
                  <p className="text-red-400 font-bold text-2xl">
                    {notificaciones.filter(n => n.status === 'Nueva').length}
                  </p>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <p className="text-gray-400 text-sm">Por calificar</p>
                  <p className="text-yellow-400 font-bold text-2xl">
                    {notificaciones.filter(n => n.status === 'Leida').length}
                  </p>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-white mb-4">
              Notificaciones
              {filtroEstado !== 'todas' && (
                <span className="text-lg text-gray-400 ml-2">
                  ({notificacionesFiltradas.length} de {notificaciones.length})
                </span>
              )}
            </h2>

            {notificacionesOrdenadas.map((notificacion) => {
              const estadoInfo = ESTADO_LABELS[notificacion.status] || ESTADO_LABELS.Nueva
              
              return (
                <div
                  key={notificacion.id}
                  className="bg-gray-800 rounded-lg shadow-xl p-6 hover:bg-gray-750 transition-colors cursor-pointer"
                  onClick={() => navigate(`/admin/notificaciones/${notificacion.id}`)}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-white">
                          {notificacion.gameName}
                        </h3>
                        <span className={`px-3 py-1 ${estadoInfo.color} text-white rounded-full text-sm font-semibold`}>
                          {estadoInfo.label}
                        </span>
                      </div>
                      
                      <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                        <span>
                          Propietario: <span className="text-white">{notificacion.gameOwnerName}</span>
                        </span>
                        <span>
                          Reportes: <span className="text-red-400 font-semibold">{notificacion.reportCount}</span>
                        </span>
                        {notificacion.unreviewedReportsCount > 0 && (
                          <span>
                            Sin revisar: <span className="text-yellow-400 font-semibold">{notificacion.unreviewedReportsCount}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-sm text-gray-400">
                    <span>Creada: {formatearFecha(notificacion.createdAt)}</span>
                    {notificacion.resolvedAt && (
                      <span>Resuelta: {formatearFecha(notificacion.resolvedAt)}</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
