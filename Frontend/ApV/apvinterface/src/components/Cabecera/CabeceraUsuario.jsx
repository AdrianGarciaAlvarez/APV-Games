import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../../contex/AuthContext'
import { useNavigate } from 'react-router-dom'
import logo from '../../assets/logo.png'
import imagenUsuario from '../../assets/usuario.jpg'

function CabeceraUsuario() {
  const navigate = useNavigate()
  const { setUsuario, esAdmin } = useAuth()
  const [menuAbierto, setMenuAbierto] = useState(false)
  const menuRef = useRef(null)

  const handleLogout = async () => {
    try {
      // Llamar al endpoint de logout
      await fetch('http://localhost:5261/api/usuarios/logout', {
        method: 'POST',
        credentials: 'include',
      })
    } catch (err) {
      console.error('Error al cerrar sesión:', err)
    } finally {
      // Limpiar estado local independientemente del resultado
      setUsuario(null)
      localStorage.removeItem('usuario')
      navigate('/')
    }
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuAbierto(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="bg-gray-800 shadow-lg">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <img 
          src={logo}
          alt="APV Games"
          className="h-12 sm:h-16 md:h-20 cursor-pointer hover:opacity-80 transition-opacity"
          onClick={() => navigate('/')}
        />
        
        <div className="flex gap-4 items-center">
          <button
            onClick={() => navigate('/buscador')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Buscar
          </button>
          
          {esAdmin ? (
            <button
              onClick={() => navigate('/admin')}
              className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-semibold"
            >
              👤 Panel Admin
            </button>
          ) : (
            <>
              <button
                onClick={() => navigate('/mis-juegos')}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Mis Juegos
              </button>
              <button
                onClick={() => navigate('/subida')}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                Subir Juego
              </button>
            </>
          )}
          
          {/* Menú de usuario */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuAbierto(!menuAbierto)}
              className="w-10 h-10 rounded-full overflow-hidden border-2 border-gray-600 hover:border-gray-400 transition-colors"
            >
              <img 
                src={imagenUsuario} 
                alt="Usuario"
                className="w-full h-full object-cover bg-gray-700"
              />
            </button>

            {menuAbierto && (
              <div className="absolute right-0 mt-2 w-48 bg-gray-700 rounded-lg shadow-xl py-2 z-50">
                <button
                  onClick={() => {
                    setMenuAbierto(false)
                    navigate('/historial')
                  }}
                  className="w-full text-left px-4 py-2 text-white hover:bg-gray-600 transition-colors"
                >
                  Historial
                </button>
                <button
                  onClick={() => {
                    setMenuAbierto(false)
                    navigate('/ajustes')
                  }}
                  className="w-full text-left px-4 py-2 text-white hover:bg-gray-600 transition-colors"
                >
                  Ajustes de cuenta
                </button>
                <button
                  onClick={() => {
                    setMenuAbierto(false)
                    handleLogout()
                  }}
                  className="w-full text-left px-4 py-2 text-white hover:bg-gray-600 transition-colors"
                >
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default CabeceraUsuario