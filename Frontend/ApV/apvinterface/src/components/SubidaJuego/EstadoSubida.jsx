export function EstadoSubida({ status, progreso, subiendo }) {
  if (!subiendo && !status) return null

  return (
    <>
      {subiendo && (
        <div className="mt-6">
          <div className="h-4 w-full bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-600 transition-all duration-200"
              style={{ width: `${progreso}%` }}
            />
          </div>
          <div className="text-center text-gray-300 mt-2">{progreso}%</div>
        </div>
      )}

      {status && (
        <div
          className={`mt-6 px-4 py-3 rounded-lg ${
            status.ok
              ? 'bg-green-600 text-white'
              : status.ok === false
              ? 'bg-red-600 text-white'
              : 'bg-gray-700 text-gray-300'
          }`}
        >
          {status.msg}
        </div>
      )}
    </>
  )
}