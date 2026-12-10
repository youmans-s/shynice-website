'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { rememberName, savedName, type Rsvp } from '@/lib/bookclub'

/** "Are you coming?" list shown inside the dark next-meeting box. */
export default function RsvpList({ bookId, rsvps }: { bookId: string; rsvps: Rsvp[] }) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  function openForm() {
    setOpen(true)
    setMessage(null)
    if (!name) setName(savedName())
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const n = name.trim()
    if (!n) return setMessage('Add your name first.')
    if (n.length > 40) return setMessage('Name is too long (40 characters max).')
    if (rsvps.some((r) => r.name.trim().toLowerCase() === n.toLowerCase())) {
      setOpen(false)
      return setMessage(`${n}, you're already on the list!`)
    }

    setSending(true)
    const { error } = await supabase.from('bookclub_rsvps').insert({ book_id: bookId, name: n })
    setSending(false)

    if (error) {
      // 23505 = already on the list (someone added the same name a moment ago)
      if (error.code === '23505') {
        setOpen(false)
        return setMessage(`${n}, you're already on the list!`)
      }
      return setMessage('Could not add you — please try again.')
    }

    rememberName(n)
    setOpen(false)
    setMessage(`See you there, ${n}!`)
    router.refresh()
  }

  return (
    <div className="relative mt-6 border-t border-white/10 pt-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="text-sm font-semibold text-white">
          Are you coming?
          <span className="ml-2 font-normal text-[#cfc6b6]">
            {rsvps.length === 0 ? 'No one has said yet' : `${rsvps.length} going`}
          </span>
        </div>

        {!open ? (
          <button
            type="button"
            onClick={openForm}
            className="rounded-full border border-emerald-400/60 px-4 py-1.5 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-400/10"
          >
            Add my name
          </button>
        ) : (
          <form onSubmit={submit} className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              maxLength={40}
              aria-label="Your name"
              className="min-w-0 flex-1 rounded-full sm:w-44 sm:flex-none border border-white/20 bg-white/10 px-4 py-1.5 text-base text-white sm:text-sm placeholder:text-[#a79f92] outline-none focus:border-emerald-400"
            />
            <button
              type="submit"
              disabled={sending}
              className="rounded-full bg-emerald-500 px-4 py-1.5 text-sm font-semibold text-[#0b1220] hover:bg-emerald-400 disabled:opacity-60"
            >
              {sending ? 'Adding…' : "I'm coming"}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="px-2 text-sm text-[#cfc6b6] hover:text-white">
              Cancel
            </button>
          </form>
        )}
      </div>

      {message ? <p className="mt-2 text-sm text-emerald-300">{message}</p> : null}

      {rsvps.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {rsvps.map((r) => (
            <li key={r.id} className="rounded-full bg-white/10 px-3 py-1 text-sm text-[#fbf7f0]">
              {r.name}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
