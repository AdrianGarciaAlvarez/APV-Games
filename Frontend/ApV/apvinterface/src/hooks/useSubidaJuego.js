import { useEffect, useRef, useState } from 'react'

const EXTENSIONES_PERMITIDAS = ['.zip', '.rar', '.7z', '.exe', '.apk']

export function useSubidaJuego(onSubidaExitosa) {
  const [formulario, setFormulario] = useState({
    archivo: null,
    nombreJuego: '',
    descripcion: '',
    version: '',
    categorias: [],
    coverImage: null,
  })
  const [previewImage, setPreviewImage] = useState(null)
  const [status, setStatus] = useState(null)
  const [progreso, setProgreso] = useState(0)
  const [subiendo, setSubiendo] = useState(false)
  const archivoInputRef = useRef(null)
  const imageInputRef = useRef(null)
  const progresoSimuladoRef = useRef(null)
  const redireccionRef = useRef(null)

  useEffect(() => {
    return () => {
      if (progresoSimuladoRef.current) {
        clearInterval(progresoSimuladoRef.current)
      }

      if (redireccionRef.current) {
        clearTimeout(redireccionRef.current)
      }
    }
  }, [])

  const limpiarInputs = () => {
    if (archivoInputRef.current) {
      archivoInputRef.current.value = ''
    }

    if (imageInputRef.current) {
      imageInputRef.current.value = ''
    }
  }

  const manejarCambio = (e) => {
    const { name, value } = e.target
    setFormulario((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const manejarArchivo = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const extension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()

    if (!EXTENSIONES_PERMITIDAS.includes(extension)) {
      setStatus({
        ok: false,
        msg: `Tipo de archivo no permitido. Solo se aceptan: ${EXTENSIONES_PERMITIDAS.join(', ')}`,
      })
      e.target.value = ''
      return
    }

    setFormulario((prev) => ({
      ...prev,
      archivo: file,
    }))
    setStatus(null)
  }

  const manejarImagenPortada = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setStatus({ ok: false, msg: 'Por favor selecciona un archivo de imagen válido' })
      e.target.value = ''
      return
    }

    setFormulario((prev) => ({
      ...prev,
      coverImage: file,
    }))

    const reader = new FileReader()
    reader.onloadend = () => {
      setPreviewImage(reader.result)
    }
    reader.readAsDataURL(file)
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

  const manejarCambioCategorias = (nuevasCategorias) => {
    setFormulario((prev) => ({
      ...prev,
      categorias: nuevasCategorias,
    }))
  }

  const limpiarEstadoFormulario = () => {
    setFormulario({
      archivo: null,
      nombreJuego: '',
      descripcion: '',
      version: '',
      categorias: [],
      coverImage: null,
    })
    setPreviewImage(null)
    limpiarInputs()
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

    formulario.categorias.forEach((categoria) => formData.append('Categorias', categoria))

    if (formulario.coverImage) {
      formData.append('CoverImage', formulario.coverImage, formulario.coverImage.name)
    }

    try {
      setStatus({ ok: null, msg: 'Enviando...' })
      setProgreso(5)
      setSubiendo(true)

      if (progresoSimuladoRef.current) {
        clearInterval(progresoSimuladoRef.current)
      }

      progresoSimuladoRef.current = setInterval(() => {
        setProgreso((prev) => {
          if (prev < 60) return prev + 1

          if (progresoSimuladoRef.current) {
            clearInterval(progresoSimuladoRef.current)
            progresoSimuladoRef.current = null
          }

          return prev
        })
      }, 250)

      await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest()
        xhr.open('POST', '/api/juegos', true)
        xhr.withCredentials = true

        xhr.upload.onprogress = (event) => {
          if (!event.lengthComputable) return

          if (progresoSimuladoRef.current) {
            clearInterval(progresoSimuladoRef.current)
            progresoSimuladoRef.current = null
          }

          const percent = Math.round((event.loaded / event.total) * 100)
          setProgreso(percent >= 100 ? 99 : percent)
        }

        xhr.onload = () => {
          if (progresoSimuladoRef.current) {
            clearInterval(progresoSimuladoRef.current)
            progresoSimuladoRef.current = null
          }

          setSubiendo(false)

          if (xhr.status >= 200 && xhr.status < 300) {
            setProgreso(100)
            setStatus({ ok: true, msg: 'Subida correcta.' })
            limpiarEstadoFormulario()

            if (redireccionRef.current) {
              clearTimeout(redireccionRef.current)
            }

            redireccionRef.current = setTimeout(() => {
              onSubidaExitosa?.()
            }, 700)

            resolve()
            return
          }

          const texto = xhr.responseText || `Error ${xhr.status}`
          setStatus({ ok: false, msg: 'Error al subir: ' + texto })
          reject(new Error(texto))
        }

        xhr.onerror = () => {
          if (progresoSimuladoRef.current) {
            clearInterval(progresoSimuladoRef.current)
            progresoSimuladoRef.current = null
          }

          setSubiendo(false)
          setStatus({ ok: false, msg: 'Error de conexión con el servidor' })
          reject(new Error('Network error'))
        }

        xhr.send(formData)
      })
    } catch (err) {
      console.error(err)

      if (progresoSimuladoRef.current) {
        clearInterval(progresoSimuladoRef.current)
        progresoSimuladoRef.current = null
      }

      setSubiendo(false)
      if (!status) setStatus({ ok: false, msg: err.message || 'Error en la subida.' })
    }
  }

  return {
    formulario,
    previewImage,
    status,
    progreso,
    subiendo,
    archivoInputRef,
    imageInputRef,
    manejarCambio,
    manejarArchivo,
    manejarImagenPortada,
    eliminarImagenPortada,
    manejarCambioCategorias,
    manejarEnvio,
  }
}