import { useState } from 'react'

export const useReportarJuego = () => {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)
  const [exito, setExito] = useState(false)

  const reportarJuego = async (gameId, reason, description) => {
    setEnviando(true)
    setError(null)
    setExito(false)

    try {
      const response = await fetch('http://localhost:5261/api/reportes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          GameId: gameId,
          Reason: reason,
          Description: description,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Error al crear el reporte')
      }

      setExito(true)
      return true
    } catch (err) {
      setError(err.message)
      return false
    } finally {
      setEnviando(false)
    }
  }

  const resetEstado = () => {
    setError(null)
    setExito(false)
  }

  return {
    reportarJuego,
    enviando,
    error,
    exito,
    resetEstado,
  }
}
