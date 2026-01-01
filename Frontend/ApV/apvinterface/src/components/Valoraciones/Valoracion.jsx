import { useState } from 'react'
import { useEditarValoracion } from '../../hooks/useEditarValoracion'
import { FormularioEditarValoracion } from './FormularioEditarValoracion'

export function Valoracion({ valoracion, esDelUsuario, onActualizado, onToggleLike }) {
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false)
  const [dandoLike, setDandoLike] = useState(false)

  const {
    editando,
    setEditando,
    guardando,
    error,
    actualizarValoracion,
    eliminarValoracion,
  } = useEditarValoracion(valoracion.id, onActualizado)

  const handleEliminar = async () => {
    try {
      await eliminarValoracion()
      setMostrarConfirmacion(false)
    } catch (err) {
      console.error(err)
    }
  }

  const handleLike = async () => {
    if (!onToggleLike) return
    try {
      setDandoLike(true)
      await onToggleLike(valoracion.id)
    } catch (err) {
      console.error('Error al dar like:', err)
    } finally {
      setDandoLike(false)
    }
  }

  return (
    <div className="border border-gray-700 rounded-lg p-4">
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white font-semibold">
              {valoracion.usuarioNombre || 'Usuario anónimo'}
            </span>
            {!editando && (
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }, (_, i) => (
                  <span
                    key={i}
                    className={`text-lg ${
                      i < valoracion.puntuacion ? 'text-yellow-400' : 'text-gray-600'
                    }`}
                  >
                    ★
                  </span>
                ))}
              </div>
            )}
          </div>

          {!editando ? (
            <>
              {valoracion.comentario && (
                <p className="text-gray-300 whitespace-pre-wrap text-sm">
                  {valoracion.comentario}
                </p>
              )}

              {/* Contador de likes y botón */}
              {onToggleLike && (
                <div className="flex items-center gap-3 mt-3">
                  {/* Contador de likes */}
                  <div className="flex items-center gap-1 text-gray-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                    </svg>
                    <span className="text-sm">{valoracion.likesCount || 0}</span>
                  </div>

                  {/* Botón de like (solo si NO es del usuario) */}
                  {!esDelUsuario && (
                    <button
                      onClick={handleLike}
                      disabled={dandoLike}
                      className={`flex items-center gap-1 px-3 py-1 rounded-lg transition-colors text-sm ${
                        valoracion.likedByCurrentUser
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      } disabled:opacity-50`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                      </svg>
                      {valoracion.likedByCurrentUser ? 'Me gusta' : 'Like'}
                    </button>
                  )}
                </div>
              )}

              {/* Botones de editar/eliminar solo si es del usuario */}
              {esDelUsuario && (
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => setEditando(true)}
                    className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => setMostrarConfirmacion(true)}
                    className="px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                  >
                    Eliminar
                  </button>
                </div>
              )}
            </>
          ) : (
            <FormularioEditarValoracion
              valoracionInicial={valoracion}
              onGuardar={actualizarValoracion}
              onCancelar={() => setEditando(false)}
              guardando={guardando}
            />
          )}

          {error && (
            <div className="mt-2 px-3 py-2 rounded-lg bg-red-600 text-white text-sm">
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Modal de confirmación de eliminación */}
      {mostrarConfirmacion && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-white mb-3">Confirmar eliminación</h3>
            <p className="text-gray-300 mb-6">
              ¿Estás seguro de que quieres eliminar tu valoración?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setMostrarConfirmacion(false)}
                disabled={guardando}
                className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleEliminar}
                disabled={guardando}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold disabled:opacity-50"
              >
                {guardando ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
