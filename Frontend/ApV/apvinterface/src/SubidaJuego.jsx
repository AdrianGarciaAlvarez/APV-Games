import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './contex/AuthContext'
import CabeceraInvitado from './components/Cabecera/CabeceraInvitado'
import CabeceraUsuario from './components/Cabecera/CabeceraUsuario'

export default function SubidaJuego() {
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const [formulario, setFormulario] = useState({
    archivo: null,
    nombreJuego: '',
    descripcion: '',
    version: '',
    categorias: [],
    coverImage: null
  })
  const [previewImage, setPreviewImage] = useState(null)
  const [status, setStatus] = useState(null)
  const [progreso, setProgreso] = useState(0)
  const [subiendo, setSubiendo] = useState(false)
  const fakeTimer = useRef(null)
  const imageInputRef = useRef(null)

  const categoriasDisponibles = ['Accion', 'Terror', 'Aventura']

  const manejarCambio = (e) => {
    const { name, value } = e.target
    setFormulario((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const manejarArquivo = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      const extension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()
      const extensionesPermitidas = ['.zip', '.rar', '.7z', '.exe', '.apk']
      
      if (!extensionesPermitidas.includes(extension)) {
        setStatus({ 
          ok: false, 
          msg: `Tipo de archivo no permitido. Solo se aceptan: ${extensionesPermitidas.join(', ')}` 
        })
        e.target.value = '' 
        return
      }

      setFormulario((prev) => ({
        ...prev,
        archivo: file,
      }))
      setStatus(null) // Limpiar mensaje de error previo
    }
  }

  const manejarImagenPortada = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        setStatus({ ok: false, msg: 'Por favor selecciona un archivo de imagen válido' })
        return
      }

      setFormulario((prev) => ({
        ...prev,
        coverImage: file,
      }))

      // Crear preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewImage(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const eliminarImagenPortada = () => {
    setFormulario((prev) => ({
      ...prev,
      coverImage: null,
    }))
    setPreviewImage(null)
    if (imageInputRef.current) {
      imageInputRef.current.value = ''
    }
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
    
    // Agregar imagen de portada si existe
    if (formulario.coverImage) {
      formData.append('CoverImage', formulario.coverImage, formulario.coverImage.name)
    }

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
              categorias: [],
              coverImage: null
            })
            setPreviewImage(null)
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
      
      {usuario ? <CabeceraUsuario /> : <CabeceraInvitado />}
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto bg-gray-800 rounded-lg shadow-xl p-8">
          <h2 className="text-3xl font-bold text-white mb-6">Subir Juego</h2>
          
          <form onSubmit={manejarEnvio} className="space-y-6">
            <div>
              <label className="block text-gray-300 mb-2">Archivo del juego (zip/rar/7z/exe/apk)</label>
              <input 
                type="file" 
                accept=".zip,.rar,.7z,.exe,.apk" 
                onChange={manejarArquivo} 
                required 
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white hover:file:bg-blue-700"
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-2">Imagen de portada (opcional)</label>
              <input 
                ref={imageInputRef}
                type="file" 
                accept="image/*" 
                onChange={manejarImagenPortada} 
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-purple-600 file:text-white hover:file:bg-purple-700"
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
                    onClick={eliminarImagenPortada}
                    className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              )}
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
