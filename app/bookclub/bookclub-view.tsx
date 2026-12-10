import Link from 'next/link'
import { meetingLabel, type BookView, type WheelPick } from '@/lib/bookclub'
import MonthCard, { Cover } from './month-card'

const WHEEL_COLORS = ['#047857', '#ec4899', '#f59e0b', '#0369a1', '#7c3aed', '#e11d48', '#10b981', '#f97316']

function NextMeeting({ book }: { book: BookView | null }) {
  if (!book || !book.meeting_at) {
    return (
      <section className="rounded-3xl bg-[#22201c] p-6 text-[#fbf7f0] sm:p-8">
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">Next meeting</div>
        <p className="font-display mt-2 text-2xl font-semibold">Date to be announced</p>
        <p className="mt-1 text-sm text-[#cfc6b6]">Check back here — the time and link will show up as soon as they&rsquo;re set.</p>
      </section>
    )
  }

  const { date, time } = meetingLabel(book.meeting_at)

  return (
    <section className="relative overflow-hidden rounded-3xl bg-[#22201c] p-6 text-[#fbf7f0] sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gradient-to-br from-emerald-500/40 to-pink-500/30 blur-3xl"
      />
      <div className="relative grid items-center gap-6 sm:grid-cols-[1fr_auto]">
        <div className="flex items-center gap-5">
          <div className="hidden w-20 shrink-0 sm:block">
            <Cover book={book} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Next meeting
            </div>
            <p className="font-display mt-2 text-2xl font-semibold sm:text-3xl">{date}</p>
            <p className="mt-1 text-[#e7dfd0]">
              {time}
              {book.meeting_location ? <span className="text-[#cfc6b6]"> · {book.meeting_location}</span> : null}
            </p>
            <p className="mt-2 text-sm text-[#cfc6b6]">
              Discussing <span className="font-semibold text-white">{book.title}</span> by {book.author}
            </p>
          </div>
        </div>

        {book.meeting_link ? (
          <a
            href={book.meeting_link}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-[#0b1220] shadow-lg transition hover:bg-emerald-400"
          >
            Join the meeting ↗
          </a>
        ) : (
          <span className="inline-flex items-center justify-center rounded-full border border-white/20 px-5 py-3 text-sm text-[#cfc6b6]">
            Link will be posted here
          </span>
        )}
      </div>
    </section>
  )
}

function Wheel({ count }: { count: number }) {
  const n = Math.max(count, 1)
  const stops = Array.from({ length: n }, (_, i) => {
    const c = WHEEL_COLORS[i % WHEEL_COLORS.length]
    return `${c} ${(i / n) * 360}deg ${((i + 1) / n) * 360}deg`
  }).join(', ')
  return (
    <div className="relative h-28 w-28 shrink-0" aria-hidden="true">
      <div className="absolute left-1/2 top-[-6px] z-10 h-0 w-0 -translate-x-1/2 border-x-[8px] border-t-[14px] border-x-transparent border-t-[#22201c]" />
      <div
        className="h-full w-full animate-[spin_24s_linear_infinite] rounded-full shadow-md ring-4 ring-white motion-reduce:animate-none"
        style={{ background: `conic-gradient(${stops})` }}
      />
      <div className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-2 ring-[#22201c]" />
    </div>
  )
}

export default function BookclubView({
  books,
  picks,
  nextMeetingBook,
  setupError,
}: {
  books: BookView[]
  picks: WheelPick[]
  nextMeetingBook: BookView | null
  setupError?: boolean
}) {
  const currentId = nextMeetingBook?.id ?? books[0]?.id

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="rounded-[34px] bg-gradient-to-br from-emerald-500 via-emerald-400 to-pink-400 p-[3px] shadow-lg">
        <div className="space-y-10 rounded-[32px] bg-[#fbf7f0] p-5 text-[#22201c] sm:p-10">
          {/* Header */}
          <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Link href="/" className="text-sm font-semibold text-emerald-700 hover:underline">
                ← shynice.com
              </Link>
              <h1 className="font-display mt-3 text-5xl font-semibold tracking-tight sm:text-6xl">Book Club</h1>
              <p className="mt-2 max-w-md text-[#6b645a]">
                One book a month. Everyone adds a pick, the wheel decides, and we meet to talk it through.
              </p>
            </div>
            <div className="flex gap-6 text-sm">
              <div>
                <div className="font-display text-3xl font-semibold">{books.length}</div>
                <div className="text-[#6b645a]">{books.length === 1 ? 'book so far' : 'books so far'}</div>
              </div>
              <div>
                <div className="font-display text-3xl font-semibold">{picks.length}</div>
                <div className="text-[#6b645a]">on the wheel</div>
              </div>
            </div>
          </header>

          <NextMeeting book={nextMeetingBook} />

          {setupError ? (
            <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
              The book club is still being set up. Check back soon!
            </p>
          ) : null}

          {/* Months */}
          <section className="space-y-5">
            <div className="flex items-center gap-4">
              <h2 className="font-display text-3xl font-semibold">Month by month</h2>
              <div className="h-[2px] flex-1 bg-gradient-to-r from-emerald-500/70 to-transparent" />
            </div>

            {books.length === 0 ? (
              <p className="rounded-2xl bg-white/70 p-6 text-[#6b645a] ring-1 ring-[#e7dfd0]">
                Our first book is on its way — spin coming soon.
              </p>
            ) : (
              <div className="space-y-5">
                {books.map((b) => (
                  <MonthCard key={b.id} book={b} isCurrent={b.id === currentId} />
                ))}
              </div>
            )}
          </section>

          {/* On the wheel */}
          {picks.length > 0 ? (
            <section className="space-y-5">
              <div className="flex items-center gap-5">
                <Wheel count={picks.length} />
                <div>
                  <h2 className="font-display text-3xl font-semibold">On the wheel</h2>
                  <p className="mt-1 max-w-md text-sm text-[#6b645a]">
                    Everyone adds one or two books they haven&rsquo;t read yet. We spin to choose next month&rsquo;s read.
                  </p>
                </div>
              </div>

              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {picks.map((p, i) => (
                  <li key={p.id} className="flex items-start gap-3 rounded-2xl bg-white/80 p-4 ring-1 ring-[#e7dfd0]">
                    <span
                      className="mt-1 h-3 w-3 shrink-0 rounded-full"
                      style={{ background: WHEEL_COLORS[i % WHEEL_COLORS.length] }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold uppercase tracking-widest text-[#6b645a]">{p.person}&rsquo;s pick</div>
                      <div className="font-display mt-1 text-lg font-semibold leading-snug">{p.title}</div>
                      {p.author ? <div className="text-sm text-[#3a3530]">{p.author}</div> : null}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  )
}
