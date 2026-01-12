import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import Login from './Login.jsx'
import Register from './Register.jsx'
import SubidaJuego from './SubidaJuego.jsx'
import Buscador from './Buscador.jsx'
import Ajustes from './Ajustes.jsx'
import MisJuegos from './MisJuegos.jsx'
import JuegoDetalle from './JuegoDetalle'
import EditarJuego from './EditarJuego'
import JuegosUsuario from './JuegosUsuario'
import Historial from './Historial'
import AdminPanel from './AdminPanel'
import AdminReporteDetalle from './AdminReporteDetalle'
import { AuthProvider } from './contex/AuthContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/subida" element={<SubidaJuego />} />
          <Route path="/buscador" element={<Buscador />} />
          <Route path="/mis-juegos" element={<MisJuegos />} />
          <Route path="/ajustes" element={<Ajustes />} />
          <Route path="/historial" element={<Historial />} />
          <Route path="/juego/:id" element={<JuegoDetalle />} />
          <Route path="/editar-juego/:id" element={<EditarJuego />} />
          <Route path="/usuario/:userId/juegos" element={<JuegosUsuario />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/admin/notificaciones/:id" element={<AdminReporteDetalle />} />
          <Route path="*" element={<div className="min-h-screen bg-gray-900 text-white flex items-center justify-center text-2xl">404 - Página no encontrada</div>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
)
