import { useAuth } from '../contex/AuthContext'
import { useHistorialDescargas } from '../hooks/useHistorialDescargas'
import CabeceraUsuario from '../components/Cabecera/CabeceraUsuario'
import CabeceraInvitado from '../components/Cabecera/CabeceraInvitado'
import ListaJuegos from '../components/Juegos/ListaJuegos'

export default function Historial() {
  const { usuario } = useAuth()
  const { juegos, loading, error } = useHistorialDescargas(usuario?.userId)

  if (!usuario) {
    return (
      <div className="min-h-screen bg-gray-900">
        <CabeceraInvitado />
        <main className="container mx-auto px-4 py-8">
          <div className="bg-red-600 text-white px-4 py-3 rounded-lg max-w-md mx-auto">
            Debes iniciar sesión para ver tu historial
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <CabeceraUsuario />
      
      <main className="container mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold text-white mb-6">Historial de Descargas</h2>

        {loading ? (
          <p className="text-gray-400 text-center mt-10">Cargando historial...</p>
        ) : error ? (
          <div className="bg-red-600 text-white px-4 py-3 rounded-lg max-w-md mx-auto">
            {error}
          </div>
        ) : juegos.length > 0 ? (
          <ListaJuegos lista={juegos} />
        ) : (
          <div className="text-center mt-10">
            <p className="text-gray-400">
              Aún no has descargado ningún juego.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
