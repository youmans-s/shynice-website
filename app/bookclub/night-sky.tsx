// Fixed background for the book club: starry sky, shooting stars and an old
// stone library/castle on the horizon with candle-lit windows.

// Spread across both side margins and the top so they show beside the parchment page
const SHOOTING_STARS = [
  { top: '8%', left: '22%', delay: '0s', duration: '9s' },
  { top: '14%', left: '104%', delay: '2.4s', duration: '10s' },
  { top: '42%', left: '18%', delay: '4.6s', duration: '12s' },
  { top: '34%', left: '102%', delay: '6.8s', duration: '11s' },
  { top: '2%', left: '70%', delay: '8.5s', duration: '13s' },
  { top: '62%', left: '110%', delay: '10.2s', duration: '12s' },
]

// arched windows: [x, y, width, height]
const WINDOWS: [number, number, number, number][] = [
  // great hall
  ...Array.from({ length: 9 }, (_, i): [number, number, number, number] => [592 + i * 46, 300, 12, 30]),
  // left wing
  [408, 322, 10, 22], [438, 322, 10, 22], [492, 322, 10, 22], [522, 322, 10, 22],
  // right wing
  [1062, 314, 10, 24], [1094, 314, 10, 24], [1150, 314, 10, 24], [1206, 314, 10, 24],
  // towers
  [624, 210, 10, 24], [624, 250, 10, 24], [966, 200, 10, 24], [966, 244, 10, 24],
  [794, 230, 12, 30], [794, 280, 12, 30], [414, 256, 8, 18], [1196, 246, 8, 18],
]

function archWindow([x, y, w, h]: [number, number, number, number]) {
  const r = w / 2
  return `M${x} ${y + h} V${y + r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h} Z`
}

export default function NightSky() {
  return (
    <div className="bookclub-sky" aria-hidden="true">
      {SHOOTING_STARS.map((s, i) => (
        <span
          key={i}
          className="shooting-star"
          style={{ top: s.top, left: s.left, animationDelay: s.delay, animationDuration: s.duration }}
        />
      ))}

      <svg className="bookclub-skyline" viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="skylineStone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#120e22" />
            <stop offset="1" stopColor="#07060d" />
          </linearGradient>
          <radialGradient id="windowGlow">
            <stop offset="0" stopColor="#f6c453" stopOpacity="0.45" />
            <stop offset="1" stopColor="#f6c453" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* distant hills */}
        <path d="M0 330 Q180 285 380 318 T780 300 T1180 316 T1600 292 V400 H0 Z" fill="#141029" />

        <g fill="url(#skylineStone)">
          {/* left wing with battlements */}
          <path d="M380 400 V300 h12 v-10 h14 v10 h14 v-10 h14 v10 h14 v-10 h14 v10 h14 v-10 h14 v10 h14 v-10 h14 v10 h14 v-10 h14 v10 h12 V400 Z" />
          <rect x="400" y="240" width="36" height="160" />
          <path d="M394 240 L418 186 L442 240 Z" />

          {/* great hall with steep roof and buttresses */}
          <rect x="560" y="270" width="480" height="130" />
          <path d="M556 272 L800 214 L1044 272 Z" />
          {Array.from({ length: 10 }, (_, i) => (
            <path key={i} d={`M${572 + i * 46} 400 L${572 + i * 46} 286 L${582 + i * 46} 286 L${592 + i * 46} 400 Z`} />
          ))}

          {/* left tower */}
          <rect x="604" y="180" width="50" height="220" />
          <path d="M596 182 L629 100 L662 182 Z" />
          <rect x="627" y="86" width="4" height="16" />

          {/* central spire tower */}
          <rect x="764" y="150" width="72" height="250" />
          <path d="M756 152 h88 v-14 h-88 Z" />
          <path d="M760 140 L800 20 L840 140 Z" />
          <path d="M752 152 L760 120 L768 152 Z" />
          <path d="M832 152 L840 120 L848 152 Z" />

          {/* right tower */}
          <rect x="946" y="170" width="56" height="230" />
          <path d="M938 172 L974 84 L1010 172 Z" />

          {/* right wing with a small dome */}
          <rect x="1040" y="290" width="200" height="110" />
          <path d="M1090 290 A40 40 0 0 1 1170 290 Z" />
          <rect x="1127" y="236" width="6" height="18" />
          <rect x="1186" y="226" width="34" height="174" />
          <path d="M1180 228 L1203 176 L1226 228 Z" />

          {/* pines */}
          <path d="M300 400 L322 330 L344 400 Z M330 400 L356 312 L382 400 Z" />
          <path d="M1262 400 L1286 322 L1310 400 Z M1296 400 L1318 340 L1340 400 Z" />
        </g>

        {/* rose window */}
        <circle cx="800" cy="186" r="22" fill="url(#windowGlow)" />
        <circle cx="800" cy="186" r="11" fill="#f6c453" opacity="0.75" />
        <circle cx="800" cy="186" r="11" fill="none" stroke="#120e22" strokeWidth="2" />
        <path d="M800 175 V197 M789 186 H811" stroke="#120e22" strokeWidth="1.6" />

        {/* candle-lit windows */}
        <g className="skyline-windows">
          {WINDOWS.map((w, i) => (
            <g key={i}>
              <circle cx={w[0] + w[2] / 2} cy={w[1] + w[3] / 2} r={w[3]} fill="url(#windowGlow)" />
              <path d={archWindow(w)} fill="#f6c453" opacity={i % 4 === 0 ? 0.45 : 0.8} />
            </g>
          ))}
        </g>
      </svg>
    </div>
  )
}
