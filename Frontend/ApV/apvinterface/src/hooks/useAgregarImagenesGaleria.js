import { useState, useRef } from 'react'

export const useAgregarImagenesGaleria = (juegoId, setMensajeError, setMostrarNotificacion, recargarJuego) => {
  const [showModal, setShowModal] = useState(false)
  const [imagenesSeleccionadas, setImagenesSeleccionadas] = useState([])
  const [previews, setPreviews] = useState([])
  const [subiendo, setSubiendo] = useState(false)
  const inputRef = useRef(null)

  const handleImagenesChange = (e) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    // Validar que sean imágenes
    const imagenesValidas = files.filter(file => file.type.startsWith('image/'))
    if (imagenesValidas.length !== files.length) {
      setMensajeError('Solo se permiten archivos de imagen')
      return
    }

    setImagenesSeleccionadas(imagenesValidas)

    // Crear previews
    const newPreviews = imagenesValidas.map(file => URL.createObjectURL(file))
    setPreviews(newPreviews)
  }

  const handleSubirImagenes = async () => {
    if (imagenesSeleccionadas.length === 0) {
      setMensajeError('Selecciona al menos una imagen')
      return
    }

    setSubiendo(true)
    setMensajeError(null)

    try {
      const formData = new FormData()
      imagenesSeleccionadas.forEach(imagen => {
        formData.append('images', imagen)
      })

      const response = await fetch(`http://localhost:5261/api/juegos/${juegoId}/media/imagenes`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Error al subir imágenes')
      }

      setMostrarNotificacion(true)
      cerrarModal()
      
      // Recargar el juego para mostrar las nuevas imágenes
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
    setImagenesSeleccionadas([])
    setPreviews([])
    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  return {
    showModal,
    setShowModal,
    imagenesSeleccionadas,
    previews,
    subiendo,
    inputRef,
    handleImagenesChange,
    handleSubirImagenes,
    cerrarModal,
  }
}
