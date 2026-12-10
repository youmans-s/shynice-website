'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import { WHEEL_COLORS, type WheelPick } from '@/lib/bookclub'

const SIZE = 340
const R = SIZE / 2 - 6 // leave room for the rim
const SPIN_MS = 5500

function polar(angleDeg: number, radius: number) {
  // 0deg = top, clockwise
  const a = ((angleDeg - 90) * Math.PI) / 180
  return { x: radius * Math.cos(a), y: radius * Math.sin(a) }
}

function slicePath(start: number, end: number) {
  if (end - start >= 359.999) {
    return `M 0 ${-R} A ${R} ${R} 0 1 1 0 ${R} A ${R} ${R} 0 1 1 0 ${-R} Z`
  }
  const p1 = polar(start, R)
  const p2 = polar(end, R)
  const large = end - start > 180 ? 1 : 0
  return `M 0 0 L ${p1.x} ${p1.y} A ${R} ${R} 0 ${large} 1 ${p2.x} ${p2.y} Z`
}

function shorten(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

function randomIndex(n: number) {
  const buf = new Uint32Array(1)
  crypto.getRandomValues(buf)
  return buf[0] % n
}

export default function SpinWheel({
  picks,
  isAdmin,
  locked = false,
  unlockLabel = null,
}: {
  picks: WheelPick[]
  isAdmin: boolean
  /** true until the day of the next gathering */
  locked?: boolean
  /** e.g. "Tuesday, December 29" */
  unlockLabel?: string | null
}) {
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [winnerId, setWinnerId] = useState<string | null>(null)
  const [duration, setDuration] = useState(SPIN_MS)
  const pendingId = useRef<string | null>(null)
  // only you (signed in) can override the lock, e.g. to test
  const [adminOverride, setAdminOverride] = useState(false)
  const isLocked = locked && !adminOverride

  const n = picks.length
  const slice = 360 / Math.max(n, 1)
  const winner = picks.find((p) => p.id === winnerId) ?? null
  const fontSize = n <= 4 ? 13 : n <= 8 ? 12 : 10
  const maxChars = n <= 4 ? 16 : n <= 8 ? 14 : 11

  function spin() {
    if (spinning || n === 0 || isLocked) return
    const i = randomIndex(n)
    const center = i * slice + slice / 2
    const jitter = (Math.random() - 0.5) * slice * 0.6
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // land slice i's center (plus a little jitter) under the pointer at the top
    const base = rotation - (((rotation % 360) + 360) % 360)
    const target = base + 360 * (reduce ? 1 : 7) + (360 - center - jitter)
    pendingId.current = picks[i].id
    setWinnerId(null)
    setDuration(reduce ? 300 : SPIN_MS)
    setSpinning(true)
    setRotation(target)
  }

  function onSpinEnd() {
    if (!spinning) return
    setSpinning(false)
    setWinnerId(pendingId.current)
  }

  if (n === 0) {
    return (
      <p className="rounded-2xl bg-[#fbf3df]/80 p-6 text-[#7a6347] ring-1 ring-[#d6bf8f]">
        The wheel is empty. Tap &ldquo;New member?&rdquo; at the top to add a book.
      </p>
    )
  }

  return (
    <div className="grid items-start gap-5 sm:gap-8 lg:grid-cols-[minmax(0,360px)_1fr]">
      {/* Wheel */}
      <div className="mx-auto w-full max-w-[360px]">
        <div className="relative">
          {/* pointer */}
          <div className="absolute left-1/2 top-[-4px] z-10 -translate-x-1/2 drop-shadow">
            <div className="h-0 w-0 border-x-[13px] border-t-[24px] border-x-transparent border-t-[#d4af37]" />
          </div>

          <div
            className={`rounded-full bg-[#fbf3df] p-1.5 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.45)] ring-1 ring-[#d6bf8f] transition ${
              isLocked ? 'opacity-55 saturate-50' : ''
            }`}
            aria-hidden="true"
          >
            <div
              onTransitionEnd={onSpinEnd}
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: spinning ? `transform ${duration}ms cubic-bezier(0.12, 0.7, 0.08, 1)` : 'none',
              }}
            >
              <svg viewBox={`${-SIZE / 2} ${-SIZE / 2} ${SIZE} ${SIZE}`} className="block h-auto w-full">
                {picks.map((p, i) => {
                  const start = i * slice
                  const mid = start + slice / 2
                  const color = WHEEL_COLORS[i % WHEEL_COLORS.length]
                  return (
                    <g key={p.id}>
                      <path d={slicePath(start, start + slice)} fill={color} stroke="#fbf7f0" strokeWidth={2} />
                      {/* labels on the left half are flipped so they never read upside down */}
                      <g transform={`rotate(${mid > 180 ? mid + 90 : mid - 90})`}>
                        <text
                          x={mid > 180 ? -(R - 14) : R - 14}
                          y={0}
                          textAnchor={mid > 180 ? 'start' : 'end'}
                          dominantBaseline="middle"
                          fill="#fff"
                          fontSize={fontSize}
                          fontWeight={600}
                          style={{ fontFamily: 'var(--font-bookclub-body), system-ui, sans-serif' }}
                        >
                          {shorten(p.title, maxChars)}
                        </text>
                      </g>
                    </g>
                  )
                })}
                <circle r={R} fill="none" stroke="#22201c" strokeOpacity={0.08} strokeWidth={2} />
              </svg>
            </div>
          </div>

          {/* hub button */}
          <button
            type="button"
            onClick={spin}
            disabled={spinning || isLocked}
            className="font-display absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#241812] text-lg font-semibold text-[#f4ead3] shadow-lg ring-4 ring-white transition hover:scale-105 disabled:cursor-not-allowed disabled:hover:scale-100"
            aria-label={isLocked ? 'The wheel is locked until the day of the next gathering' : 'Spin the wheel'}
          >
            {spinning ? '…' : isLocked ? <span aria-hidden="true">🔒</span> : 'SPIN'}
          </button>
        </div>

        <div className="mt-4 min-h-[48px] sm:min-h-[120px]" aria-live="polite">
          {winner ? (
            <div className="rounded-2xl bg-[#241812] p-5 text-center text-[#f4ead3]">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e9cf86]">The wheel picked</div>
              <div className="font-display mt-1 text-2xl font-semibold leading-tight">{winner.title}</div>
              <div className="text-sm text-[#e6d6b0]/80">
                {winner.author ? `${winner.author} · ` : ''}
                {winner.person}&rsquo;s pick
              </div>
              {isAdmin ? (
                <Link
                  href={`/admin/bookclub?pick=${winner.id}`}
                  className="mt-4 inline-flex rounded-full bg-[#d4af37] px-5 py-2 text-sm font-semibold text-[#241812] hover:bg-[#e9cf86]"
                >
                  Make it next month&rsquo;s book →
                </Link>
              ) : (
                <p className="mt-3 text-xs text-[#a8916b]">Shy will make it official as next month&rsquo;s book.</p>
              )}
            </div>
          ) : isLocked ? (
            <div className="rounded-2xl bg-[#fbf3df]/90 p-4 text-center ring-1 ring-[#d6bf8f]">
              <div className="font-display text-sm font-semibold text-[#3a1410]">The wheel is locked</div>
              <p className="mt-1 text-sm text-[#7a6347]">
                {unlockLabel
                  ? `It unlocks on ${unlockLabel}, the day of our next gathering.`
                  : 'It unlocks on the day of our next gathering.'}
              </p>
              {isAdmin ? (
                <button
                  type="button"
                  onClick={() => setAdminOverride(true)}
                  className="mt-2 text-xs font-semibold text-[#7a2424] underline"
                >
                  Unlock for me (only you see this)
                </button>
              ) : null}
            </div>
          ) : n === 1 ? (
            <p className="text-center text-sm text-[#7a6347]">Last book on the wheel. It&rsquo;s up next!</p>
          ) : (
            <p className="text-center text-sm text-[#7a6347]">
              Tap <span className="font-semibold text-[#2a1d15]">SPIN</span> to see where it lands.
            </p>
          )}
        </div>
      </div>

      {/* List */}
      <ul className="grid gap-3 sm:grid-cols-2">
        {picks.map((p, i) => {
          const isWinner = p.id === winnerId
          return (
            <li
              key={p.id}
              className={`flex items-start gap-3 rounded-2xl p-4 ring-1 transition ${
                isWinner ? 'bg-[#fbf3df] ring-2 ring-[#a8822f] shadow-md' : 'bg-[#fbf3df]/90 ring-[#d6bf8f]'
              }`}
            >
              <span
                className="mt-1 h-3 w-3 shrink-0 rounded-full"
                style={{ background: WHEEL_COLORS[i % WHEEL_COLORS.length] }}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#7a6347]">
                  {p.person}&rsquo;s pick
                  {p.new_member ? (
                    <span className="rounded-full bg-[#d4af37]/20 px-2 py-0.5 text-[10px] tracking-wider text-[#7a2424]">New</span>
                  ) : null}
                </div>
                <div className="font-display mt-1 text-lg font-semibold leading-snug">{p.title}</div>
                {p.author ? <div className="text-sm text-[#3d2b1c]">{p.author}</div> : null}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
