import { useState } from 'react'

export default function SubidaJuego({ onBack }) {
  const [archivo, setArchivo] = useState(null)
  const [nombreJuego, setNombreJuego] = useState('')
  const [nombreUsuario, setNombreUsuario] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [version, setVersion] = useState('')
  const [categorias, setCategorias] = useState('')
  const [status, setStatus] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!archivo) {
      setStatus({ ok: false, msg: 'Selecciona un archivo.' })
      return
    }

    const formData = new FormData()
    formData.append('Archivo', archivo, archivo.name)
    formData.append('NombreJuego', nombreJuego)
    formData.append('NombreUsuario', nombreUsuario)
    formData.append('Descripcion', descripcion)
    formData.append('Version', version)

    categorias.split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0)
      .forEach(cat => formData.append('Categorias', cat))

    try {
      setStatus({ ok: null, msg: 'Enviando...' })

      // 👉 URL absoluta del backend
      const res = await fetch('http://localhost:5261/api/juegos', {
        method: 'POST',
        body: formData,
        // Opcional: agregar un timeout manual
        signal: AbortSignal.timeout(600000) // 10 minutos
      })

      if (!res.ok) {
        const text = await res.text().catch(() => null)
        throw new Error(text || `Error ${res.status}`)
      }

      const data = await res.json().catch(() => null)
      setStatus({ ok: true, msg: 'Subida correcta.' })
      console.log('Respuesta backend:', data)
    } catch (err) {
      setStatus({ ok: false, msg: err.message || 'Error en la subida.' })
      console.error(err)
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <button onClick={onBack} style={{ marginBottom: 12 }}>Volver</button>
      <h2>Subir juego</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 8 }}>
          <label>Archivo (zip/rar/otros):</label><br />
          <input type="file" accept="*" onChange={e => setArchivo(e.target.files?.[0] ?? null)} />
        </div>

        <div style={{ marginBottom: 8 }}>
          <label>Nombre del juego:</label><br />
          <input value={nombreJuego} onChange={e => setNombreJuego(e.target.value)} />
        </div>

        <div style={{ marginBottom: 8 }}>
          <label>Nombre de usuario:</label><br />
          <input value={nombreUsuario} onChange={e => setNombreUsuario(e.target.value)} />
        </div>

        <div style={{ marginBottom: 8 }}>
          <label>Descripción:</label><br />
          <textarea value={descripcion} onChange={e => setDescripcion(e.target.value)} rows={4} />
        </div>

        <div style={{ marginBottom: 8 }}>
          <label>Versión:</label><br />
          <input value={version} onChange={e => setVersion(e.target.value)} />
        </div>

        <div style={{ marginBottom: 8 }}>
          <label>Categorías (separadas por comas):</label><br />
          <input value={categorias} onChange={e => setCategorias(e.target.value)} placeholder="Accion, Indie" />
        </div>

        <button type="submit" style={{ marginTop: 8 }}>Subir</button>
      </form>

      {status && (
        <div style={{ marginTop: 12, color: status.ok ? 'green' : status.ok === false ? 'red' : 'black' }}>
          {status.msg}
        </div>
      )}
    </div>
  )
}
