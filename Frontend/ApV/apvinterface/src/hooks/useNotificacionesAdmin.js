import { useState, useEffect } from 'react'

// Mapeo de enums numéricos a nombres
const mapearEstadoNotificacion = (status) => {
  const estadoMap = {
    0: 'Nueva',
    1: 'Leida',
    2: 'Resuelta'
  }
  return typeof status === 'number' ? estadoMap[status] : status
}

const mapearEstadoReporte = (status) => {
  const estadoMap = {
    0: 'Pendiente',
    1: 'Activo',
    2: 'Revisado',
    3: 'Desestimado'
  }
  return typeof status === 'number' ? estadoMap[status] : status
}

const mapearMotivoReporte = (reason) => {
  const motivoMap = {
    0: 'ContenidoInapropiado',
    1: 'Copyright',
    2: 'Bugs',
    3: 'Spam',
    4: 'Malware'
  }
  return typeof reason === 'number' ? motivoMap[reason] : reason
}

export const useNotificacionesAdmin = () => {
  const [notificaciones, setNotificaciones] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const cargarNotificaciones = async () => {
    setLoading(true)
    setError(null)

    try {
      // Cargar notificaciones desde todos los endpoints usando el parámetro de estado
      const [responsePendientes, responseLeidas, responseResueltas] = await Promise.all([
        fetch('http://localhost:5261/api/admin/notificaciones?estado=pendientes', {
          method: 'GET',
          credentials: 'include',
        }),
        fetch('http://localhost:5261/api/admin/notificaciones?estado=leidas', {
          method: 'GET',
          credentials: 'include',
        }),
        fetch('http://localhost:5261/api/admin/notificaciones?estado=resueltas', {
          method: 'GET',
          credentials: 'include',
        })
      ])

      if (!responsePendientes.ok || !responseLeidas.ok || !responseResueltas.ok) {
        throw new Error('Error al cargar notificaciones')
      }

      const pendientes = await responsePendientes.json()
      const leidas = await responseLeidas.json()
      const resueltas = await responseResueltas.json()

      // Combinar todas las notificaciones, eliminar duplicados por ID
      const notificacionesMap = new Map()
      
      ;[...pendientes, ...leidas, ...resueltas].forEach(n => {
        if (!notificacionesMap.has(n.id)) {
          notificacionesMap.set(n.id, n)
        }
      })

      // Mapear enums numéricos a nombres
      const notificacionesMapeadas = Array.from(notificacionesMap.values()).map(n => ({
        ...n,
        status: mapearEstadoNotificacion(n.status)
      }))
      
      setNotificaciones(notificacionesMapeadas)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    cargarNotificaciones()
  }, [])

  return {
    notificaciones,
    loading,
    error,
    recargar: cargarNotificaciones,
  }
}

export const useNotificacionDetalle = (notificationId) => {
  const [notificacion, setNotificacion] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const cargarNotificacion = async () => {
    if (!notificationId) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(
        `http://localhost:5261/api/admin/notificaciones/${notificationId}`,
        {
          method: 'GET',
          credentials: 'include',
        }
      )

      if (!response.ok) {
        throw new Error('Error al cargar detalle de notificación')
      }

      const data = await response.json()
      // Asegura que siempre haya un arreglo de reportes para renderizar sin errores
      const notificacionMapeada = {
        ...data,
        reports: (data?.reports || []).map(r => ({
          ...r,
          status: mapearEstadoReporte(r.status),
          reason: mapearMotivoReporte(r.reason)
        })),
        status: mapearEstadoNotificacion(data.status)
      }
      setNotificacion(notificacionMapeada)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    cargarNotificacion()
  }, [notificationId])

  const marcarComoLeida = async () => {
    try {
      const response = await fetch(
        `http://localhost:5261/api/admin/notificaciones/${notificationId}?accion=leida`,
        {
          method: 'PATCH',
          credentials: 'include',
        }
      )

      if (!response.ok) {
        throw new Error('Error al marcar como leída')
      }

      await cargarNotificacion()
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  return {
    notificacion,
    loading,
    error,
    marcarComoLeida,
    recargar: cargarNotificacion,
  }
}
