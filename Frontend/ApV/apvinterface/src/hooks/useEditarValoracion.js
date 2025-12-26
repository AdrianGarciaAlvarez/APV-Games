import { useState } from 'react'

export function useEditarValoracion(valoracionId, onActualizado) {
  const [editando, setEditando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState(null)

  const actualizarValoracion = async ({ puntuacion, comentario }) => {
    try {
      setGuardando(true)
      setError(null)

      const body = {
        Id: valoracionId,
        Puntuacion: puntuacion,
        Comentario: comentario,
      }

      const resp = await fetch(`http://localhost:5261/api/valoraciones/${valoracionId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!resp.ok) {
        const errBody = await resp.json().catch(() => null)
        throw new Error(errBody?.error || 'Error al actualizar la valoración')
      }

      setEditando(false)
      if (onActualizado) onActualizado()
    } catch (err) {
      console.error(err)
      setError(err.message)
      throw err
    } finally {
      setGuardando(false)
    }
  }

  const eliminarValoracion = async () => {
    try {
      setGuardando(true)
      setError(null)

      const resp = await fetch(`http://localhost:5261/api/valoraciones/${valoracionId}`, {
        method: 'DELETE',
        credentials: 'include',
      })

      if (!resp.ok) {
        const errBody = await resp.json().catch(() => null)
        throw new Error(errBody?.error || 'Error al eliminar la valoración')
      }

      if (onActualizado) onActualizado()
    } catch (err) {
      console.error(err)
      setError(err.message)
      throw err
    } finally {
      setGuardando(false)
    }
  }

  return {
    editando,
    setEditando,
    guardando,
    error,
    actualizarValoracion,
    eliminarValoracion,
  }
}