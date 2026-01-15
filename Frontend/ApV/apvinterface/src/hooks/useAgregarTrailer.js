import { useState, useRef } from 'react'

export const useAgregarTrailer = (juegoId, setMensajeError, setMostrarNotificacion, recargarJuego) => {
  const [showModal, setShowModal] = useState(false)
  const [trailerSeleccionado, setTrailerSeleccionado] = useState(null)
  const [preview, setPreview] = useState(null)
  const [subiendo, setSubiendo] = useState(false)
  const inputRef = useRef(null)

  const handleTrailerChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validar que sea un video
    if (!file.type.startsWith('video/')) {
      setMensajeError('Solo se permiten archivos de video')
      return
    }

    setTrailerSeleccionado(file)

    // Crear preview
    const videoURL = URL.createObjectURL(file)
    setPreview(videoURL)
  }

  const handleSubirTrailer = async () => {
    if (!trailerSeleccionado) {
      setMensajeError('Selecciona un video')
      return
    }

    setSubiendo(true)
    setMensajeError(null)

    try {
      const formData = new FormData()
      formData.append('trailer', trailerSeleccionado)

      const response = await fetch(`http://localhost:5261/api/juegos/${juegoId}/media/trailer`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Error al subir trailer')
      }

      setMostrarNotificacion(true)
      cerrarModal()
      
      // Recargar el juego para mostrar el nuevo trailer
      if (recargarJuego) {
        await recargarJuego()
      }
    } catch (error) {
      setMensajeError(error.message)
    } finally {
      setSubiendo(false)
    }
  }

  const cerrarModal = () => {
    setShowModal(false)
    setTrailerSeleccionado(null)
    setPreview(null)
    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  return {
    showModal,
    setShowModal,
    trailerSeleccionado,
    preview,
    subiendo,
    inputRef,
    handleTrailerChange,
    handleSubirTrailer,
    cerrarModal,
  }
}
