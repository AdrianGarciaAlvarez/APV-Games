import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './contex/AuthContext'
import CabeceraUsuario from './components/Cabecera/CabeceraUsuario'

export default function SubidaJuego() {
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const [formulario, setFormulario] = useState({
    archivo: null,
    nombreJuego: '',
    descripcion: '',
    version: '',
    categorias: []
  })
  const [status, setStatus] = useState(null)
  const [progreso, setProgreso] = useState(0)
  const [subiendo, setSubiendo] = useState(false)
  const fakeTimer = useRef(null)

  const categoriasDisponibles = ['Accion', 'Terror', 'Aventura']

  const manejarCambio = (e) => {
    const { name, value } = e.target
    setFormulario((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const manejarArquivo = (e) => {
    setFormulario((prev) => ({
      ...prev,
      archivo: e.target.files?.[0] ?? null,
    }))
  }

  const manejarCategorias = (e) => {
    const categoria = e.target.value
    setFormulario((prev) => {
      const categoriasActuales = prev.categorias.includes(categoria)
        ? prev.categorias.filter(cat => cat !== categoria)
        : [...prev.categorias, categoria]
      return {
        ...prev,
        categorias: categoriasActuales,
      }
    })
  }

  const manejarEnvio = async (e) => {
    e.preventDefault()

    if (!formulario.archivo) {
      setStatus({ ok: false, msg: 'Selecciona un archivo.' })
      return
    }

    if (formulario.categorias.length === 0) {
      setStatus({ ok: false, msg: 'Selecciona al menos una categoría.' })
      return
    }

    const formData = new FormData()
    formData.append('Archivo', formulario.archivo, formulario.archivo.name)
    formData.append('NombreJuego', formulario.nombreJuego)
    formData.append('Descripcion', formulario.descripcion)
    formData.append('Version', formulario.version)
    formulario.categorias.forEach(cat => formData.append('Categorias', cat))

    try {
      setStatus({ ok: null, msg: 'Enviando...' })
      setProgreso(5)
      setSubiendo(true)

      if (fakeTimer.current) clearInterval(fakeTimer.current)
      fakeTimer.current = setInterval(() => {
        setProgreso(prev => {
          if (prev < 60) return prev + 1
          clearInterval(fakeTimer.current)
          return prev
        })
      }, 250)

      await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest()
        xhr.open('POST', 'http://localhost:5261/api/juegos', true)
        xhr.withCredentials = true

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            if (fakeTimer.current) {
              clearInterval(fakeTimer.current)
              fakeTimer.current = null
            }
            const percent = Math.round((event.loaded / event.total) * 100)
            setProgreso(percent >= 100 ? 99 : percent)
          }
        }

        xhr.onload = () => {
          if (fakeTimer.current) {
            clearInterval(fakeTimer.current)
            fakeTimer.current = null
          }
          setSubiendo(false)
          if (xhr.status >= 200 && xhr.status < 300) {
            setProgreso(100)
            setStatus({ ok: true, msg: 'Subida correcta.' })
            setFormulario({
              archivo: null,
              nombreJuego: '',
              descripcion: '',
              version: '',
              categorias: []
            })
            setTimeout(() => {
              navigate('/')
            }, 700)
            resolve()
          } else {
            const texto = xhr.responseText || `Error ${xhr.status}`
            setStatus({ ok: false, msg: 'Error al subir: ' + texto })
            reject(new Error(texto))
          }
        }

        xhr.onerror = () => {
          if (fakeTimer.current) {
            clearInterval(fakeTimer.current)
            fakeTimer.current = null
          }
          setSubiendo(false)
          setStatus({ ok: false, msg: 'Error de conexión con el servidor' })
          reject(new Error('Network error'))
        }

        xhr.send(formData)
      })
    } catch (err) {
      console.error(err)
      if (fakeTimer.current) {
        clearInterval(fakeTimer.current)
        fakeTimer.current = null
      }
      setSubiendo(false)
      if (!status) setStatus({ ok: false, msg: err.message || 'Error en la subida.' })
    }
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <CabeceraUsuario />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto bg-gray-800 rounded-lg shadow-xl p-8">
          <h2 className="text-3xl font-bold text-white mb-6">Subir Juego</h2>
          
          <form onSubmit={manejarEnvio} className="space-y-6">
            <div>
              <label className="block text-gray-300 mb-2">Archivo (zip/rar/otros)</label>
              <input 
                type="file" 
                accept="*" 
                onChange={manejarArquivo} 
                required 
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white hover:file:bg-blue-700"
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-2">Nombre del juego</label>
              <input 
                type="text"
                name="nombreJuego" 
                value={formulario.nombreJuego} 
                onChange={manejarCambio}
                required 
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-2">Descripción</label>
              <textarea 
                name="descripcion" 
                value={formulario.descripcion} 
                onChange={manejarCambio}
                rows={4}
                required 
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-2">Versión</label>
              <input 
                type="text"
                name="version" 
                value={formulario.version} 
                onChange={manejarCambio}
                required 
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-3">Categorías (selecciona al menos una)</label>
              <div className="space-y-2">
                {categoriasDisponibles.map((categoria) => (
                  <div key={categoria} className="flex items-center">
                    <input 
                      type="checkbox"
                      id={`categoria-${categoria}`}
                      value={categoria}
                      checked={formulario.categorias.includes(categoria)}
                      onChange={manejarCategorias}
                      className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                    />
                    <label htmlFor={`categoria-${categoria}`} className="ml-2 text-gray-300">
                      {categoria}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <button 
              type="submit" 
              disabled={subiendo}
              className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
              {subiendo ? 'Subiendo...' : 'Subir Juego'}
            </button>
          </form>

          {subiendo && (
            <div className="mt-6">
              <div className="h-4 w-full bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-600 transition-all duration-200"
                  style={{ width: `${progreso}%` }}
                />
              </div>
              <div className="text-center text-gray-300 mt-2">{progreso}%</div>
            </div>
          )}

          {status && (
            <div className={`mt-6 px-4 py-3 rounded-lg ${
              status.ok 
                ? 'bg-green-600 text-white' 
                : status.ok === false 
                ? 'bg-red-600 text-white' 
                : 'bg-gray-700 text-gray-300'
            }`}>
              {status.msg}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
