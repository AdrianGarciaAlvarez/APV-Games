import { useState } from 'react'

export const useGestionReportes = () => {
  const [actualizando, setActualizando] = useState(false)
  const [error, setError] = useState(null)

  const actualizarEstadoReporte = async (reporteId, nuevoEstado, nota = null) => {
    setActualizando(true)
    setError(null)

    try {
      // Construir el body solo con las propiedades necesarias
      const body = {
        // El backend ahora espera el estado como string (Pendiente, Activo, Revisado, Desestimado)
        Status: nuevoEstado
      }
      
      // Solo agregar AdminNote si tiene valor
      if (nota && nota.trim() !== '') {
        body.AdminNote = nota
      }

      const response = await fetch(
        `http://localhost:5261/api/admin/reportes/${reporteId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify(body),
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Error al actualizar el reporte')
      }

      return true
    } catch (err) {
      setError(err.message)
      return false
    } finally {
      setActualizando(false)
    }
  }

  const eliminarJuego = async (gameId) => {
    setActualizando(true)
    setError(null)

    try {
      const response = await fetch(
        `http://localhost:5261/api/admin/juegos/${gameId}`,
        {
          method: 'DELETE',
          credentials: 'include',
        }
      )

      if (!response.ok) {
        throw new Error('Error al eliminar el juego')
      }

      return true
    } catch (err) {
      setError(err.message)
      return false
    } finally {
      setActualizando(false)
    }
  }

  const desestrimarNotificacion = async (notificationId) => {
    setActualizando(true)
    setError(null)

    try {
      const response = await fetch(
        `http://localhost:5261/api/admin/notificaciones/${notificationId}?accion=desestimar`,
        {
          method: 'PATCH',
          credentials: 'include',
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Error al desestimar la notificación')
      }

      return true
    } catch (err) {
      setError(err.message)
      return false
    } finally {
      setActualizando(false)
    }
  }

  return {
    actualizarEstadoReporte,
    eliminarJuego,
    desestrimarNotificacion,
    actualizando,
    error,
  }
}
