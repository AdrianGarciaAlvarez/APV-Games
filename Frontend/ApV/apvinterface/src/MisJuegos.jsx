import { useState, useEffect } from 'react'
import { useAuth } from './contex/AuthContext'
import CabeceraUsuario from './components/Cabecera/CabeceraUsuario'
import CabeceraInvitado from './components/Cabecera/CabeceraInvitado'
import ListaJuegosPopulares from './components/Juegos/ListaJuegos'

export default function MisJuegos() {
  const { usuario } = useAuth()
  const [misJuegos, setMisJuegos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const cargarMisJuegos = async () => {
      if (!usuario?.userId) {
        setError('Usuario no autenticado')
        setLoading(false)
        return
      }

      try {
        const response = await fetch(`http://localhost:5261/api/juegos/mis-juegos/${usuario.userId}`, {
          method: 'GET',
          credentials: 'include',
        })

        if (!response.ok) {
          throw new Error('Error al cargar tus juegos')
        }

        const data = await response.json()
        setMisJuegos(data)
      } catch (err) {
        console.error('Error al obtener mis juegos:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    cargarMisJuegos()
  }, [usuario])

  return (
    <div className="min-h-screen bg-gray-900">
      {usuario ? <CabeceraUsuario /> : <CabeceraInvitado />}
      
      <main className="container mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold text-white mb-6">Mis Juegos</h2>

        {loading ? (
          <p className="text-gray-400 text-center mt-10">Cargando tus juegos...</p>
        ) : error ? (
          <div className="bg-red-600 text-white px-4 py-3 rounded-lg max-w-md mx-auto">
            {error}
          </div>
        ) : misJuegos.length > 0 ? (
          <ListaJuegosPopulares lista={misJuegos} />
        ) : (
          <div className="text-center mt-10">
            <p className="text-gray-400 mb-4">
              Aún no has subido ningún juego.
            </p>
            <button
              onClick={() => window.location.href = '/subida'}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Subir mi primer juego
            </button>
          </div>
        )}
      </main>
    </div>
  )
}