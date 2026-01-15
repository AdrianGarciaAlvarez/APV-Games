import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contex/AuthContext'
import CabeceraInvitado from '../components/Cabecera/CabeceraInvitado'

export default function Register() {
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [validationErrors, setValidationErrors] = useState({})
  const { setUsuario } = useAuth()
  const navigate = useNavigate()
  const [confirmPassword, setConfirmPassword] = useState('')

  const validateEmail = (email) => {
    return email.includes('@')
  }

  const validatePassword = (password) => {
    return password.length >= 6
  }

  const handleEmailChange = (e) => {
    const value = e.target.value
    setEmail(value)
    if (value && !validateEmail(value)) {
      setValidationErrors(prev => ({ ...prev, email: 'Por favor, introduce un formato de correo válido' }))
    } else {
      setValidationErrors(prev => {
        const { email, ...rest } = prev
        return rest
      })
    }
  }

  const handlePasswordChange = (e) => {
    const value = e.target.value
    setPassword(value)
    if (value && !validatePassword(value)) {
      setValidationErrors(prev => ({ ...prev, password: 'La contraseña debe tener al menos 6 caracteres' }))
    } else {
      setValidationErrors(prev => {
        const { password, ...rest } = prev
        return rest
      })
    }
  }

  const handleConfirmPasswordChange = (e) => {
    const value = e.target.value
    setConfirmPassword(value)
    if (value && value !== password) {
      setValidationErrors(prev => ({ ...prev, confirmPassword: 'Las contraseñas no coinciden' }))
    } else {
      setValidationErrors(prev => {
        const { confirmPassword, ...rest } = prev
        return rest
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!validateEmail(email)) {
      setError('Por favor, introduce un formato de correo válido')
      return
    }

    if (!validatePassword(password)) {
      setError('La contraseña debe tener al menos 6 caracteres')
      return
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden')
      return
    }

    try {
      // Registrar 
      const resRegistro = await fetch('http://localhost:5261/api/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ nombre, email, password }),
      })
      if (!resRegistro.ok) {
        const err = await resRegistro.json().catch(() => ({}))
        throw new Error(err?.error || 'Error en registro')
      }

      //  Login 
      const resLogin = await fetch('http://localhost:5261/api/usuarios/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      })
      if (!resLogin.ok) {
        throw new Error('Registro exitoso pero error al iniciar sesión automáticamente')
      }

      const data = await resLogin.json()
      setUsuario(data)
      navigate('/')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <CabeceraInvitado />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto bg-gray-800 rounded-lg shadow-xl p-8">
          <h2 className="text-3xl font-bold text-white mb-6">Crear cuenta</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-300 mb-2">Usuario</label>
              <input 
                type="text"
                value={nombre} 
                onChange={e => setNombre(e.target.value)} 
                required 
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">Email</label>
              <input 
                type="email"
                value={email} 
                onChange={handleEmailChange} 
                required 
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500"
              />
              {validationErrors.email && (
                <p className="mt-1 text-sm text-red-500">{validationErrors.email}</p>
              )}
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">Contraseña</label>
              <input 
                type="password" 
                value={password} 
                onChange={handlePasswordChange} 
                required 
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500"
              />
              {validationErrors.password && (
                <p className="mt-1 text-sm text-red-500">{validationErrors.password}</p>
              )}
            </div>

            <div>
              <label className="block text-gray-300 mb-2">Confirmar contraseña</label>
              <input 
                type="password" 
                value={confirmPassword} 
                onChange={handleConfirmPasswordChange} 
                required 
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500"
              />
              {validationErrors.confirmPassword && (
                <p className="mt-1 text-sm text-red-500">{validationErrors.confirmPassword}</p>
              )}
            </div>
            
            {error && (
              <div className="bg-red-600 text-white px-4 py-2 rounded-lg">
                {error}
              </div>
            )}
            
            <button 
              type="submit"
              className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
            >
              Crear cuenta
            </button>
          </form>
          
          <p className="mt-6 text-center text-gray-400">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-blue-400 hover:text-blue-300">
              Inicia sesión
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}