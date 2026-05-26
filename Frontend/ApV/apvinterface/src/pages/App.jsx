import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contex/AuthContext'
import CabeceraInvitado from '../components/Cabecera/CabeceraInvitado'
import CabeceraUsuario from '../components/Cabecera/CabeceraUsuario'
import ListaJuegos from '../components/Juegos/ListaJuegos'
import Footer from '../components/Footer'
import { useJuegosMejorValorados } from '../hooks/useJuegosMejorValorados'

function App() {
  const { usuario } = useAuth()
  const [juegos, setJuegos] = useState([])
  const { juegos: juegosValorados, loading: loadingValorados } = useJuegosMejorValorados()
  const navigate = useNavigate()

  useEffect(() => {
    fetch('/api/juegos/populares', {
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
    <div className="min-h-screen bg-gray-900 flex flex-col">
      {usuario ? <CabeceraUsuario /> : <CabeceraInvitado />}

      <main className="container mx-auto px-4 py-8 flex-grow">
        {/* Mensaje de bienvenida */}
        <div className="mb-12">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg shadow-xl p-8 md:p-12">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Bienvenido a APV Games
            </h1>
            <p className="text-lg text-indigo-100 mb-6">
              La plataforma definitiva para descubrir y compartir videojuegos independientes. 
              Explora miles de juegos creados por desarrolladores apasionados de todo el mundo.
            </p>
            <div className="flex gap-4 flex-wrap">
              <a
                onClick={() => navigate('/buscador')}
                className="px-6 py-3 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-indigo-50 transition-colors"
              >
                🔍 Explorar juegos
              </a>
              {usuario && (
                <a
                  onClick={() => navigate('/subida')}
                  className="px-6 py-3 bg-indigo-700 text-white rounded-lg font-semibold hover:bg-indigo-800 transition-colors"
                >
                  ⬆️ Subir mi juego
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Juegos populares */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-white mb-6">🔥 Juegos Populares</h2>
          {juegos.length > 0 ? (
            <ListaJuegos lista={juegos} />
          ) : (
            <p className="text-gray-400 text-center mt-10">
              No hay juegos disponibles en este momento.
            </p>
          )}
        </section>

        {/* Juegos mejor valorados */}
        <section>
          <h2 className="text-3xl font-bold text-white mb-6">⭐ Mejor Valorados</h2>
          {loadingValorados ? (
            <p className="text-gray-400 text-center">Cargando juegos mejor valorados...</p>
          ) : juegosValorados.length > 0 ? (
            <ListaJuegos lista={juegosValorados} />
          ) : (
            <p className="text-gray-400 text-center">
              Aún no hay juegos valorados en la plataforma.
            </p>
          )}
        </section>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  )
}

export default App
