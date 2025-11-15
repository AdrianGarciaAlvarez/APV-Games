import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './App.css'
import SubidaJuego from './SubidaJuego'

function App() {
  const [view, setView] = useState('home')
  const navigate = useNavigate()

  return (
    <>
      {view === 'home' ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            height: '100vh',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <button
            onClick={() => navigate('/login')}
            style={{ padding: '12px 24px', fontSize: 18 }}
          >
            Ir a Login
          </button>

          <button
            onClick={() => navigate('/register')}
            style={{ padding: '12px 24px', fontSize: 18 }}
          >
            Ir a Register
          </button>

          <button
            onClick={() => setView('subida')}
            style={{ padding: '12px 24px', fontSize: 18 }}
          >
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
