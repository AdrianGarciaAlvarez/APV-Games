import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contex/AuthContext'
import CabeceraInvitado from '../components/Cabecera/CabeceraInvitado'
import CabeceraUsuario from '../components/Cabecera/CabeceraUsuario'
import SelectorCategorias from '../components/SelectorCategorias'
import { ArchivoJuegoInput } from '../components/SubidaJuego/ArchivoJuegoInput'
import { EstadoSubida } from '../components/SubidaJuego/EstadoSubida'
import { PortadaJuegoInput } from '../components/SubidaJuego/PortadaJuegoInput'
import { useSubidaJuego } from '../hooks/useSubidaJuego'

export default function SubidaJuego() {
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const subida = useSubidaJuego(() => navigate('/'))

  return (
    <div className="min-h-screen bg-gray-900">
      
      {usuario ? <CabeceraUsuario /> : <CabeceraInvitado />}
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto bg-gray-800 rounded-lg shadow-xl p-8">
          <h2 className="text-3xl font-bold text-white mb-6">Subir Juego</h2>
          <form onSubmit={subida.manejarEnvio} className="space-y-6">
            <ArchivoJuegoInput
              inputRef={subida.archivoInputRef}
              onChange={subida.manejarArchivo}
              disabled={subida.subiendo}
            />

            <PortadaJuegoInput
              inputRef={subida.imageInputRef}
              onChange={subida.manejarImagenPortada}
              onEliminar={subida.eliminarImagenPortada}
              previewImage={subida.previewImage}
              disabled={subida.subiendo}
            />

            <div>
              <label className="block text-gray-300 mb-2">Nombre del juego</label>
              <input
                type="text"
                name="nombreJuego"
                value={subida.formulario.nombreJuego}
                onChange={subida.manejarCambio}
                required
                disabled={subida.subiendo}
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-2">Descripción</label>
              <textarea
                name="descripcion"
                value={subida.formulario.descripcion}
                onChange={subida.manejarCambio}
                rows={4}
                required
                disabled={subida.subiendo}
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 resize-none disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-2">Versión</label>
              <input
                type="text"
                name="version"
                value={subida.formulario.version}
                onChange={subida.manejarCambio}
                required
                disabled={subida.subiendo}
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 disabled:opacity-50"
              />
            </div>

            <SelectorCategorias
              categoriasSeleccionadas={subida.formulario.categorias}
              onCambio={subida.manejarCambioCategorias}
              requerido={true}
              disabled={subida.subiendo}
            />

            <button
              type="submit"
              disabled={subida.subiendo}
              className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
              {subida.subiendo ? 'Subiendo...' : 'Subir Juego'}
            </button>

            <EstadoSubida
              status={subida.status}
              progreso={subida.progreso}
              subiendo={subida.subiendo}
            />
          </form>
        </div>
      </main>
    </div>
  )
}
