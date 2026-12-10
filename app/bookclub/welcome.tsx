'use client'

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { rememberName, savedName, type WheelPick } from '@/lib/bookclub'

const SEEN_KEY = 'bookclub-welcome-seen'

function readSeen() {
  try {
    return localStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return true
  }
}
const noSubscribe = () => () => {}

type Modal = 'welcome' | 'join' | null

const STEPS = [
  {
    title: 'Add your book',
    body: 'New here? Tap “New member?” and add one book you haven’t read yet. It goes on the wheel with everyone else’s picks.',
  },
  {
    title: 'We spin the wheel',
    body: 'Each month we spin to choose the next read. The winner comes off the wheel and we keep spinning, month after month, until every book has had its turn, so yours will come up.',
  },
  {
    title: 'Meet up and talk it through',
    body: 'The next meeting’s date, time and link are always at the top of this page. Add your name to “Are you coming?” so everyone knows who’ll be there. After we meet, the slides and a recap of the call go up under that month.',
  },
  {
    title: 'Share your thoughts',
    body: 'Rate each book and leave a comment (GIFs welcome) any time.',
  },
]

function Overlay({ children, onClose, label }: { children: React.ReactNode; onClose: () => void; label: string }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#07060f]/55 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={label}
    >
      <div
        className="relative my-auto w-full max-w-lg rounded-[28px] bg-[#f4ead3] p-6 text-[#2a1d15] shadow-2xl ring-1 ring-black/10 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-lg text-[#7a6347] hover:bg-[#eadbb8]"
        >
          ✕
        </button>
        {children}
      </div>
    </div>
  )
}

function JoinForm({ picks, onDone }: { picks: WheelPick[]; onDone: () => void }) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const [name, setName] = useState(() => (typeof window === 'undefined' ? '' : savedName()))
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [added, setAdded] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (honeypot) return
    const n = name.trim()
    const t = title.trim()
    const a = author.trim()
    if (!n || !t) return setError('Add your name and the book title.')
    if (n.length > 40 || t.length > 200 || a.length > 120) return setError('That’s a bit long. Please shorten it.')
    const existing = picks.find((p) => p.person.trim().toLowerCase() === n.toLowerCase())
    if (existing) {
      return setError(`${n}, you already have “${existing.title}” on the wheel. One book per person!`)
    }
    if (picks.some((p) => p.title.trim().toLowerCase() === t.toLowerCase())) {
      return setError('That book is already on the wheel. Pick another one!')
    }

    setSending(true)
    const { error: insertError } = await supabase
      .from('bookclub_picks')
      .insert({ person: n, title: t, author: a || null, new_member: true })
    setSending(false)
    if (insertError) return setError('Could not add your book. Please try again.')

    rememberName(n)
    setAdded(t)
    router.refresh()
  }

  if (added) {
    return (
      <div className="space-y-4 text-center">
        <div className="text-5xl" aria-hidden="true">
          📚
        </div>
        <h2 className="font-display text-3xl font-semibold">You&rsquo;re on the wheel!</h2>
        <p className="text-[#3d2b1c]">
          <span className="font-semibold">{added}</span> is in the spin. Welcome to the club, {name.trim()}!
        </p>
        <button
          type="button"
          onClick={onDone}
          className="rounded-full bg-[#6b1d1d] px-6 py-3 text-sm font-semibold text-white hover:bg-[#531414]"
        >
          Take a look around
        </button>
      </div>
    )
  }

  const field =
    'w-full rounded-xl border border-[#d6bf8f] bg-[#fbf3df] px-4 py-3 text-base outline-none focus:border-[#a8822f] sm:text-sm'

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7a2424]">New member</div>
        <h2 className="font-display mt-2 text-3xl font-semibold">Add your book to the wheel</h2>
        <p className="mt-2 text-sm text-[#7a6347]">
          Pick one book you haven&rsquo;t read yet. If the wheel lands on it, that&rsquo;s our next read.
        </p>
      </div>

      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" maxLength={40} className={field} />
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Book title" maxLength={200} className={field} />
      <input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Author" maxLength={120} className={field} />
      <input
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
        name="website"
      />

      {error ? <p className="text-sm text-rose-700">{error}</p> : null}

      <button
        type="submit"
        disabled={sending}
        className="w-full rounded-full bg-[#6b1d1d] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#531414] disabled:opacity-60"
      >
        {sending ? 'Adding…' : 'Add to the wheel'}
      </button>
    </form>
  )
}

/** Header buttons + first-visit welcome screen + new member form. */
export default function WelcomeAndJoin({ picks }: { picks: WheelPick[] }) {
  // Server render assumes "seen" so the page never flashes the overlay for returning visitors.
  const seen = useSyncExternalStore(noSubscribe, readSeen, () => true)
  const [modal, setModal] = useState<Modal>(null)
  const [dismissed, setDismissed] = useState(false)

  const showing: Modal = modal ?? (!seen && !dismissed ? 'welcome' : null)

  // Count it as seen the moment it appears, so it only ever shows once per visitor
  // (even if they leave without closing it).
  const autoShown = showing === 'welcome' && !seen
  useEffect(() => {
    if (!autoShown) return
    try {
      localStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* ignore */
    }
  }, [autoShown])

  function close() {
    try {
      localStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* ignore */
    }
    setDismissed(true)
    setModal(null)
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setModal('join')}
          className="rounded-full bg-[#6b1d1d] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#531414]"
        >
          New member?
        </button>
        <button
          type="button"
          onClick={() => setModal('welcome')}
          className="rounded-full px-4 py-2.5 text-sm font-semibold text-[#2a1d15] ring-1 ring-[#d6bf8f] transition hover:bg-[#fbf3df]"
        >
          How it works
        </button>
      </div>

      {showing === 'welcome' ? (
        <Overlay onClose={close} label="Welcome to Shy's Book Club">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7a2424]">Hi there 👋</div>
          <h2 className="font-display mt-2 pr-8 text-3xl font-semibold leading-tight sm:text-4xl">
            Welcome to Shy&rsquo;s Book Club!
          </h2>
          <p className="mt-2 text-[#7a6347]">Here&rsquo;s how it works:</p>

          <ol className="mt-5 space-y-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#241812] text-sm font-semibold text-[#f4ead3]">
                  {i + 1}
                </span>
                <div>
                  <div className="font-semibold">{s.title}</div>
                  <p className="mt-0.5 text-sm leading-relaxed text-[#3d2b1c]">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <p className="mt-6 rounded-2xl bg-[#fbf3df] p-4 text-sm leading-relaxed text-[#3d2b1c] ring-1 ring-[#d6bf8f]">
            Our members range in age from 18 to 65 and come from all kinds of backgrounds, and every so often we bring in a
            guest speaker with a real connection to the book.
          </p>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => setModal('join')}
              className="flex-1 rounded-full bg-[#6b1d1d] px-6 py-3 text-sm font-semibold text-white hover:bg-[#531414]"
            >
              Add my book
            </button>
            <button
              type="button"
              onClick={close}
              className="flex-1 rounded-full px-6 py-3 text-sm font-semibold text-[#2a1d15] ring-1 ring-[#d6bf8f] hover:bg-[#fbf3df]"
            >
              Take a look around
            </button>
          </div>
        </Overlay>
      ) : null}

      {showing === 'join' ? (
        <Overlay onClose={close} label="Add your book to the wheel">
          <JoinForm picks={picks} onDone={close} />
        </Overlay>
      ) : null}
    </>
  )
}
