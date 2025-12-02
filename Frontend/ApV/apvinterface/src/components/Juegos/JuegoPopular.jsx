function JuegoPopular({ juego }) {
  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow">
      <h3 className="text-xl font-bold text-white mb-3">{juego.gameName}</h3>
      
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-gray-400">Descargas:</span>
          <span className="text-white font-semibold">{juego.numeroDescargas}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-gray-400">Valoración:</span>
          <div className="flex items-center gap-2">
            <span className="text-yellow-400 font-semibold">
              {juego.valoracionMedia}
            </span>
            <span className="text-yellow-400">★</span>
          </div>
        </div>
      </div>

      <button className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
        Ver Detalles
      </button>
    </div>
  )
}

export default JuegoPopular