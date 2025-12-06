import { useEffect, useState } from 'react'

export function useValoracionesJuego(juegoId, usuario) {
  const [valoraciones, setValoraciones] = useState([])
  const [loadingValoraciones, setLoadingValoraciones] = useState(true)
  const [errorValoraciones, setErrorValoraciones] = useState(null)
  const [enviandoValoracion, setEnviandoValoracion] = useState(false)
  const [haValoradoUsuario, setHaValoradoUsuario] = useState(false)

  const calcularHaValorado = (lista) => {
    if (!usuario) return false

    // nombre actual del usuario según AuthResponseDto (propiedad 'nombre' en minúscula)
    const nombreUsuarioActual = (usuario.nombre || '').trim().toLowerCase()
    if (!nombreUsuarioActual) return false

    return lista.some(v => {
      const nombreValoracion =
        (v.usuarioNombre ?? v.UsuarioNombre ?? '').trim().toLowerCase()

      return nombreValoracion && nombreValoracion === nombreUsuarioActual
    })
  }

  useEffect(() => {
    const cargarValoraciones = async () => {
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
    }

    if (juegoId) cargarValoraciones()
  }, [juegoId, usuario])

  const addValoracion = async ({ puntuacion, comentario }) => {
    try {
      setEnviandoValoracion(true)
      setErrorValoraciones(null)

      const body = {
        VideojuegoId: String(juegoId),
        UsuarioId: String(usuario?.userId ?? ''), // 'userId' en minúscula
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

      const listaResp = await fetch(`http://localhost:5261/api/valoraciones/juego/${juegoId}`, {
        credentials: 'include',
      })
      if (listaResp.ok) {
        const lista = await listaResp.json()
        setValoraciones(lista)
        setHaValoradoUsuario(calcularHaValorado(lista))
      }
    } catch (err) {
      console.error(err)
      setErrorValoraciones(err.message)
      throw err
    } finally {
      setEnviandoValoracion(false)
    }
  }

  return {
    valoraciones,
    loadingValoraciones,
    errorValoraciones,
    enviandoValoracion,
    haValoradoUsuario,
    addValoracion,
  }
}
