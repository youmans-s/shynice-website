// EBT Big Book Club logo: a black cat in a wizard hat, in a gold-ringed night-sky badge.
// The same drawing is saved as app/bookclub/icon.svg for the browser tab.

export default function Logo({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label="EBT Big Book Club logo: a black cat in a wizard hat">
      <defs>
        <clipPath id="ebtBadge">
          <circle cx="100" cy="100" r="94" />
        </clipPath>
        <linearGradient id="ebtSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141a3a" />
          <stop offset="1" stopColor="#2c1534" />
        </linearGradient>
        <linearGradient id="ebtHat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4b3585" />
          <stop offset="1" stopColor="#2a1c52" />
        </linearGradient>
        <mask id="ebtMoon">
          <rect width="200" height="200" fill="#fff" />
          <circle cx="50" cy="46" r="13" fill="#000" />
        </mask>
      </defs>

      <g clipPath="url(#ebtBadge)">
        <rect width="200" height="200" fill="url(#ebtSky)" />
        {[
          [150, 40, 1.6], [168, 70, 1.1], [30, 92, 1.2], [160, 108, 1], [40, 130, 0.9], [176, 140, 1.2], [86, 28, 1],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#fff3cf" />
        ))}
        <circle cx="42" cy="52" r="14" fill="#f1d98f" mask="url(#ebtMoon)" />

        {/* tail */}
        <path d="M134 176 C170 170 172 132 152 122" fill="none" stroke="#0e0b10" strokeWidth="11" strokeLinecap="round" />
        {/* body */}
        <path d="M62 200 C58 160 72 136 100 134 C128 136 142 160 138 200 Z" fill="#0e0b10" />
        {/* ears (tips peek out under the brim) */}
        <path d="M70 108 L64 80 L90 94 Z" fill="#0e0b10" />
        <path d="M130 108 L136 80 L110 94 Z" fill="#0e0b10" />
        <path d="M72 100 L69 86 L84 94 Z" fill="#3a2430" />
        <path d="M128 100 L131 86 L116 94 Z" fill="#3a2430" />
        {/* head */}
        <ellipse cx="100" cy="116" rx="34" ry="30" fill="#0e0b10" />
        {/* eyes */}
        <ellipse cx="87" cy="116" rx="7.5" ry="8.5" fill="#e6c64a" />
        <ellipse cx="113" cy="116" rx="7.5" ry="8.5" fill="#e6c64a" />
        <ellipse cx="87" cy="116" rx="2.3" ry="6.8" fill="#0e0b10" />
        <ellipse cx="113" cy="116" rx="2.3" ry="6.8" fill="#0e0b10" />
        <circle cx="89" cy="112.5" r="1.6" fill="#fff" />
        <circle cx="115" cy="112.5" r="1.6" fill="#fff" />
        {/* nose, mouth, whiskers */}
        <path d="M96 127 L104 127 L100 132 Z" fill="#c98a9a" />
        <path d="M100 132 Q96 137 92 135 M100 132 Q104 137 108 135" fill="none" stroke="#5a4650" strokeWidth="1.2" />
        <g stroke="#9a8f9e" strokeWidth="1" strokeLinecap="round" opacity="0.85">
          <path d="M90 129 L62 123" />
          <path d="M90 132 L63 134" />
          <path d="M110 129 L138 123" />
          <path d="M110 132 L137 134" />
        </g>
        {/* front paws */}
        <ellipse cx="88" cy="194" rx="11" ry="7" fill="#1a141c" />
        <ellipse cx="112" cy="194" rx="11" ry="7" fill="#1a141c" />

        {/* wizard hat */}
        <path d="M72 92 C84 70 92 50 98 30 C102 18 114 12 128 16 C116 22 110 32 110 46 C112 64 120 80 128 92 Z" fill="url(#ebtHat)" />
        <path d="M76 86 C92 80 110 80 124 86" fill="none" stroke="#d4af37" strokeWidth="5" />
        <path d="M95 60 l1.6 3.4 3.6 .5 -2.6 2.5 .6 3.6 -3.2 -1.7 -3.2 1.7 .6 -3.6 -2.6 -2.5 3.6 -.5 Z" fill="#f1d98f" />
        <path d="M108 42 l1 2.2 2.4 .3 -1.7 1.6 .4 2.3 -2.1 -1.1 -2.1 1.1 .4 -2.3 -1.7 -1.6 2.4 -.3 Z" fill="#f1d98f" />
        <circle cx="113" cy="70" r="1.6" fill="#f1d98f" />
        <ellipse cx="100" cy="92" rx="46" ry="9" fill="#2a1c52" stroke="#d4af37" strokeWidth="1.5" />
      </g>

      {/* gold rings */}
      <circle cx="100" cy="100" r="94" fill="none" stroke="#d4af37" strokeWidth="6" />
      <circle cx="100" cy="100" r="86" fill="none" stroke="#e9cf86" strokeWidth="1" strokeDasharray="2 4" opacity="0.6" />
    </svg>
  )
}
