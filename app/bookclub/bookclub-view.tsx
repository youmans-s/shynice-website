import { meetingLabel, type BookView, type Member, type WheelPick } from '@/lib/bookclub'
import MonthCard, { Cover } from './month-card'
import RsvpList from './rsvp'
import SpinWheel from './spin-wheel'
import WelcomeAndJoin from './welcome'
import Logo from './logo'
import MembersStat from './members'

function NextMeeting({ book }: { book: BookView | null }) {
  if (!book || !book.meeting_at) {
    return (
      <section className="rounded-3xl bg-[#241812] p-5 text-[#f4ead3] ring-1 ring-[#a8822f]/50 sm:p-8">
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e9cf86]">Next gathering</div>
        <p className="font-display mt-2 text-2xl font-semibold">Date to be announced</p>
        <p className="mt-1 text-sm text-[#e6d6b0]/80">Check back here — the time and link will show up as soon as they&rsquo;re set.</p>
      </section>
    )
  }

  const { date, time } = meetingLabel(book.meeting_at)

  return (
    <section className="relative overflow-hidden rounded-3xl bg-[#241812] p-5 text-[#f4ead3] ring-1 ring-[#a8822f]/50 sm:p-8">
      <div
        aria-hidden="true"
        className="candle-glow pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gradient-to-br from-[#d4af37]/35 to-[#6b1d1d]/45 blur-3xl"
      />
      <div className="relative grid items-center gap-6 sm:grid-cols-[1fr_auto]">
        <div className="flex items-center gap-5">
          <div className="hidden w-20 shrink-0 sm:block">
            <Cover book={book} small />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#e9cf86]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#e9cf86] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#e9cf86]" />
              </span>
              Next gathering
            </div>
            <p className="font-display mt-2 text-2xl font-semibold sm:text-3xl">{date}</p>
            <p className="mt-1 text-[#e6d6b0]">
              {time}
              {book.meeting_location ? <span className="text-[#e6d6b0]/80"> · {book.meeting_location}</span> : null}
            </p>
            <p className="mt-2 text-sm text-[#e6d6b0]/80">
              Discussing <span className="font-semibold text-white">{book.title}</span> by {book.author}
            </p>
          </div>
        </div>

        {book.meeting_link ? (
          <a
            href={book.meeting_link}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-[#d4af37] px-6 py-3 text-sm font-semibold text-[#241812] shadow-lg transition hover:bg-[#e9cf86]"
          >
            Join the meeting ↗
          </a>
        ) : (
          <span className="inline-flex items-center justify-center rounded-full border border-white/20 px-5 py-3 text-sm text-[#e6d6b0]/80">
            Link will be posted here
          </span>
        )}
      </div>
      <RsvpList bookId={book.id} rsvps={book.rsvps} />
    </section>
  )
}

function SectionHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <div className="font-display text-[11px] font-semibold uppercase tracking-[0.3em] text-[#8a6a2b]">{subtitle}</div>
      <div className="mt-1 flex items-center gap-4">
        <h2 className="font-display text-2xl font-bold text-[#3a1410] sm:text-3xl">{title}</h2>
        <span className="text-[#a8822f]" aria-hidden="true">
          ✦
        </span>
        <div className="ornament-line flex-1" />
      </div>
    </div>
  )
}

export default function BookclubView({
  books,
  picks,
  members = [],
  nextMeetingBook,
  currentId = null,
  isAdmin = false,
  wheel = { locked: false, unlockLabel: null },
  setupError,
}: {
  books: BookView[]
  picks: WheelPick[]
  members?: Member[]
  nextMeetingBook: BookView | null
  currentId?: string | null
  isAdmin?: boolean
  wheel?: { locked: boolean; unlockLabel: string | null }
  setupError?: boolean
}) {
  return (
    <div className="mx-auto max-w-5xl px-2 pb-44 pt-3 sm:px-4 sm:pb-64 sm:pt-8">
      <div className="rounded-[26px] gilded p-[3px] shadow-lg sm:rounded-[34px]">
        <div className="parchment space-y-8 rounded-[24px] px-4 py-6 text-[#2a1d15] sm:space-y-12 sm:rounded-[32px] sm:p-10">
          {/* Header */}
          <header className="text-center sm:text-left">
            <div>
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
                <Logo className="h-28 w-28 shrink-0 drop-shadow-[0_10px_18px_rgba(40,20,5,0.45)] sm:h-32 sm:w-32" />
                <div>
                  <div className="font-display text-[11px] font-semibold uppercase tracking-[0.35em] text-[#8a6a2b] sm:text-xs">
                    ✦ A gathering of readers ✦
                  </div>
                  <h1 className="font-display mt-2 text-[2.4rem] font-bold leading-[1.05] text-[#3a1410] sm:text-5xl lg:text-[3.25rem]">
                    EBT Big Book Club
                  </h1>
                </div>
              </div>
              <p className="mx-auto mt-3 max-w-md text-lg italic text-[#7a6347] sm:mx-0">
                One book a month. Everyone adds a pick, the wheel decides, and we gather to talk it through.
              </p>
              <div className="mt-5 flex justify-center sm:justify-start">
                <WelcomeAndJoin picks={picks} />
              </div>
            </div>
            <div className="mt-6 flex items-start justify-center gap-7 whitespace-nowrap sm:justify-start sm:gap-10">
              <MembersStat members={members} />
              <div>
                <div className="font-display text-3xl font-semibold text-[#3a1410]">{books.length}</div>
                <div className="text-sm text-[#7a6347]">{books.length === 1 ? 'book so far' : 'books so far'}</div>
              </div>
              <div>
                <div className="font-display text-3xl font-semibold text-[#3a1410]">{picks.length}</div>
                <div className="text-sm text-[#7a6347]">on the wheel</div>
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
            <SectionHeading title="The Shelf" subtitle="Month by month" />

            {books.length === 0 ? (
              <p className="rounded-2xl bg-[#fbf3df]/80 p-6 text-[#7a6347] ring-1 ring-[#d6bf8f]">
                Our first book is on its way — spin coming soon.
              </p>
            ) : (
              <div className="space-y-5">
                {books.map((b) => (
                  <MonthCard key={b.id} book={b} isCurrent={b.id === currentId} isAdmin={isAdmin} />
                ))}
              </div>
            )}
          </section>

          {/* On the wheel */}
          <section className="space-y-6">
            <SectionHeading title="The Wheel of Fate" subtitle="On the wheel" />
            <p className="-mt-3 max-w-xl text-[#7a6347]">
              Everyone adds a book they haven&rsquo;t read yet. Each month we spin, the winner comes off the wheel, and we
              keep going until every book has had its turn.
            </p>
            <SpinWheel picks={picks} isAdmin={isAdmin} locked={wheel.locked} unlockLabel={wheel.unlockLabel} />
          </section>
        </div>
      </div>
    </div>
  )
}
