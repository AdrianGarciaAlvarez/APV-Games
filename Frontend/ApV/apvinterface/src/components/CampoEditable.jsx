import { useState, useEffect } from 'react'

function CampoEditable({ 
  nombreCampo, 
  valorInicial, 
  onCampoModificado, 
  editable = true,
  tipo = 'text',
  multilinea = false,
  etiqueta,                 // etiqueta legible opcional
  claseTexto = 'text-white font-semibold', // NUEVO: clase para el texto mostrado
}) {
  const [estaEditando, setEstaEditando] = useState(false)
  const [valor, setValor] = useState(valorInicial)

  useEffect(() => {
    setValor(valorInicial)
  }, [valorInicial])

  const manejarCambio = (e) => {
    const nuevoValor = e.target.value
    setValor(nuevoValor)
    onCampoModificado(nombreCampo, nuevoValor)
  }

  const manejarBlur = () => {
    setEstaEditando(false)
  }

  const label = etiqueta ?? ''

  return (
    <div className="flex items-center gap-3 border-b border-gray-700 pb-3">
      {label && (
        <span className="text-gray-400 whitespace-nowrap">{label}</span>
      )}

      <div className="flex items-center gap-2 flex-1">
        {estaEditando && editable ? (
          multilinea ? (
            <textarea
              value={valor}
              onChange={manejarCambio}
              onBlur={manejarBlur}
              autoFocus
              rows={4}
              className="flex-1 px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 resize-none"
            />
          ) : (
            <input
              type={tipo}
              value={valor}
              onChange={manejarCambio}
              onBlur={manejarBlur}
              autoFocus
              className="flex-1 px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500"
            />
          )
        ) : (
          <div className="flex items-center gap-2 flex-1 justify-between">
            <span className={`${claseTexto} break-words flex-1`}>
              {multilinea ? (
                <span className="whitespace-pre-wrap">{valor}</span>
              ) : (
                valor
              )}
            </span>
            {editable && (
              <button
                onClick={() => setEstaEditando(true)}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default CampoEditable