import { useState, useEffect } from 'react'
import { useAuth } from './contex/AuthContext'
import CabeceraInvitado from './components/Cabecera/CabeceraInvitado'
import CabeceraUsuario from './components/Cabecera/CabeceraUsuario'
import ListaJuegos from './components/Juegos/ListaJuegos'

function App() {
  const { usuario } = useAuth()
  const [juegos, setJuegos] = useState([])

  useEffect(() => {
    fetch('http://localhost:5261/api/juegos/populares', {
      method: 'GET',
      credentials: 'include',
    })
      .then((res) => res.json())
      .then((data) => {
        setJuegos(data)
      })
      .catch((err) => {
        console.error('Error al obtener juegos:', err)
        setJuegos([])
      })
  }, [])

  return (
    <div className="min-h-screen bg-gray-900">
      {usuario ? <CabeceraUsuario /> : <CabeceraInvitado />}

      <main className="container mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold text-white mb-6">Juegos Populares</h2>

        {juegos.length > 0 ? (
          <ListaJuegos lista={juegos} />
        ) : (
          <p className="text-gray-400 text-center mt-10">
            No hay juegos disponibles en este momento.
          </p>
        )}
      </main>
    </div>
  )
}

export default App
