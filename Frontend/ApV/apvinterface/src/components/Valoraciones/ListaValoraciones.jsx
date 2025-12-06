export function ListaValoraciones({ valoraciones, loading, error }) {
  if (loading) {
    return (
      <div className="bg-gray-800 rounded-lg shadow-xl p-6 mt-4">
        <h2 className="text-2xl font-bold text-white mb-4">Valoraciones</h2>
        <p className="text-gray-400">Cargando valoraciones...</p>
      </div>
    )
  }

  return (
    <div className="bg-gray-800 rounded-lg shadow-xl p-6 mt-4 mb-8">
      <h2 className="text-2xl font-bold text-white mb-4">Valoraciones</h2>

      {error && (
        <p className="text-red-400 text-sm mb-3">
          Error al cargar valoraciones: {error}
        </p>
      )}

      {(!valoraciones || valoraciones.length === 0) && !error && (
        <p className="text-gray-400">Todavía no hay valoraciones.</p>
      )}

      <div className="space-y-4">
        {valoraciones.map((val, idx) => (
          <div
            key={idx}
            className="border border-gray-700 rounded-lg p-4"
          >
            <div className="flex justify-between items-center mb-2">
              <span className="text-white font-semibold">
                {val.usuarioNombre || 'Usuario anónimo'}
              </span>
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }, (_, i) => (
                  <span
                    key={i}
                    className={`text-lg ${
                      i < val.puntuacion ? 'text-yellow-400' : 'text-gray-600'
                    }`}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>
            {val.comentario && (
              <p className="text-gray-300 whitespace-pre-wrap">
                {val.comentario}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
