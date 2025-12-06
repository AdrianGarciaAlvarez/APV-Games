import { useEffect } from 'react'

function NotificacionExito({ mensaje, duracion = 3000, onCerrar }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onCerrar()
    }, duracion)

    return () => clearTimeout(timer)
  }, [duracion, onCerrar])

  return (
    <div className="fixed top-4 right-4 bg-green-600 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 z-50 animate-fadeIn">
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
      </svg>
      <span className="font-semibold">{mensaje}</span>
    </div>
  )
}

export default NotificacionExito