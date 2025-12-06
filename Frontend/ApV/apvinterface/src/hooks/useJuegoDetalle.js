import { useEffect, useState } from 'react'

export function useJuegoDetalle(id) {
  const [juego, setJuego] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const cargarJuego = async () => {
      try {
        const response = await fetch(`http://localhost:5261/api/juegos/${id}`, {
          method: 'GET',
          credentials: 'include',
        })

        if (!response.ok) throw new Error('Error al cargar el juego')

        const data = await response.json()
        setJuego(data)
      } catch (err) {
        console.error('Error al obtener el juego:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (id) cargarJuego()
  }, [id])

  return { juego, setJuego, loading, error }
}
