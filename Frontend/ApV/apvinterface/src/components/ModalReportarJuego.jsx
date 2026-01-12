import { useState } from 'react'
import ModalGenerico from './ModalGenerico'
import { useReportarJuego } from '../hooks/useReportarJuego'

const MOTIVOS_REPORTE = [
  { value: 'ContenidoInapropiado', label: 'Contenido Inapropiado' },
  { value: 'Copyright', label: 'Violación de Copyright' },
  { value: 'Bugs', label: 'Errores técnicos graves' },
  { value: 'Spam', label: 'Spam o contenido engañoso' },
  { value: 'Malware', label: 'Malware o software malicioso' },
]

export default function ModalReportarJuego({ visible, onCerrar, gameId, gameName }) {
  const [motivo, setMotivo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const { reportarJuego, enviando, error, exito } = useReportarJuego()

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!motivo || !descripcion.trim()) {
      return
    }

    const resultado = await reportarJuego(gameId, motivo, descripcion)
    
    if (resultado) {
      // Esperar 2 segundos antes de cerrar para que el usuario vea el mensaje de éxito
      setTimeout(() => {
        resetearFormulario()
        onCerrar()
      }, 2000)
    }
  }

  const resetearFormulario = () => {
    setMotivo('')
    setDescripcion('')
  }

  const handleCerrar = () => {
    if (!enviando) {
      resetearFormulario()
      onCerrar()
    }
  }

  return (
    <ModalGenerico visible={visible} onCerrar={handleCerrar}>
      <h2 className="text-2xl font-bold text-white mb-4">Reportar juego</h2>
      
      <p className="text-gray-300 mb-4">
        Vas a reportar <span className="font-semibold text-white">{gameName}</span>
      </p>

      {exito ? (
        <div className="bg-green-600 text-white px-4 py-3 rounded-lg mb-4">
          ✓ Reporte enviado correctamente. Será revisado por nuestro equipo.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-300 mb-2">Motivo del reporte *</label>
            <select
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              required
              disabled={enviando}
              className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 disabled:opacity-50"
            >
              <option value="">Selecciona un motivo</option>
              {MOTIVOS_REPORTE.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-gray-300 mb-2">
              Descripción * (10-500 caracteres)
            </label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              required
              minLength={10}
              maxLength={500}
              rows={5}
              disabled={enviando}
              placeholder="Describe el problema con el mayor detalle posible..."
              className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 resize-none disabled:opacity-50"
            />
            <p className="text-gray-400 text-sm mt-1">
              {descripcion.length}/500 caracteres
            </p>
          </div>

          {error && (
            <div className="bg-red-600 text-white px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div className="flex gap-4">
            <button
              type="button"
              onClick={handleCerrar}
              disabled={enviando}
              className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={enviando || !motivo || descripcion.length < 10}
              className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold disabled:opacity-50"
            >
              {enviando ? 'Enviando...' : 'Enviar reporte'}
            </button>
          </div>
        </form>
      )}
    </ModalGenerico>
  )
}
