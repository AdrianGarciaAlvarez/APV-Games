import { useState, useEffect } from 'react'

export const useJuegosMejorValorados = () => {
  const [juegos, setJuegos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const cargarJuegos = async () => {
      try {
        setLoading(true)
        const response = await fetch('http://localhost:5261/api/juegos/mejor-valorados', {
          method: 'GET',
          credentials: 'include',
        })

        if (!response.ok) {
          throw new Error('Error al cargar los juegos mejor valorados')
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

    cargarJuegos()
  }, [])

  return { juegos, loading, error }
}
