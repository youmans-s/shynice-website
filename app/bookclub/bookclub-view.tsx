import Link from 'next/link'
import { meetingLabel, type BookView, type WheelPick } from '@/lib/bookclub'
import MonthCard, { Cover } from './month-card'
import RsvpList from './rsvp'
import SpinWheel from './spin-wheel'
import WelcomeAndJoin from './welcome'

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
      <RsvpList bookId={book.id} rsvps={book.rsvps} />
    </section>
  )
}

export default function BookclubView({
  books,
  picks,
  nextMeetingBook,
  isAdmin = false,
  setupError,
}: {
  books: BookView[]
  picks: WheelPick[]
  nextMeetingBook: BookView | null
  isAdmin?: boolean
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
              <div className="mt-5">
                <WelcomeAndJoin picks={picks} />
              </div>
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
          <section className="space-y-6">
            <div className="flex items-center gap-4">
              <h2 className="font-display text-3xl font-semibold">On the wheel</h2>
              <div className="h-[2px] flex-1 bg-gradient-to-r from-pink-400/70 to-transparent" />
            </div>
            <p className="-mt-3 max-w-xl text-sm text-[#6b645a]">
              Everyone adds a book they haven&rsquo;t read yet. Each month we spin, the winner comes off the wheel, and we
              keep going until every book has had its turn.
            </p>
            <SpinWheel picks={picks} isAdmin={isAdmin} />
          </section>
        </div>
      </div>
    </div>
  )
}
