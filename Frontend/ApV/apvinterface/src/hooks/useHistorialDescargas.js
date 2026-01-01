import { useState, useEffect } from 'react'

export const useHistorialDescargas = (userId) => {
  const [juegos, setJuegos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!userId) {
      setLoading(false)
      return
    }

    const cargarHistorial = async () => {
      try {
        const response = await fetch(`http://localhost:5261/api/juegos/historial/${userId}`, {
          method: 'GET',
          credentials: 'include',
        })

        if (!response.ok) {
          throw new Error('Error al cargar el historial de descargas')
        }

        const data = await response.json()
        setJuegos(data)
      } catch (err) {
        console.error('Error:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    cargarHistorial()
  }, [userId])

  return { juegos, loading, error }
}
