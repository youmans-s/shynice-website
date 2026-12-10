'use client'

import { useState } from 'react'
import { embedUrl, fileKind, monthLabel, ratingSummary, shortMonth, type BookView } from '@/lib/bookclub'
import Stars from './stars'
import Discussion from './discussion'
import ReadingPlan from './reading-plan'

type Tab = 'slides' | 'notes' | 'plan' | 'discussion'

// Placeholder covers look like old leather-bound books
const COVER_TINTS = [
  'from-[#6b1d1d] to-[#3a0d0f]',
  'from-[#1f3d2b] to-[#0f2018]',
  'from-[#1d2547] to-[#0d1126]',
  'from-[#4a2245] to-[#231022]',
  'from-[#5a3a1e] to-[#2b1a0c]',
]

export function Cover({
  book,
  className = '',
  small = false,
}: {
  book: Pick<BookView, 'title' | 'author' | 'coverUrl'>
  className?: string
  small?: boolean
}) {
  if (book.coverUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={book.coverUrl}
        alt={`Cover of ${book.title}`}
        className={`aspect-[2/3] w-full rounded-md object-cover shadow-[0_10px_25px_-10px_rgba(0,0,0,0.45)] ring-1 ring-black/10 ${className}`}
      />
    )
  }
  const tint = COVER_TINTS[book.title.length % COVER_TINTS.length]
  return (
    <div
      className={`flex aspect-[2/3] w-full flex-col justify-between overflow-hidden rounded-md bg-gradient-to-br p-2.5 text-[#e9cf86] shadow-[0_10px_25px_-10px_rgba(0,0,0,0.55)] ring-1 ring-inset ring-[#a8822f]/60 sm:p-3 ${tint} ${className}`}
    >
      <div className={`font-display hyphens-auto font-semibold leading-tight ${small ? 'text-[9px]' : 'text-sm'}`}>{book.title}</div>
      <div className="hyphens-auto text-[8px] uppercase tracking-wider opacity-80 sm:text-[10px] sm:tracking-widest">{book.author}</div>
    </div>
  )
}

function FileFrame({ url, path, title, label }: { url: string; path: string | null; title: string; label: string }) {
  const kind = fileKind(path)
  return (
    <div className="space-y-2">
      {kind === 'image' ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={title} className="w-full rounded-xl ring-1 ring-[#d6bf8f]" />
      ) : kind === 'other' ? null : (
        // Phones don't show PDFs/PowerPoints well inside a page, so they get a big button instead.
        <iframe
          src={embedUrl(url, path)}
          title={title}
          className="hidden h-[60vh] min-h-[360px] w-full rounded-xl bg-[#fbf3df] ring-1 ring-[#d6bf8f] sm:block"
          allowFullScreen
        />
      )}
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="flex w-full items-center justify-center gap-1 rounded-full bg-[#241812] px-5 py-3 text-sm font-semibold text-white sm:inline-flex sm:w-auto sm:bg-transparent sm:p-0 sm:text-[#7a2424] sm:hover:underline"
      >
        {kind === 'other' ? (
          'Download file'
        ) : (
          <>
            <span className="sm:hidden">Open {label}</span>
            <span className="hidden sm:inline">Open full screen</span>
          </>
        )}{' '}
        ↗
      </a>
    </div>
  )
}

