export function PortadaJuegoInput({
  inputRef,
  onChange,
  onEliminar,
  previewImage,
  disabled = false,
}) {
  return (
    <div>
      <label className="block text-gray-300 mb-2">Imagen de portada (opcional)</label>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={onChange}
        disabled={disabled}
        className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-purple-600 file:text-white hover:file:bg-purple-700 disabled:opacity-50"
      />

      {previewImage && (
        <div className="mt-4 relative">
          <img
            src={previewImage}
            alt="Preview de portada"
            className="w-full max-h-64 object-cover rounded-lg border-2 border-gray-600"
          />
          <button
            type="button"
            onClick={onEliminar}
            disabled={disabled}
            className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}