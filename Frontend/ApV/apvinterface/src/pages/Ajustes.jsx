import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contex/AuthContext'
import CabeceraUsuario from '../components/Cabecera/CabeceraUsuario'
import CabeceraInvitado from '../components/Cabecera/CabeceraInvitado'
import CampoEditable from '../components/CampoEditable'
import NotificacionExito from '../components/NotificacionExito'

export default function Ajustes() {
  const { usuario, setUsuario } = useAuth()
  const navigate = useNavigate()
  
  const [usuarioEditable, setUsuarioEditable] = useState({
    nombre: usuario?.nombre || '',
    email: usuario?.email || '',
  })
  
  const [usuarioOriginal] = useState({
    nombre: usuario?.nombre || '',
    email: usuario?.email || '',
  })

  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [mostrarNotificacion, setMostrarNotificacion] = useState(false)

  const camposModificados = Object.keys(usuarioEditable).reduce((acc, key) => {
    if (usuarioEditable[key] !== usuarioOriginal[key]) {
      acc[key] = usuarioEditable[key]
    }
    return acc
  }, {})

  const handleCampoModificado = (nombreCampo, nuevoValor) => {
    setUsuarioEditable(prev => ({
      ...prev,
      [nombreCampo]: nuevoValor
    }))
    setError(null)
  }

  const handleGuardarCambios = async () => {
    setError(null)
    setLoading(true)

    try {
      const response = await fetch(`http://localhost:5261/api/usuarios/${usuario.userId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          Id: usuario.userId,
          Nombre: usuarioEditable.nombre,
          Email: usuarioEditable.email,
          Password: '',
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => null)
        throw new Error(errorData?.error || 'Error al actualizar datos')
      }

      // Actualizar el contexto con los nuevos datos
      const usuarioActualizado = {
        ...usuario,
        nombre: usuarioEditable.nombre,
        email: usuarioEditable.email,
      }
      setUsuario(usuarioActualizado)
      localStorage.setItem('usuario', JSON.stringify(usuarioActualizado))

      setMostrarNotificacion(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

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

  const hayCambios = Object.keys(camposModificados).length > 0

  return (
    <div className="min-h-screen bg-gray-900 pb-24">
      {usuario ? <CabeceraUsuario /> : <CabeceraInvitado />}
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto bg-gray-800 rounded-lg shadow-xl p-8 mb-6">
          <h2 className="text-3xl font-bold text-white mb-6">Ajustes de cuenta</h2>
          
          <div className="space-y-6">
            {/* Nombre editable */}
            <div>
              <CampoEditable
                nombreCampo="nombre"
                etiqueta="Usuario"
                valorInicial={usuarioEditable.nombre}
                onCampoModificado={handleCampoModificado}
                editable={true}
              />
            </div>

            {/* Email editable */}
            <div>
              <CampoEditable
                nombreCampo="email"
                etiqueta="Email"
                valorInicial={usuarioEditable.email}
                onCampoModificado={handleCampoModificado}
                editable={true}
                tipo="email"
              />
            </div>

            {/* Errores */}
            {error && (
              <div className="bg-red-600 text-white px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Botón cerrar sesión */}
            <div className="pt-4 border-t border-gray-700">
              <button
                onClick={handleLogout}
                disabled={loading}
                className="w-full px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold disabled:bg-gray-600 disabled:cursor-not-allowed"
              >
                {loading ? 'Cerrando sesión...' : 'Cerrar sesión'}
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Barra inferior de guardar cambios */}
      {hayCambios && (
        <div className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 p-4 shadow-lg">
          <div className="container mx-auto px-4">
            <button
              onClick={handleGuardarCambios}
              disabled={loading}
              className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? 'Guardando...'
                : `Guardar ${Object.keys(camposModificados).length} cambio(s)`}
            </button>
          </div>
        </div>
      )}

      {/* Notificación de éxito */}
      {mostrarNotificacion && (
        <NotificacionExito
          mensaje="¡Datos actualizados correctamente!"
          duracion={2000}
          onCerrar={() => setMostrarNotificacion(false)}
        />
      )}
    </div>
  )
}