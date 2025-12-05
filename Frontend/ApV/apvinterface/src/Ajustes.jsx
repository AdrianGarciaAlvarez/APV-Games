import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './contex/AuthContext'
import CabeceraUsuario from './components/Cabecera/CabeceraUsuario'
import CabeceraInvitado from './components/Cabecera/CabeceraInvitado'

export default function Ajustes() {
  const { usuario, setUsuario } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleLogout = async () => {
    setError(null)
    setLoading(true)
    
    try {
      const response = await fetch('http://localhost:5261/api/usuarios/logout', {
        method: 'POST',
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('Error al cerrar sesión')
      }

      setUsuario(null)
      localStorage.removeItem('usuario')
      
      navigate('/')
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {usuario ? <CabeceraUsuario /> : <CabeceraInvitado />}
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto bg-gray-800 rounded-lg shadow-xl p-8">
          <h2 className="text-3xl font-bold text-white mb-6">Ajustes de cuenta</h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-gray-300 mb-2">Usuario</label>
              <input 
                type="text"
                value={usuario?.nombre || ''}
                disabled
                className="w-full px-4 py-2 bg-gray-700 text-gray-400 rounded-lg border border-gray-600"
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-2">Email</label>
              <input 
                type="email"
                value={usuario?.email || ''}
                disabled
                className="w-full px-4 py-2 bg-gray-700 text-gray-400 rounded-lg border border-gray-600"
              />
            </div>

            {error && (
              <div className="bg-red-600 text-white px-4 py-2 rounded-lg">
                {error}
              </div>
            )}

            <div className="pt-4 border-t border-gray-700">
              <button
                onClick={handleLogout}
                disabled={loading}
                className="w-full px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold disabled:bg-gray-600 disabled:cursor-not-allowed"
              >
                {loading ? 'Cerrando sesión...' : 'Cerrar sesión'}
              </button>
            </div>

            <p className="text-gray-400 text-sm">
              Funcionalidad de edición en desarrollo...
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}