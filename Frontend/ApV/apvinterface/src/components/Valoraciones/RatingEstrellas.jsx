export function RatingEstrellas({ valor, onChange, disabled = false }) {
  const estrellas = [1, 2, 3, 4, 5]

  return (
    <div className="flex items-center gap-1">
      {estrellas.map((n) => (
        <button
          key={n}
          type="button"
          disabled={disabled}
          onClick={() => onChange(n)}
          className="focus:outline-none disabled:cursor-not-allowed"
        >
          <span
            className={`text-2xl ${
              n <= valor ? 'text-yellow-400' : 'text-gray-500'
            }`}
          >
            ★
          </span>
        </button>
      ))}
    </div>
  )
}
