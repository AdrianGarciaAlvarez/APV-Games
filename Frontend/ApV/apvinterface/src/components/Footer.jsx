export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-gray-800 border-t border-gray-700 mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Información de la empresa */}
          <div>
            <h3 className="text-xl font-bold text-white mb-4">APV Games</h3>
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
                <a href="/buscador" className="text-gray-400 hover:text-white transition-colors">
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
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">Síguenos</h4>
            <div className="flex gap-4">
              <a
                href="#"
                className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center text-white hover:bg-indigo-600 transition-colors"
                aria-label="Twitter"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2s9 5 20 5a9.5 9.5 0 00-9-5.5c4.75 2.25 7-7 7-7a10.6 10.6 0 01-3-10z" />
                </svg>
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center text-white hover:bg-indigo-600 transition-colors"
                aria-label="Discord"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.317 4.491c-1.923-.892-3.971-1.531-6.1-1.905a.06.06 0 00-.063.03c-.264.467-.504.956-.734 1.46-.734-.11-1.46-.11-2.185 0-.23-.504-.47-.993-.734-1.46a.062.062 0 00-.063-.03c-2.113.374-4.162 1.013-6.1 1.905a.06.06 0 00-.03.051C1.535 9.087.8 13.562 1.982 17.965a.064.064 0 00.054.03c1.394.478 2.74.922 4.072 1.27a.062.062 0 00.068-.02c.295-.428.56-.892.79-1.369a.062.062 0 00-.034-.086c-.635-.19-1.24-.472-1.82-.779a.063.063 0 00-.07-.09l.456-.34a.062.062 0 00.065-.009c3.82 1.803 7.975 1.803 11.73 0a.062.062 0 00.065.008l.456.34a.063.063 0 00-.07.09c-.58.307-1.185.589-1.82.78a.062.062 0 00-.034.085c.23.477.495.941.79 1.369a.062.062 0 00.068.021c1.332-.348 2.678-.792 4.072-1.27a.064.064 0 00.054-.031c1.242-4.574.356-8.546-1.509-12.424a.06.06 0 00-.03-.05z" />
                </svg>
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center text-white hover:bg-indigo-600 transition-colors"
                aria-label="GitHub"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.6.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v 3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Línea divisoria */}
        <div className="border-t border-gray-700 pt-8">
          {/* Copyright */}
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              &copy; {currentYear} APV Games. Todos los derechos reservados.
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
