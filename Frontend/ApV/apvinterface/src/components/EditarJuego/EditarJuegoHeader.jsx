
export function EditarJuegoHeader({ onVolver, onEditarPortada, onActualizarArchivo }) {
  return (
    <div className="flex justify-between items-center mb-6 gap-2 flex-wrap">
      <button
        onClick={onVolver}
        className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
      >
        ← Volver a Mis Juegos
      </button>

      <div className="flex gap-2">
        <button
          onClick={onEditarPortada}
          className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-semibold flex items-center gap-2"
        >
          {/* icono portada */}
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M4 3a1 1 0 00-1 1v12a1 1 0 001 1h12a1 1 0 001-1V8.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0010.586 2H4zm8 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Editar portada
        </button>

        <button
          onClick={onActualizarArchivo}
          className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold flex items-center gap-2"
        >
          {/* icono archivo */}
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
          Actualizar Archivo
        </button>
      </div>
    </div>
  )
}