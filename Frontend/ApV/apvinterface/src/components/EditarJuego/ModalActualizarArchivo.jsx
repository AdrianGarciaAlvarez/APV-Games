import ModalGenerico from '../ModalGenerico'

export function ModalActualizarArchivo({
  visible,
  onCerrar,
  nuevaVersion,
  setNuevaVersion,
  nuevoArchivo,
  onArchivoChange,
  onActualizar,
  actualizandoArchivo,
  formatearTamaño,
}) {
  return (
    <ModalGenerico visible={visible} onCerrar={onCerrar}>
      <h2 className="text-2xl font-bold text-white mb-6">Actualizar Archivo del Juego</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-gray-300 mb-2">Nueva versión</label>
          <input 
            type="text"
            value={nuevaVersion}
            onChange={(e) => setNuevaVersion(e.target.value)}
            placeholder="Ej: 2.0.0"
            className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-purple-500"
          />
        </div>

        <div>
          <label className="block text-gray-300 mb-2">
            Archivo del juego (zip/rar/7z/exe/apk)
          </label>
          <input 
            type="file"
            accept=".zip,.rar,.7z,.exe,.apk"
            onChange={onArchivoChange}
            className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-purple-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-purple-600 file:text-white hover:file:bg-purple-700"
          />
          {nuevoArchivo && (
            <p className="mt-2 text-sm text-gray-400">
              Archivo seleccionado: {nuevoArchivo.name} ({formatearTamaño(nuevoArchivo.size)})
            </p>
          )}
        </div>
      </div>

      <div className="flex gap-4 mt-6">
        <button
          onClick={onCerrar}
          disabled={actualizandoArchivo}
          className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          onClick={onActualizar}
          disabled={actualizandoArchivo || !nuevoArchivo || !nuevaVersion.trim()}
          className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {actualizandoArchivo ? 'Actualizando...' : 'Actualizar'}
        </button>
      </div>
    </ModalGenerico>
  )
}
