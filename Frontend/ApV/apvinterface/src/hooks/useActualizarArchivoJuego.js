
import { useRef, useState } from 'react'

export function useActualizarArchivoJuego(
  id,
  juego,
  setJuego,
  setJuegoOriginal,
  setMensajeError,
  setMostrarNotificacion,
) {
  const [showUpdateFileModal, setShowUpdateFileModal] = useState(false)
  const [nuevoArchivo, setNuevoArchivo] = useState(null)
  const [nuevaVersion, setNuevaVersion] = useState('')
  const [actualizandoArchivo, setActualizandoArchivo] = useState(false)
  const fileInputRef = useRef(null)

  const handleArchivoChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const extension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()
    const extensionesPermitidas = ['.zip', '.rar', '.7z', '.exe', '.apk']

    if (!extensionesPermitidas.includes(extension)) {
      setMensajeError(
        `Tipo de archivo no permitido. Solo se aceptan: ${extensionesPermitidas.join(', ')}`,
      )
      e.target.value = ''
      return
    }

    setNuevoArchivo(file)
    setMensajeError(null)
  }

  const handleActualizarArchivo = async () => {
    if (!nuevoArchivo) {
      setMensajeError('Debes seleccionar un archivo')
      return
    }

    if (!nuevaVersion.trim()) {
      setMensajeError('Debes especificar la nueva versión')
      return
    }

    try {
      setActualizandoArchivo(true)
      setMensajeError(null)

      const formData = new FormData()
      formData.append('Archivo', nuevoArchivo)
      formData.append('Version', nuevaVersion)

      const response = await fetch(`http://localhost:5261/api/juegos/${id}/archivo`, {
        method: 'PUT',
        credentials: 'include',
        body: formData,
      })

      if (!response.ok) throw new Error('Error al actualizar el archivo del juego')

      const juegoActualizado = {
        ...juego,
        version: nuevaVersion,
        size: nuevoArchivo.size,
      }
      setJuego(juegoActualizado)
      setJuegoOriginal(juegoActualizado)

      setShowUpdateFileModal(false)
      setNuevoArchivo(null)
      setNuevaVersion('')
      if (fileInputRef.current) fileInputRef.current.value = ''

      setMostrarNotificacion(true)
    } catch (err) {
      console.error('Error al actualizar archivo:', err)
      setMensajeError('Error al actualizar archivo: ' + err.message)
    } finally {
      setActualizandoArchivo(false)
    }
  }

  const cerrarModalArchivo = () => {
    setShowUpdateFileModal(false)
    setNuevoArchivo(null)
    setNuevaVersion('')
    setMensajeError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return {
    showUpdateFileModal,
    setShowUpdateFileModal,
    nuevoArchivo,
    nuevaVersion,
    setNuevaVersion,
    actualizandoArchivo,
    fileInputRef,
    handleArchivoChange,
    handleActualizarArchivo,
    cerrarModalArchivo,
  }
}
