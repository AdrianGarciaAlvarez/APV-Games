import { useState, useRef } from 'react'

export default function SubidaJuego({ onBack }) {
  const [formulario, setFormulario] = useState({
    archivo: null,
    nombreJuego: '',
    nombreUsuario: '',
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
    formData.append('NombreUsuario', formulario.nombreUsuario)
    formData.append('Descripcion', formulario.descripcion)
    formData.append('Version', formulario.version)
    formulario.categorias.forEach(cat => formData.append('Categorias', cat))

    try {
      setStatus({ ok: null, msg: 'Enviando...' })
      setProgreso(5)                 // muestra la barra rápido aunque la subida sea instantánea
      setSubiendo(true)

      // inicio de progreso "fake" para uploads muy rápidos o cuando servidor no informa bien
      if (fakeTimer.current) clearInterval(fakeTimer.current)
      fakeTimer.current = setInterval(() => {
        setProgreso(prev => {
          // avanza hasta 60% mientras no haya progreso real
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
            // limpiar timer fake cuando llega progreso real
            if (fakeTimer.current) {
              clearInterval(fakeTimer.current)
              fakeTimer.current = null
            }
            const percent = Math.round((event.loaded / event.total) * 100)
            // si llega 100% durante la transferencia colocamos 99% hasta que el servidor confirme
            setProgreso(percent >= 100 ? 99 : percent)
          }
        }

        xhr.onload = () => {
          // limpiar timer fake por si sigue corriendo
          if (fakeTimer.current) {
            clearInterval(fakeTimer.current)
            fakeTimer.current = null
          }
          setSubiendo(false)
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const data = xhr.responseText ? JSON.parse(xhr.responseText) : null
              console.log('Respuesta backend:', data)
            } catch (err) {
              console.log('Respuesta no JSON:', xhr.responseText)
            }
            // asegurar animación hasta 100% y mensaje final
            setProgreso(100)
            setStatus({ ok: true, msg: 'Subida correcta.' })
            // limpiar formulario
            setFormulario({
              archivo: null,
              nombreJuego: '',
              nombreUsuario: '',
              descripcion: '',
              version: '',
              categorias: []
            })
            setTimeout(() => {
              window.location.assign('http://localhost:5173')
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
    <div style={{ padding: 20 }}>
      <button onClick={onBack} style={{ marginBottom: 12 }}>Volver</button>
      <h2>Subir juego</h2>
      <form onSubmit={manejarEnvio}>
        <div style={{ marginBottom: 8 }}>
          <label>Archivo (zip/rar/otros):</label><br />
          <input type="file" accept="*" onChange={manejarArquivo} required />
        </div>

        <div style={{ marginBottom: 8 }}>
          <label>Nombre del juego:</label><br />
          <input 
            type="text"
            name="nombreJuego" 
            value={formulario.nombreJuego} 
            onChange={manejarCambio}
            required 
          />
        </div>

        <div style={{ marginBottom: 8 }}>
          <label>Nombre de usuario:</label><br />
          <input 
            type="text"
            name="nombreUsuario" 
            value={formulario.nombreUsuario} 
            onChange={manejarCambio}
            required 
          />
        </div>

        <div style={{ marginBottom: 8 }}>
          <label>Descripción:</label><br />
          <textarea 
            name="descripcion" 
            value={formulario.descripcion} 
            onChange={manejarCambio}
            rows={4}
            required 
          />
        </div>

        <div style={{ marginBottom: 8 }}>
          <label>Versión:</label><br />
          <input 
            type="text"
            name="version" 
            value={formulario.version} 
            onChange={manejarCambio}
            required 
          />
        </div>

        <div style={{ marginBottom: 8 }}>
          <label>Categorías (selecciona al menos una):</label><br />
          {categoriasDisponibles.map((categoria) => (
            <div key={categoria} style={{ marginBottom: 6 }}>
              <input 
                type="checkbox"
                id={`categoria-${categoria}`}
                value={categoria}
                checked={formulario.categorias.includes(categoria)}
                onChange={manejarCategorias}
              />
              <label htmlFor={`categoria-${categoria}`} style={{ marginLeft: 6 }}>
                {categoria}
              </label>
            </div>
          ))}
        </div>

        <button type="submit" style={{ marginTop: 8 }} disabled={subiendo}>Subir</button>
      </form>

      {subiendo && (
        <div style={{ marginTop: 12 }}>
          <div style={{ height: 18, width: '100%', background: '#eee', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${progreso}%`, background: '#4caf50', transition: 'width 200ms' }} />
          </div>
          <div style={{ marginTop: 6 }}>{progreso}%</div>
        </div>
      )}

      {status && (
        <div style={{ marginTop: 12, color: status.ok ? 'green' : status.ok === false ? 'red' : 'black' }}>
          {status.msg}
        </div>
      )}
    </div>
  )
}
