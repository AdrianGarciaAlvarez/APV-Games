import { useState, useEffect } from 'react'
import { useAuth } from './contex/AuthContext'
import CabeceraInvitado from './components/Cabecera/CabeceraInvitado'
import CabeceraUsuario from './components/Cabecera/CabeceraUsuario'
import ListaJuegosPopulares from './components/Juegos/ListaJuegosPopulares'

function App() {
  const { usuario } = useAuth()
  const [juegosPopulares, setJuegosPopulares] = useState([])

  useEffect(() => {
    fetch('http://localhost:5261/api/juegos/populares', {
      method: 'GET',
      credentials: 'include',
    })
      .then((res) => res.json())
      .then((data) => {
        setJuegosPopulares(data)
      })
      .catch((err) => {
        console.error('Error al obtener juegos populares:', err)
        setJuegosPopulares([])
      })
  }, [])

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Cabecera dinámica según autenticación */}
      {usuario ? <CabeceraUsuario /> : <CabeceraInvitado />}

      {/* Contenido principal */}
      <main className="container mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold text-white mb-6">Juegos Populares</h2>

        {juegosPopulares.length > 0 ? (
          <ListaJuegosPopulares lista={juegosPopulares} />
        ) : (
          <p className="text-gray-400 text-center mt-10">
            No hay juegos populares disponibles en este momento.
          </p>
        )}
      </main>
    </div>
  )
}

export default App
