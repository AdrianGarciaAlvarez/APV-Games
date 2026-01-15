
import { useEffect, useState } from 'react'

export function useJuegoEditable(id, usuario, navigate) {
  const [juego, setJuego] = useState(null)
  const [juegoOriginal, setJuegoOriginal] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [camposModificados, setCamposModificados] = useState({})
  const [guardando, setGuardando] = useState(false)
  const [mensajeError, setMensajeError] = useState(null)
  const [mostrarNotificacion, setMostrarNotificacion] = useState(false)

  const cargarJuego = async () => {
    try {
      setLoading(true)
      const response = await fetch(`http://localhost:5261/api/juegos/${id}`, {
        method: 'GET',
        credentials: 'include',
      })

      if (!response.ok) throw new Error('Error al cargar el juego')

      const data = await response.json()

      // Comprobar que el juego pertenece al usuario
      if (data.userId !== usuario?.userId) {
        navigate('/')
        return
      }

      setJuego(data)
      setJuegoOriginal(data)
    } catch (err) {
      console.error('Error al obtener el juego:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (id && usuario) {
      cargarJuego()
    }
  }, [id, usuario, navigate])

  const handleCampoModificado = (nombreCampo, valor) => {
    setJuego(prev => ({ ...prev, [nombreCampo]: valor }))

    if (!juegoOriginal) return

    if (valor !== juegoOriginal[nombreCampo]) {
      setCamposModificados(prev => ({ ...prev, [nombreCampo]: valor }))
    } else {
      setCamposModificados(prev => {
        const { [nombreCampo]: _, ...rest } = prev
        return rest
      })
    }
  }

  const handleGuardarCambios = async () => {
    if (Object.keys(camposModificados).length === 0) {
      setMensajeError('No hay cambios para guardar')
      return
    }

    try {
      setGuardando(true)
      setMensajeError(null)

      // De momento solo se actualizan nombre y descripción
      if (camposModificados.gameName || camposModificados.description) {
        const response = await fetch(`http://localhost:5261/api/juegos/${id}`, {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            gameName: camposModificados.gameName ?? juegoOriginal.gameName,
            description: camposModificados.description ?? juegoOriginal.description,
          }),
        })

        if (!response.ok) throw new Error('Error al actualizar información del juego')
      }

      const juegoActualizado = { ...juegoOriginal, ...camposModificados }
      setJuegoOriginal(juegoActualizado)
      setJuego(juegoActualizado)
      setCamposModificados({})
      setMostrarNotificacion(true)
    } catch (err) {
      console.error('Error al guardar cambios:', err)
      setMensajeError('Error al guardar cambios: ' + err.message)
    } finally {
      setGuardando(false)
    }
  }

  return {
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
    recargarJuego: cargarJuego,
  }
}
