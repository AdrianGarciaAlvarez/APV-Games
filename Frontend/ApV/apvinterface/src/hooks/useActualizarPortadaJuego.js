
import { useRef, useState } from 'react'

export function useActualizarPortadaJuego(
  id,
  juego,
  setJuego,
  setJuegoOriginal,
  setMensajeError,
  setMostrarNotificacion,
) {
  const [showUpdateCoverModal, setShowUpdateCoverModal] = useState(false)
  const [nuevaPortada, setNuevaPortada] = useState(null)
  const [previewPortada, setPreviewPortada] = useState(null)
  const [actualizandoPortada, setActualizandoPortada] = useState(false)
  const coverInputRef = useRef(null)

  const handlePortadaChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setMensajeError('Solo se permiten archivos de imagen')
      e.target.value = ''
      return
    }

    setMensajeError(null)
    setNuevaPortada(file)

    const reader = new FileReader()
    reader.onloadend = () => setPreviewPortada(reader.result)
    reader.readAsDataURL(file)
  }

  const handleActualizarPortada = async () => {
    if (!nuevaPortada) {
      setMensajeError('Selecciona una portada')
      return
    }

    try {
      setActualizandoPortada(true)
      setMensajeError(null)

      const formData = new FormData()
      formData.append('Portada', nuevaPortada)

      const response = await fetch(`http://localhost:5261/api/juegos/${id}/portada`, {
        method: 'PUT',
        credentials: 'include',
        body: formData,
      })

      if (!response.ok) throw new Error('Error al actualizar la portada')

      // Usamos la preview para actualizar en tiempo real
      const base64 = previewPortada?.split(',')[1] ?? null

      const juegoActualizado = {
        ...juego,
        coverImageBase64: base64 ?? juego.coverImageBase64,
      }
      setJuego(juegoActualizado)
      setJuegoOriginal(juegoActualizado)

      setShowUpdateCoverModal(false)
      setNuevaPortada(null)
      setPreviewPortada(null)
      if (coverInputRef.current) coverInputRef.current.value = ''

      setMostrarNotificacion(true)
    } catch (err) {
      console.error('Error al actualizar portada:', err)
      setMensajeError('Error al actualizar portada: ' + err.message)
    } finally {
      setActualizandoPortada(false)
    }
  }

  const cerrarModalPortada = () => {
    setShowUpdateCoverModal(false)
    setNuevaPortada(null)
    setPreviewPortada(null)
    if (coverInputRef.current) coverInputRef.current.value = ''
  }

  return {
    showUpdateCoverModal,
    setShowUpdateCoverModal,
    nuevaPortada,
    previewPortada,
    actualizandoPortada,
    coverInputRef,
    handlePortadaChange,
    handleActualizarPortada,
    cerrarModalPortada,
  }
}
