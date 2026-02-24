import { useMemo, useState } from 'react'
import { useAuth } from '../contex/AuthContext'
import CabeceraInvitado from '../components/Cabecera/CabeceraInvitado'
import CabeceraUsuario from '../components/Cabecera/CabeceraUsuario'
import ListaJuegos from '../components/Juegos/ListaJuegos'
import SelectorCategorias from '../components/SelectorCategorias'

function Buscador() {
  const { usuario } = useAuth()
  const [termino, setTermino] = useState('')
  const [mostrarFiltros, setMostrarFiltros] = useState(false)

  const [categorias, setCategorias] = useState([])
  const [tamanioMinMB, setTamanioMinMB] = useState('')
  const [tamanioMaxMB, setTamanioMaxMB] = useState('')
  const [fechaDesde, setFechaDesde] = useState('')
  const [fechaHasta, setFechaHasta] = useState('')
  const [valoracionMinima, setValoracionMinima] = useState('')
  const [ordenarPor, setOrdenarPor] = useState(0)
  const [ordenDescendente, setOrdenDescendente] = useState(true)

  const [resultados, setResultados] = useState([])
  const [totalResultados, setTotalResultados] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)

  const ordenOpciones = useMemo(
    () => [
      { value: 0, name: 'FechaCreacion', label: 'Fecha de creación' },
      { value: 1, name: 'NumeroDescargas', label: 'Número de descargas' },
      { value: 2, name: 'Nombre', label: 'Nombre' },
      { value: 3, name: 'Tamaño', label: 'Tamaño' },
      { value: 4, name: 'Valoracion', label: 'Valoración' },
    ],
    []
  )

  const buildQueryString = () => {
    const params = new URLSearchParams()

    if (termino.trim()) params.append('Texto', termino.trim())
    if (categorias.length > 0) {
      categorias.forEach(cat => params.append('Categorias', cat))
    }
    if (tamanioMinMB !== '') params.append('TamañoMinMB', tamanioMinMB)
    if (tamanioMaxMB !== '') params.append('TamañoMaxMB', tamanioMaxMB)
    if (fechaDesde !== '') params.append('FechaDesde', fechaDesde)
    if (fechaHasta !== '') params.append('FechaHasta', fechaHasta)
    if (valoracionMinima !== '') params.append('ValoracionMinima', valoracionMinima)
    
    params.append('OrdenarPor', ordenarPor)
    params.append('OrdenDescendente', ordenDescendente)
    params.append('Pagina', '1')
    params.append('TamañoPagina', '20')

    return params.toString()
  }

  const buscarJuegos = async () => {
    setError(null)
    setCargando(true)

    try {
      const queryString = buildQueryString()
      const url = `http://localhost:5261/api/juegos${queryString ? `?${queryString}` : ''}`
      
      const response = await fetch(url, {
        method: 'GET',
        credentials: 'include',
      })

      if (!response.ok) {
        const text = await response.text()
        throw new Error(text || 'Error al realizar la búsqueda')
      }

      const data = await response.json()

      // El backend puede devolver un array o un DTO con { juegos, totalResultados, ... }
      if (Array.isArray(data)) {
        setResultados(data)
        setTotalResultados(data.length)
      } else {
        const juegos = data?.juegos ?? data?.Juegos ?? []
        const total = data?.totalResultados ?? data?.TotalResultados ?? null
        setResultados(juegos)
        setTotalResultados(total)
      }
    } catch (e) {
      console.error(e)
      setResultados([])
      setTotalResultados(null)
      setError(e?.message || 'Error al realizar la búsqueda')
    } finally {
      setCargando(false)
    }
  }

  const handleBuscar = (e) => {
    e?.preventDefault?.()
    buscarJuegos()
  }

  const handleAplicar = () => {
    buscarJuegos()
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {usuario ? <CabeceraUsuario /> : <CabeceraInvitado />}
      <main className="container mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold text-white mb-6">Buscar Juegos</h2>

        <div className="max-w-4xl mx-auto space-y-6">
          <form onSubmit={handleBuscar} className="bg-gray-800 rounded-lg shadow-xl p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <input
                type="text"
                placeholder="Nombre del juego..."
                value={termino}
                onChange={(e) => setTermino(e.target.value)}
                className="flex-1 px-4 py-3 bg-gray-900 text-white rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Buscar
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setMostrarFiltros((v) => !v)}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                {mostrarFiltros ? 'Ocultar filtros' : 'Mostrar filtros'}
              </button>

              <button
                type="button"
                onClick={handleAplicar}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                Aplicar
              </button>
            </div>

            {mostrarFiltros && (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <SelectorCategorias
                    categoriasSeleccionadas={categorias}
                    onCambio={setCategorias}
                    requerido={false}
                    disabled={cargando}
                  />
                </div>

                <div>
                  <p className="text-gray-300 font-semibold mb-2">Tamaño (MB)</p>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      placeholder="Mín"
                      value={tamanioMinMB}
                      onChange={(e) => setTamanioMinMB(e.target.value)}
                      className="px-4 py-3 bg-gray-900 text-white rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500"
                    />
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      placeholder="Máx"
                      value={tamanioMaxMB}
                      onChange={(e) => setTamanioMaxMB(e.target.value)}
                      className="px-4 py-3 bg-gray-900 text-white rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <p className="text-gray-300 font-semibold mb-2">Fecha</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-400 text-sm mb-1">Desde</label>
                      <input
                        type="date"
                        value={fechaDesde}
                        onChange={(e) => setFechaDesde(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-900 text-white rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 text-sm mb-1">Hasta</label>
                      <input
                        type="date"
                        value={fechaHasta}
                        onChange={(e) => setFechaHasta(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-900 text-white rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-gray-300 font-semibold mb-2">Valoración mínima</p>
                  <select
                    value={valoracionMinima}
                    onChange={(e) => setValoracionMinima(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-900 text-white rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Cualquiera</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                    <option value="5">5</option>
                  </select>
                </div>

                <div>
                  <p className="text-gray-300 font-semibold mb-2">Ordenar por</p>
                  <select
                    value={ordenarPor}
                    onChange={(e) => setOrdenarPor(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-gray-900 text-white rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500"
                  >
                    {ordenOpciones.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>

                  <label className="mt-3 flex items-center gap-2 text-gray-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ordenDescendente}
                      onChange={(e) => setOrdenDescendente(e.target.checked)}
                      className="accent-blue-500"
                    />
                    Descendente
                  </label>
                </div>
              </div>
            )}
          </form>

          {cargando ? (
            <p className="text-gray-400 text-center">Buscando...</p>
          ) : error ? (
            <div className="bg-red-600 text-white px-4 py-3 rounded-lg max-w-2xl mx-auto">
              {error}
            </div>
          ) : resultados.length > 0 ? (
            <div className="space-y-3">
              <p className="text-gray-400">
                {typeof totalResultados === 'number'
                  ? `Resultados: ${totalResultados}`
                  : `Resultados: ${resultados.length}`}
              </p>
              <ListaJuegos lista={resultados} />
            </div>
          ) : (
            <p className="text-gray-400 text-center">
              Escribe un nombre o aplica filtros para buscar.
            </p>
          )}
        </div>
      </main>
    </div>
  )
}

export default Buscador