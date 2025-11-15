import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from './contex/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const { setUsuario } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    try {
      const res = await fetch('http://localhost:5261/api/usuarios/login', {

        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // recibir cookie JWT HttpOnly
        body: JSON.stringify({ email, password }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err?.error || 'Error en login')
      }
      const data = await res.json()
      // Guardar toda la respuesta en contexto/localStorage
      setUsuario(data)
      navigate('/subidaJuego') // redirige a subida protegida
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div style={{ maxWidth: 520, margin: '32px auto', padding: 16 }}>
      <h2>Iniciar sesión</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 8 }}>
          <label>Email</label><br />
          <input value={email} onChange={e => setEmail(e.target.value)} required />
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Contraseña</label><br />
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
        </div>
        {error && <div style={{ color: 'red', marginBottom: 8 }}>{error}</div>}
        <button type="submit">Entrar</button>
      </form>
      <p style={{ marginTop: 12 }}>
        ¿No tienes cuenta? <Link to="/register">Regístrate</Link>
      </p>
    </div>
  )
}