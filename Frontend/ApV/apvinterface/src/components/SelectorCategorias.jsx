import { useState, useEffect } from 'react'

/**
 * Componente reutilizable para seleccionar categorías de juegos
 * Obtiene las categorías disponibles desde el backend y permite selección múltiple
 */
export default function SelectorCategorias({ 
  categoriasSeleccionadas = [], 
  onCambio, 
  requerido = false,
  disabled = false 
}) {
  const [categorias, setCategorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    cargarCategorias()
  }, [])

  const cargarCategorias = async () => {
    try {
      setCargando(true)
      setError(null)
      
      const response = await fetch('http://localhost:5261/api/juegos/categorias', {
        method: 'GET',
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('Error al cargar las categorías')
      }

      const data = await response.json()
      setCategorias(data)
    } catch (err) {
      console.error('Error al cargar categorías:', err)
      setError(err.message)
      // Fallback a categorías por defecto en caso de error
      setCategorias(['Terror', 'Accion', 'Aventura', 'Rol', 'Simulacion', 'Estrategia'])
    } finally {
      setCargando(false)
    }
  }

  const toggleCategoria = (categoria) => {
    if (disabled) return

    const nuevasCategoriasSeleccionadas = categoriasSeleccionadas.includes(categoria)
      ? categoriasSeleccionadas.filter(cat => cat !== categoria)
      : [...categoriasSeleccionadas, categoria]
    
    onCambio(nuevasCategoriasSeleccionadas)
  }

  if (cargando) {
    return (
      <div className="text-gray-400">
        Cargando categorías...
      </div>
    )
  }

  return (
    <div>
      <label className="block text-gray-300 mb-3">
        Categorías {requerido && '(selecciona al menos una)'}
      </label>
      
      {error && (
        <div className="text-yellow-400 text-sm mb-2">
          ⚠ {error} - Mostrando categorías por defecto
        </div>
      )}
      
      <div className="space-y-2">
        {categorias.map((categoria) => (
          <div key={categoria} className="flex items-center">
            <input 
              type="checkbox"
              id={`categoria-${categoria}`}
              value={categoria}
              checked={categoriasSeleccionadas.includes(categoria)}
              onChange={() => toggleCategoria(categoria)}
              disabled={disabled}
              className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 disabled:opacity-50"
            />
            <label 
              htmlFor={`categoria-${categoria}`} 
              className={`ml-2 text-gray-300 ${disabled ? 'opacity-50' : 'cursor-pointer'}`}
            >
              {categoria}
            </label>
          </div>
        ))}
      </div>
      
      {categoriasSeleccionadas.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="text-gray-400 text-sm">Seleccionadas:</span>
          {categoriasSeleccionadas.map((cat) => (
            <span
              key={cat}
              className="px-3 py-1 bg-purple-600 text-white rounded-full text-sm flex items-center gap-2"
            >
              {cat}
              {!disabled && (
                <button
                  type="button"
                  onClick={() => toggleCategoria(cat)}
                  className="hover:text-red-300 font-bold"
                  aria-label={`Quitar ${cat}`}
                >
                  ×
                </button>
              )}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
