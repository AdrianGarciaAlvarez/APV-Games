import { useNavigate } from 'react-router-dom'
import logo from '../../assets/logo.png'

function CabeceraInvitado() {
  const navigate = useNavigate()

  return (
    <header className="bg-gray-800 shadow-lg">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <img 
          src={logo}
          alt="APV Games"
          className="h-12 sm:h-16 md:h-20 cursor-pointer hover:opacity-80 transition-opacity"
          onClick={() => navigate('/')}
        />
        
        <div className="flex gap-4">
          <button
            onClick={() => navigate('/buscador')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Buscar
          </button>
          <button
            onClick={() => navigate('/login')}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Login
          </button>
        </div>
      </div>
    </header>
  )
}

export default CabeceraInvitado