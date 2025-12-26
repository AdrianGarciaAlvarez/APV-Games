import { Valoracion } from './Valoracion'

export function ListaValoraciones({ valoraciones, loading, error, usuario, onActualizado, onToggleLike }) {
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
        {valoraciones.map((val) => {
          const esDelUsuario = usuario && 
            String(val.usuarioNombre || '').toLowerCase() === 
            String(usuario.nombre || '').toLowerCase()

          return (
            <Valoracion 
              key={val.id} 
              valoracion={val} 
              esDelUsuario={esDelUsuario}
              onActualizado={onActualizado}
              onToggleLike={onToggleLike}
            />
          )
        })}
      </div>
    </div>
  )
}
