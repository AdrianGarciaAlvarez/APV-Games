export default function ModalGenerico({ visible, onCerrar, children }) {
  if (!visible) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg shadow-xl p-8 max-w-md w-full mx-4 relative">
        <button
          onClick={onCerrar}
          className="absolute top-3 right-3 text-gray-300 hover:text-white"
        >
          ✕
        </button>
        {children}
      </div>
    </div>
  )
}