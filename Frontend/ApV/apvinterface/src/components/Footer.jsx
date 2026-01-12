export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-gray-800 border-t border-gray-700 mt-16">
      
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Información de la empresa */}
          <div>
            <h3 className="text-xl font-bold text-white mb-4">ApV Games</h3>
            <p className="text-gray-400 text-sm">
              Plataforma de distribución de videojuegos independientes. Comparte tus creaciones con la comunidad.
            </p>
          </div>

          {/* Enlaces principales */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">Acceso rápido</h4>
            <ul className="space-y-2">
              <li>
                <a href="/" className="text-gray-400 hover:text-white transition-colors">
                  Inicio
                </a>
              </li>
              <li>
                <a href="/buscar" className="text-gray-400 hover:text-white transition-colors">
                  Buscar juegos
                </a>
              </li>
              
            </ul>
          </div>

          {/* Información legal */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">Legal</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  Términos de servicio
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  Política de privacidad
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  Contacto
                </a>
              </li>
            </ul>
          </div>

          {/* Redes sociales */}
          

        {/* Línea divisoria */}
        <div className="border-t border-gray-700 pt-8">
          {/* Copyright */}
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              &copy; {currentYear} ApV Games. Todos los derechos reservados.
            </p>
            <p className="text-gray-500 text-xs mt-4 md:mt-0">
              Proyecto de Trabajo de Fin de Grado
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
