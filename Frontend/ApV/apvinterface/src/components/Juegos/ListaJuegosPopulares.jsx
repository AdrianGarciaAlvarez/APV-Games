import JuegoPopular from './JuegoPopular'

function ListaJuegosPopulares({ lista }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
      {lista.map((juego) => (
        <JuegoPopular key={juego.id} juego={juego} />
      ))}
    </div>
  )
}

export default ListaJuegosPopulares