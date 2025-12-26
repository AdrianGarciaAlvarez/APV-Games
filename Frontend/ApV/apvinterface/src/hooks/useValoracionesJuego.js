import { useEffect, useState, useCallback } from 'react'

export function useValoracionesJuego(juegoId, usuario) {
  const [valoraciones, setValoraciones] = useState([])
  const [loadingValoraciones, setLoadingValoraciones] = useState(true)
  const [errorValoraciones, setErrorValoraciones] = useState(null)
  const [enviandoValoracion, setEnviandoValoracion] = useState(false)
  const [haValoradoUsuario, setHaValoradoUsuario] = useState(false)

  const calcularHaValorado = (lista) => {
    if (!usuario) return false
    const nombreUsuarioActual = (usuario.nombre || '').trim().toLowerCase()
    if (!nombreUsuarioActual) return false
    return lista.some(v =>
      ((v.usuarioNombre ?? v.UsuarioNombre ?? '').trim().toLowerCase()) === nombreUsuarioActual
    )
  }

  const cargarValoraciones = useCallback(async () => {
    try {
      setLoadingValoraciones(true)
      const resp = await fetch(`http://localhost:5261/api/valoraciones/juego/${juegoId}`, {
        credentials: 'include',
      })
      if (!resp.ok) throw new Error('Error al cargar valoraciones')
      const data = await resp.json()
      setValoraciones(data)
      setHaValoradoUsuario(calcularHaValorado(data))
    } catch (err) {
      console.error(err)
      setErrorValoraciones(err.message)
    } finally {
      setLoadingValoraciones(false)
    }
  }, [juegoId, usuario])

  useEffect(() => {
    if (juegoId) cargarValoraciones()
  }, [juegoId, cargarValoraciones])

  const addValoracion = async ({ puntuacion, comentario }) => {
    try {
      setEnviandoValoracion(true)
      setErrorValoraciones(null)

      const body = {
        VideojuegoId: String(juegoId),
        UsuarioId: String(usuario?.userId ?? ''),
        Puntuacion: puntuacion,
        Comentario: comentario,
      }

      const resp = await fetch('http://localhost:5261/api/valoraciones', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!resp.ok) {
        const errBody = await resp.json().catch(() => null)
        throw new Error(errBody?.error || 'Error al enviar la valoración')
      }

      setHaValoradoUsuario(true)

      await cargarValoraciones()
    } catch (err) {
      console.error(err)
      setErrorValoraciones(err.message)
      throw err
    } finally {
      setEnviandoValoracion(false)
    }
  }

  const toggleLike = async (valoracionId) => {
    try {
      const resp = await fetch(`http://localhost:5261/api/valoraciones/${valoracionId}/like`, {
        method: 'POST',
        credentials: 'include',
      })

      if (!resp.ok) {
        throw new Error('Error al dar/quitar like')
      }

      await cargarValoraciones()
    } catch (err) {
      console.error(err)
      throw err
    }
  }

  return {
    valoraciones,
    loadingValoraciones,
    errorValoraciones,
    enviandoValoracion,
    haValoradoUsuario,
    addValoracion,
    recargarValoraciones: cargarValoraciones,
    toggleLike,
  }
}
