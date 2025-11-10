import { useState } from 'react'
import './App.css'
import SubidaJuego from './SubidaJuego'

function App() {
  const [view, setView] = useState('home')

  return (
    <>
      {view === 'home' ? (
        <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center' }}>
          <button onClick={() => setView('subida')} style={{ padding: '12px 24px', fontSize: 18 }}>
            Ir a Subida de juego
          </button>
        </div>
      ) : (
        <SubidaJuego onBack={() => setView('home')} />
      )}
    </>
  )
}

export default App