export default function MonthCard({
  book,
  isCurrent,
  isAdmin = false,
}: {
  book: BookView
  isCurrent: boolean
  isAdmin?: boolean
}) {
  const [tab, setTab] = useState<Tab | null>(null)
  const { average, count } = ratingSummary(book.comments)
  const hasNotes = Boolean(book.summary?.trim())
  const commentCount = book.comments.length

  const tabs: { id: Tab; label: string; enabled: boolean; soon: string }[] = [
    { id: 'slides', label: 'Slides', enabled: Boolean(book.slidesUrl), soon: 'Slides soon' },
    { id: 'notes', label: 'Call recap', enabled: hasNotes, soon: 'Recap soon' },
    { id: 'discussion', label: 'Discussion', enabled: true, soon: '' },
  ]
  // Reading plan: current book only, once you've added the meeting and page/chapter counts
  const hasPlan = isCurrent && Boolean(book.meeting_at) && Boolean(book.page_count || book.chapter_count)
  if (hasPlan) tabs.splice(2, 0, { id: 'plan', label: 'Reading plan', enabled: true, soon: '' })

  return (
    <article
      className={`overflow-hidden rounded-3xl bg-[#fbf3df]/90 ring-1 transition ${
        isCurrent ? 'ring-2 ring-[#a8822f]' : 'ring-[#d6bf8f]'
      }`}
    >
      {/* Phones: cover | details, buttons full width below. Desktop: month spine | cover | details. */}
      <div className="grid grid-cols-[84px_1fr] gap-x-4 gap-y-4 p-4 sm:grid-cols-[84px_128px_1fr] sm:gap-x-6 sm:p-6">
        {/* Month spine (desktop) */}
        <div className="hidden flex-col items-center justify-start rounded-2xl bg-[#241812] py-4 text-[#f4ead3] sm:row-span-2 sm:flex">
          <span className="font-display text-2xl font-semibold uppercase tracking-wider">{shortMonth(book.month)}</span>
          <span className="mt-1 text-xs tracking-widest text-[#e6d6b0]/80">{book.month.slice(0, 4)}</span>
        </div>

        {/* Cover */}
        <div className="sm:row-span-2">
          <Cover book={book} />
        </div>

        {/* Details */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {isCurrent ? (
              <span className="rounded-full bg-[#6b1d1d] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white sm:text-[11px]">
                Current read
              </span>
            ) : null}
            <span className="text-[11px] font-medium uppercase tracking-widest text-[#7a6347] sm:text-xs">
              {monthLabel(book.month)}
            </span>
          </div>

          <h3 className="font-display mt-1.5 text-xl font-semibold leading-tight text-[#2a1d15] sm:mt-2 sm:text-3xl">
            {book.title}
          </h3>
          <p className="mt-1 text-sm text-[#3d2b1c] sm:text-base">
            by <span className="font-medium">{book.author}</span>
            {book.published_year ? <span className="text-[#7a6347]"> · {book.published_year}</span> : null}
          </p>
          {book.picked_by ? <p className="mt-0.5 text-sm text-[#7a6347]">{book.picked_by}&rsquo;s pick</p> : null}

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm sm:mt-3">
            <Stars value={average ?? 0} size={15} />
            <span className="text-[#7a6347]">
              {average != null ? `${average.toFixed(1)} · ${count} ${count === 1 ? 'rating' : 'ratings'}` : 'Not rated yet'}
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div
          className={`col-span-2 grid ${tabs.length === 4 ? 'grid-cols-2' : 'grid-cols-3'} gap-2 sm:col-span-1 sm:col-start-3 sm:flex sm:flex-wrap`}
        >
          {tabs.map((t) => {
            const active = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                disabled={!t.enabled}
                title={t.enabled ? undefined : t.soon}
                onClick={() => setTab(active ? null : t.id)}
                aria-expanded={active}
                className={`relative whitespace-nowrap rounded-full px-2 py-2.5 text-[13px] font-semibold transition sm:px-4 sm:py-2 sm:text-sm ${
                  active
                    ? 'bg-[#241812] text-white'
                    : t.enabled
                      ? 'bg-[#eadbb8] text-[#2a1d15] hover:bg-[#e0cda3]'
                      : 'cursor-not-allowed bg-[#eadbb8]/50 text-[#a8916b]'
                }`}
              >
                {t.enabled ? t.label : t.soon}
                {t.id === 'discussion' && commentCount > 0 ? (
                  <span className="absolute -right-1 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#6b1d1d] px-1.5 text-[11px] font-bold text-white sm:static sm:ml-1.5 sm:inline-flex sm:h-auto sm:min-w-0 sm:bg-transparent sm:p-0 sm:text-sm sm:font-semibold sm:text-inherit">
                    <span className="hidden sm:inline">·&nbsp;</span>
                    {commentCount}
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>
      </div>

      {tab ? (
        <div className="border-t border-[#d6bf8f] bg-[#f4ead3]/80 p-4 sm:p-6">
          {tab === 'slides' && book.slidesUrl ? (
            <FileFrame url={book.slidesUrl} path={book.slides_path} title={`${book.title} slides`} label="slides" />
          ) : null}

          {tab === 'notes' ? (
            <div className="max-w-3xl whitespace-pre-line break-words text-[15px] leading-relaxed text-[#3d2b1c]">
              {book.summary}
            </div>
          ) : null}

          {tab === 'plan' && book.meeting_at ? (
            <ReadingPlan
              bookId={book.id}
              pages={book.page_count}
              chapters={book.chapter_count}
              meetingAt={book.meeting_at}
            />
          ) : null}

          {tab === 'discussion' ? <Discussion bookId={book.id} bookTitle={book.title} comments={book.comments} isAdmin={isAdmin} /> : null}
        </div>
      ) : null}
    </article>
  )
}
