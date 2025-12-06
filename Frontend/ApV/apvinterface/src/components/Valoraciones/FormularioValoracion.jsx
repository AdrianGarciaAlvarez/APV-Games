import { useState } from 'react'
import { RatingEstrellas } from './RatingEstrellas'

export function FormularioValoracion({ onEnviar, enviando, usuario }) {
  const [puntuacion, setPuntuacion] = useState(0)
  const [comentario, setComentario] = useState('')
  const [errorLocal, setErrorLocal] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorLocal(null)

    if (!usuario) {
      setErrorLocal('Debes iniciar sesión para valorar')
      return
    }

    if (puntuacion === 0) {
      setErrorLocal('Selecciona una puntuación')
      return
    }

    try {
      await onEnviar({ puntuacion, comentario })
      setComentario('')
      setPuntuacion(0)
    } catch (err) {
      setErrorLocal(err.message)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-gray-800 rounded-lg shadow-xl p-6 mb-6">
      <h2 className="text-2xl font-bold text-white mb-4">Añadir valoración</h2>

      {!usuario && (
        <p className="text-yellow-400 text-sm mb-4">
          Debes iniciar sesión para dejar una valoración.
        </p>
      )}

      <div className="mb-4">
        <span className="block text-gray-300 mb-2">Puntuación</span>
        <RatingEstrellas
          valor={puntuacion}
          onChange={setPuntuacion}
          disabled={enviando || !usuario}
        />
      </div>

      <div className="mb-4">
        <label className="block text-gray-300 mb-2">Comentario (opcional)</label>
        <textarea
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          rows={3}
          disabled={enviando || !usuario}
          className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 resize-none disabled:opacity-50"
        />
      </div>

      {errorLocal && (
        <p className="text-red-400 text-sm mb-3">{errorLocal}</p>
      )}

      <button
        type="submit"
        disabled={enviando || !usuario}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {enviando ? 'Enviando...' : 'Publicar valoración'}
      </button>
    </form>
  )
}
