'use client'

import { useEffect, useRef, useState } from 'react'
import { avatarColor, type Member } from '@/lib/bookclub'

function Initial({ name, className = '' }: { name: string; className?: string }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold text-[#f4ead3] ring-2 ring-[#f4ead3] ${avatarColor(name)} ${className}`}
      aria-hidden="true"
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  )
}

/** "N members" count in the header; hover (or tap on phones) to see who's in the club. */
export default function MembersStat({ members }: { members: Member[] }) {
  const [open, setOpen] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  const sorted = [...members].sort((a, b) => a.name.localeCompare(b.name))
  const preview = sorted.slice(0, 4)

  // close when tapping elsewhere or pressing Escape
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div
      ref={wrap}
      className="relative"
      // hover opens it with a mouse; on phones a tap toggles it instead
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        className="group text-left"
      >
        <div className="flex items-center gap-2">
          <span className="font-display text-3xl font-semibold text-[#3a1410]">{members.length}</span>
          {preview.length > 0 ? (
            <span className="flex -space-x-2">
              {preview.map((m) => (
                <Initial key={m.id} name={m.name} className="h-7 w-7 text-xs" />
              ))}
            </span>
          ) : null}
        </div>
        <div className="text-sm text-[#7a6347] underline decoration-[#a8822f]/60 decoration-dotted underline-offset-4 group-hover:text-[#2a1d15]">
          {members.length === 1 ? 'member' : 'members'}
        </div>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Current members"
          className="absolute left-0 top-full z-30 mt-2 w-60 rounded-2xl bg-[#fbf3df] p-4 text-left shadow-[0_18px_40px_-12px_rgba(40,20,5,0.55)] ring-1 ring-[#d6bf8f]"
        >
          <div className="font-display text-[11px] font-semibold uppercase tracking-[0.25em] text-[#8a6a2b]">
            ✦ Current members ✦
          </div>
          {sorted.length === 0 ? (
            <p className="mt-2 text-sm text-[#7a6347]">No members listed yet.</p>
          ) : (
            <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
              {sorted.map((m) => (
                <li key={m.id} className="flex items-center gap-2.5">
                  <Initial name={m.name} className="h-7 w-7 text-xs ring-0" />
                  <span className="truncate text-[#2a1d15]">{m.name}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  )
}
