import { createContext, useState, useContext, useEffect } from 'react';

// Crear el contexto
const AuthContext = createContext();

// Custom hook para usar el contexto
export const useAuth = () => useContext(AuthContext);

// Proveedor del contexto
export const AuthProvider = ({ children }) => {
  const [usuario, setUsuarioState] = useState(null);

  // Inicializar desde localStorage al cargar la app
  useEffect(() => {
    const storedUsuario = localStorage.getItem('usuario');
    if (storedUsuario) {
      setUsuarioState(JSON.parse(storedUsuario));
    }
  }, []);

  // Envolvemos setUsuario para persistir en localStorage
  const setUsuario = (value) => {
    if (value) {
      localStorage.setItem('usuario', JSON.stringify(value));
    } else {
      localStorage.removeItem('usuario');
    }
    setUsuarioState(value);
  };

  // Helper para verificar si es admin
  const esAdmin = usuario?.role === 'Admin';

  return (
    <AuthContext.Provider value={{ usuario, setUsuario, esAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};