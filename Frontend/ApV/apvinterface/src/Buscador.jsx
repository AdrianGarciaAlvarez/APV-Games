import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Buscador() {
  const navigate = useNavigate()
  const [termino, setTermino] = useState('')

  const handleBuscar = () => {
    console.log('Buscando:', termino)
    // Aquí implementarás la búsqueda cuando esté lista
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <header className="bg-gray-800 shadow-lg">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 
            className="text-2xl font-bold text-white cursor-pointer"
            onClick={() => navigate('/')}
          >
            APV Games
          </h1>
          
          <button
            onClick={() => navigate('/login')}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Login
          </button>
        </div>
      </header>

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