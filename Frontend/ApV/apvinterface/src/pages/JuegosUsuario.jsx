import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contex/AuthContext'
import { useJuegosUsuario } from '../hooks/useJuegosUsuario'
import CabeceraUsuario from '../components/Cabecera/CabeceraUsuario'
import CabeceraInvitado from '../components/Cabecera/CabeceraInvitado'
import ListaJuegos from '../components/Juegos/ListaJuegos'

export default function JuegosUsuario() {
  const { userId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { usuario } = useAuth()
  const userNameFromState = location.state?.userName
  const { juegos, loading, error, userName } = useJuegosUsuario(userId, userNameFromState)

  return (
    <div className="min-h-screen bg-gray-900">
      {usuario ? <CabeceraUsuario /> : <CabeceraInvitado />}
      
      <main className="container mx-auto px-4 py-8">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
        >
          ← Volver
        </button>

        <h2 className="text-3xl font-bold text-white mb-6">
          Juegos de {userName || '...'}
        </h2>

        {loading ? (
          <p className="text-gray-400 text-center mt-10">Cargando juegos...</p>
        ) : error ? (
          <div className="bg-red-600 text-white px-4 py-3 rounded-lg max-w-md mx-auto">
            {error}
          </div>
        ) : juegos.length > 0 ? (
          <ListaJuegos lista={juegos} />
        ) : (
          <div className="text-center mt-10">
            <p className="text-gray-400">
              Este usuario no ha subido ningún juego todavía.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
