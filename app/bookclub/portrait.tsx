import { PORTRAIT_IMAGE } from '@/lib/bookclub'

// Deterministic curl positions so the hair looks the same on every render.
const BACK_CURLS = Array.from({ length: 22 }, (_, i) => {
  const a = (i / 22) * Math.PI * 2
  const r = i % 2 ? 26 : 31
  return {
    cx: 160 + Math.cos(a) * 112,
    cy: 172 + Math.sin(a) * 100,
    r,
    fill: i % 3 === 0 ? '#2f1c12' : '#24150e',
  }
}).filter((c) => c.cy < 300)

const FRONT_CURLS = [
  { cx: 112, cy: 138, r: 19 },
  { cx: 132, cy: 124, r: 18 },
  { cx: 154, cy: 118, r: 19 },
  { cx: 177, cy: 121, r: 18 },
  { cx: 198, cy: 132, r: 19 },
  { cx: 214, cy: 152, r: 16 },
  { cx: 104, cy: 160, r: 15 },
  { cx: 99, cy: 186, r: 14 },
  { cx: 221, cy: 178, r: 14 },
  { cx: 101, cy: 212, r: 13 },
  { cx: 220, cy: 205, r: 13 },
]

// little coils drawn on top of the hair for texture
const COILS = [
  [70, 120], [92, 92], [125, 74], [162, 66], [200, 74], [232, 96], [252, 128], [262, 165],
  [255, 205], [62, 160], [58, 200], [70, 238], [246, 240], [118, 104], [205, 104], [140, 120],
  [180, 112], [84, 140], [238, 142], [88, 262], [234, 268],
]

const STARS = [
  [30, 60, 1.4], [70, 34, 1], [120, 22, 1.2], [205, 28, 1], [290, 110, 1.3], [300, 190, 1], [20, 150, 1.1],
  [40, 230, 0.9], [285, 250, 1], [100, 48, 0.8], [180, 40, 0.9],
]

function Sparkle({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -9 C1 -2 2 -1 9 0 C2 1 1 2 0 9 C-1 2 -2 1 -9 0 C-2 -1 -1 -2 0 -9 Z"
      fill="#f1d98f"
    />
  )
}

function Candle({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="5" cy="-8" r="16" fill="url(#candleGlow)" />
      <rect x="0" y="0" width="10" height="34" rx="2" fill="#efe2c2" />
      <path d="M2 0 q3 5 6 0" fill="#d9c9a3" />
      <path d="M5 -13 C9 -7 8 -2 5 -1 C2 -2 1 -7 5 -13 Z" fill="#f6c453" />
      <path d="M5 -8 C7 -5 6 -2 5 -2 C4 -2 3 -5 5 -8 Z" fill="#fff4cf" />
    </g>
  )
}

