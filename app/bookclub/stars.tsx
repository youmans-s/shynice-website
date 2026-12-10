const STAR_PATH =
  'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8L12 2.5z'

function Star({ fill, size }: { fill: number; size: number }) {
  // fill: 0..1 (supports partial stars for averages)
  return (
    <span className="relative inline-block" style={{ width: size, height: size }}>
      <svg viewBox="0 0 24 24" width={size} height={size} className="absolute inset-0 text-[#d9c7a2]">
        <path d={STAR_PATH} fill="currentColor" />
      </svg>
      <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
        <svg viewBox="0 0 24 24" width={size} height={size} className="text-[#c9971c]">
          <path d={STAR_PATH} fill="currentColor" />
        </svg>
      </span>
    </span>
  )
}

export default function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} fill={Math.max(0, Math.min(1, value - (i - 1)))} />
      ))}
    </span>
  )
}

export function StarPicker({
  value,
  onChange,
}: {
  value: number | null
  onChange: (v: number | null) => void
}) {
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Your rating">
      {[1, 2, 3, 4, 5].map((i) => {
        const on = value != null && i <= value
        return (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={value === i}
            aria-label={`${i} star${i > 1 ? 's' : ''}`}
            onClick={() => onChange(value === i ? null : i)}
            className="rounded p-0.5 transition hover:scale-110"
          >
            <svg viewBox="0 0 24 24" width={26} height={26} className={on ? 'text-[#c9971c]' : 'text-[#d9c7a2]'}>
              <path d={STAR_PATH} fill="currentColor" />
            </svg>
          </button>
        )
      })}
      {value != null ? (
        <button type="button" onClick={() => onChange(null)} className="ml-2 text-xs text-[#7a6347] underline">
          clear
        </button>
      ) : (
        <span className="ml-2 text-xs text-[#7a6347]">optional</span>
      )}
    </div>
  )
}
