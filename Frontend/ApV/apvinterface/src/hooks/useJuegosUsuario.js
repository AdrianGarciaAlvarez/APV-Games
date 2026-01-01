import { useState, useEffect } from 'react'

export const useJuegosUsuario = (userId, initialUserName = '') => {
  const [juegos, setJuegos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [userName, setUserName] = useState(initialUserName)

  useEffect(() => {
    if (!userId) {
      setLoading(false)
      return
    }

    const cargarJuegosUsuario = async () => {
      try {
        const response = await fetch(`http://localhost:5261/api/juegos/usuario/${userId}`, {
          method: 'GET',
          credentials: 'include',
        })

        if (!response.ok) {
          throw new Error('Error al cargar los juegos del usuario')
        }

        const data = await response.json()
        setJuegos(data)
        
        // Obtener el nombre del usuario del primer juego si no se proporcionó
        if (!initialUserName && data.length > 0 && data[0].userName) {
          setUserName(data[0].userName)
        }
      } catch (err) {
        console.error('Error:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    cargarJuegosUsuario()
  }, [userId])

  return { juegos, loading, error, userName }
}
