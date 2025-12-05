import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './contex/AuthContext'
import CabeceraInvitado from './components/Cabecera/CabeceraInvitado'
import CabeceraUsuario from './components/Cabecera/CabeceraUsuario'

function Buscador() {
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const [termino, setTermino] = useState('')

  const handleBuscar = () => {
    console.log('Buscando:', termino)
    // Aquí implementarás la búsqueda cuando esté lista
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {usuario ? <CabeceraUsuario /> : <CabeceraInvitado />}
      <main className="container mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold text-white mb-6">Buscar Juegos</h2>

        <div className="max-w-2xl mx-auto">
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="Nombre del juego, categoría..."
              value={termino}
              onChange={(e) => setTermino(e.target.value)}
              className="flex-1 px-4 py-3 bg-gray-800 text-white rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={handleBuscar}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Buscar
            </button>
          </div>
        </div>

        <p className="text-gray-400 text-center mt-10">
          Funcionalidad de búsqueda en desarrollo...
        </p>
      </main>
    </div>
  )
}

export default Buscador