import Juego from './Juego.jsx'

function ListaJuegos({ lista, esMisJuegos = false }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
      {lista.map((juego) => (
        <Juego key={juego.id} juego={juego} esMiJuego={esMisJuegos} />
      ))}
    </div>
  )
}

export default ListaJuegos