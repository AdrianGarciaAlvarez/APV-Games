import { useState } from 'react'

export function useDescargaJuego(id, juego, formatearTamaño) {
  const [showDownloadModal, setShowDownloadModal] = useState(false)
  const [descargando, setDescargando] = useState(false)

  const handleDescargar = async () => {
    if (!juego) return

    try {
      setDescargando(true)

      const response = await fetch(`http://localhost:5261/api/juegos/${id}/download`, {
        method: 'GET',
        credentials: 'include',
      })

      if (!response.ok) throw new Error('Error al descargar el juego')

      const contentType = response.headers.get('content-type') || ''
      let extension = '.zip'

      if (contentType.includes('zip')) extension = '.zip'
      else if (contentType.includes('rar')) extension = '.rar'
      else if (contentType.includes('7z')) extension = '.7z'
      else if (contentType.includes('msdownload')) extension = '.exe'
      else if (contentType.includes('android')) extension = '.apk'

      const fileName = `${juego.gameName}${extension}`

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)

      const a = document.createElement('a')
      a.style.display = 'none'
      a.href = url
      a.download = fileName
      document.body.appendChild(a)
      a.click()

      setTimeout(() => URL.revokeObjectURL(url), 1000)
      document.body.removeChild(a)

      setShowDownloadModal(false)
    } catch (err) {
      console.error('Error al descargar:', err)
      alert('Error al descargar el juego: ' + err.message)
    } finally {
      setDescargando(false)
    }
  }

  return {
    showDownloadModal,
    setShowDownloadModal,
    descargando,
    handleDescargar,
  }
}
