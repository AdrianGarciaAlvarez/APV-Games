import { useState } from 'react'
import { RatingEstrellas } from './RatingEstrellas'

export function FormularioEditarValoracion({ 
  valoracionInicial, 
  onGuardar, 
  onCancelar, 
  guardando 
}) {
  const [puntuacion, setPuntuacion] = useState(valoracionInicial.puntuacion)
  const [comentario, setComentario] = useState(valoracionInicial.comentario || '')
  const [errorLocal, setErrorLocal] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorLocal(null)

    if (puntuacion === 0) {
      setErrorLocal('Selecciona una puntuación')
      return
    }

    try {
      await onGuardar({ puntuacion, comentario })
    } catch (err) {
      setErrorLocal(err.message)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mt-3">
      {/* Puntuación */}
      <div>
        <label className="block text-gray-300 mb-2 text-sm">Puntuación</label>
        <div className="flex items-center gap-3">
          <RatingEstrellas
            valor={puntuacion}
            onChange={setPuntuacion}
            disabled={guardando}
          />
          {puntuacion > 0 && (
            <span className="text-gray-300 text-sm">
              {puntuacion} / 5
            </span>
          )}
        </div>
      </div>

      {/* Comentario */}
      <div>
        <label className="block text-gray-300 mb-2 text-sm">Comentario (opcional)</label>
        <textarea
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          rows={3}
          disabled={guardando}
          className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 resize-none disabled:opacity-50 text-sm"
        />
      </div>

      {/* Error local */}
      {errorLocal && (
        <div className="px-3 py-2 rounded-lg bg-red-600 text-white text-sm">
          {errorLocal}
        </div>
      )}

      {/* Botones */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancelar}
          disabled={guardando}
          className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={guardando}
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-sm disabled:opacity-50"
        >
          {guardando ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </div>
    </form>
  )
}