export function ArchivoJuegoInput({ inputRef, onChange, disabled = false }) {
  return (
    <div>
      <label className="block text-gray-300 mb-2">Archivo del juego (zip/rar/7z/exe/apk)</label>
      <input
        ref={inputRef}
        type="file"
        accept=".zip,.rar,.7z,.exe,.apk"
        onChange={onChange}
        required
        disabled={disabled}
        className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white hover:file:bg-blue-700 disabled:opacity-50"
      />
    </div>
  )
}