function Illustration() {
  return (
    <svg viewBox="0 0 320 400" className="block h-full w-full" role="img" aria-label="Illustration of Shy holding her black cat">
      <defs>
        <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141a3a" />
          <stop offset="0.6" stopColor="#221a40" />
          <stop offset="1" stopColor="#2c1534" />
        </linearGradient>
        <radialGradient id="candleGlow">
          <stop offset="0" stopColor="#ffd77a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd77a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="faceShade" cx="0.45" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#ecbb93" />
          <stop offset="1" stopColor="#d79f77" />
        </radialGradient>
        <mask id="moonCut">
          <rect width="320" height="400" fill="#fff" />
          <circle cx="262" cy="58" r="20" fill="#000" />
        </mask>
      </defs>

      <rect width="320" height="400" fill="url(#nightSky)" />

      {/* stars, moon, candles */}
      {STARS.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#fff3cf" opacity={0.85} />
      ))}
      <circle cx="252" cy="66" r="22" fill="#f1d98f" mask="url(#moonCut)" />
      <Candle x={34} y={86} />
      <Candle x={280} y={150} />

      {/* hair — back */}
      <ellipse cx="160" cy="172" rx="118" ry="108" fill="#24150e" />
      {BACK_CURLS.map((c, i) => (
        <circle key={i} cx={c.cx} cy={c.cy} r={c.r} fill={c.fill} />
      ))}

      {/* cloak / shoulders */}
      <path d="M30 400 C40 340 80 312 132 300 L188 300 C240 312 280 340 290 400 Z" fill="#5e1a1d" />
      <path d="M118 302 C140 320 180 320 202 302" fill="none" stroke="#d4af37" strokeWidth="4" strokeLinecap="round" />

      {/* neck */}
      <path d="M140 238 L140 300 Q160 312 180 300 L180 238 Z" fill="#d49b73" />
      <ellipse cx="160" cy="252" rx="22" ry="8" fill="#c08562" opacity="0.6" />

      {/* face */}
      <ellipse cx="160" cy="190" rx="51" ry="61" fill="url(#faceShade)" />

      {/* earrings */}
      <circle cx="110" cy="222" r="9" fill="none" stroke="#d4af37" strokeWidth="2.5" />
      <circle cx="210" cy="222" r="9" fill="none" stroke="#d4af37" strokeWidth="2.5" />

      {/* hair — front curls framing the face */}
      {FRONT_CURLS.map((c, i) => (
        <circle key={i} cx={c.cx} cy={c.cy} r={c.r} fill={i % 2 ? '#2f1c12' : '#24150e'} />
      ))}
      {COILS.map(([x, y], i) => (
        <path
          key={i}
          d={`M${x - 6} ${y} a6 6 0 1 1 6 6`}
          fill="none"
          stroke="#4a2e1d"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.55"
        />
      ))}

      {/* brows */}
      <path d="M126 168 Q138 160 151 165" fill="none" stroke="#2b1a12" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M169 165 Q182 160 194 168" fill="none" stroke="#2b1a12" strokeWidth="3.5" strokeLinecap="round" />

      {/* eyes */}
      <g>
        <path d="M128 186 Q140 177 152 186 Q140 193 128 186 Z" fill="#fff8ee" />
        <circle cx="140" cy="185.5" r="5.5" fill="#3b2416" />
        <circle cx="141.8" cy="183.6" r="1.6" fill="#fff" />
        <path d="M126 185 Q140 174 154 185" fill="none" stroke="#1e120b" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M126 185 l-4 -3 M129 181 l-3 -4" stroke="#1e120b" strokeWidth="1.6" strokeLinecap="round" />

        <path d="M168 186 Q180 177 192 186 Q180 193 168 186 Z" fill="#fff8ee" />
        <circle cx="180" cy="185.5" r="5.5" fill="#3b2416" />
        <circle cx="181.8" cy="183.6" r="1.6" fill="#fff" />
        <path d="M166 185 Q180 174 194 185" fill="none" stroke="#1e120b" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M194 185 l4 -3 M191 181 l3 -4" stroke="#1e120b" strokeWidth="1.6" strokeLinecap="round" />
      </g>

      {/* nose */}
      <path d="M158 194 Q155 206 154 213" fill="none" stroke="#b97a57" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M150 214 Q155 219 160 216 Q165 219 170 214" fill="none" stroke="#b07250" strokeWidth="2" strokeLinecap="round" />

      {/* blush */}
      <circle cx="129" cy="210" r="10" fill="#e48479" opacity="0.22" />
      <circle cx="191" cy="210" r="10" fill="#e48479" opacity="0.22" />

      {/* full lips */}
      <path d="M137 230 Q147 221 155 224.5 Q160 226.5 165 224.5 Q173 221 183 230 Q160 234.5 137 230 Z" fill="#963b46" />
      <path d="M137 230 Q160 234.5 183 230 Q177 247 160 248 Q143 247 137 230 Z" fill="#ad4a55" />
      <ellipse cx="160" cy="239" rx="9" ry="2.6" fill="#dc858d" opacity="0.6" />
      <path d="M139 230.5 Q160 233 181 230.5" fill="none" stroke="#6e2630" strokeWidth="1.2" />

      <g transform="translate(0 22)">
      {/* arms (sleeves) wrapping the cat */}
      <ellipse cx="88" cy="360" rx="34" ry="46" fill="#4e1518" transform="rotate(-22 88 360)" />
      <ellipse cx="232" cy="360" rx="34" ry="46" fill="#4e1518" transform="rotate(22 232 360)" />

      {/* black cat */}
      <path d="M232 372 C268 360 268 318 246 304" fill="none" stroke="#0e0b10" strokeWidth="13" strokeLinecap="round" />
      <ellipse cx="160" cy="356" rx="74" ry="44" fill="#0e0b10" />
      <circle cx="160" cy="306" r="37" fill="#0e0b10" />
      <path d="M126 290 L131 254 L154 279 Z" fill="#0e0b10" />
      <path d="M194 290 L189 254 L166 279 Z" fill="#0e0b10" />
      <path d="M132 283 L134 264 L147 279 Z" fill="#3a2430" />
      <path d="M188 283 L186 264 L173 279 Z" fill="#3a2430" />
      <ellipse cx="146" cy="306" rx="7.5" ry="8.5" fill="#e6c64a" />
      <ellipse cx="174" cy="306" rx="7.5" ry="8.5" fill="#e6c64a" />
      <ellipse cx="146" cy="306" rx="2.2" ry="6.5" fill="#0e0b10" />
      <ellipse cx="174" cy="306" rx="2.2" ry="6.5" fill="#0e0b10" />
      <circle cx="148" cy="302.5" r="1.5" fill="#fff" />
      <circle cx="176" cy="302.5" r="1.5" fill="#fff" />
      <path d="M156 318 L164 318 L160 323 Z" fill="#c98a9a" />
      <path d="M160 323 Q156 328 152 326 M160 323 Q164 328 168 326" fill="none" stroke="#5a4650" strokeWidth="1.2" />
      <g stroke="#9a8f9e" strokeWidth="1" strokeLinecap="round" opacity="0.8">
        <path d="M150 321 L120 315" />
        <path d="M150 324 L121 326" />
        <path d="M170 321 L200 315" />
        <path d="M170 324 L199 326" />
      </g>

      {/* hands */}
      <ellipse cx="114" cy="352" rx="17" ry="12" fill="#dba47c" transform="rotate(-15 114 352)" />
      <ellipse cx="206" cy="356" rx="17" ry="12" fill="#dba47c" transform="rotate(15 206 356)" />
      <path d="M104 349 q6 -3 12 0 M106 355 q6 -3 12 0" fill="none" stroke="#b97a57" strokeWidth="1.2" opacity="0.7" />
      </g>

      {/* sparkles */}
      <Sparkle x={58} y={300} s={0.9} />
      <Sparkle x={270} y={290} s={0.7} />
      <Sparkle x={296} y={60} s={0.6} />
      <Sparkle x={24} y={190} s={0.5} />
    </svg>
  )
}

/** Arched, gold-framed portrait for the top of the page. */
export default function Portrait({ className = '' }: { className?: string }) {
  return (
    <figure className={`relative ${className}`}>
      <div className="gilded rounded-t-full p-[5px] shadow-[0_18px_40px_-18px_rgba(40,20,5,0.7)]">
        <div className="aspect-[4/5] overflow-hidden rounded-t-full bg-[#141a3a] ring-1 ring-black/30">
          {PORTRAIT_IMAGE ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={PORTRAIT_IMAGE} alt="Shy holding her black cat" className="h-full w-full object-cover" />
          ) : (
            <Illustration />
          )}
        </div>
      </div>
      <figcaption className="font-display mx-auto -mt-4 w-fit rounded-full bg-[#6b1d1d] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f1d98f] shadow-md ring-1 ring-[#d4af37]/70">
        Shy&rsquo;s Book Club
      </figcaption>
    </figure>
  )
}
