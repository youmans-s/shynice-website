'use client'

import { useState } from 'react'
import { embedUrl, fileKind, monthLabel, ratingSummary, shortMonth, type BookView } from '@/lib/bookclub'
import Stars from './stars'
import Discussion from './discussion'

type Tab = 'slides' | 'notes' | 'discussion'

const COVER_TINTS = [
  'from-emerald-700 to-emerald-900',
  'from-rose-600 to-pink-800',
  'from-amber-600 to-orange-800',
  'from-sky-700 to-indigo-900',
  'from-violet-600 to-purple-900',
]

export function Cover({ book, className = '' }: { book: Pick<BookView, 'title' | 'author' | 'coverUrl'>; className?: string }) {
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
      className={`flex aspect-[2/3] w-full flex-col justify-between overflow-hidden rounded-md bg-gradient-to-br p-2.5 text-white sm:p-3 shadow-[0_10px_25px_-10px_rgba(0,0,0,0.45)] ${tint} ${className}`}
    >
      <div className="font-display hyphens-auto text-sm font-semibold leading-tight">{book.title}</div>
      <div className="hyphens-auto text-[9px] uppercase tracking-wider opacity-80 sm:text-[10px] sm:tracking-widest">{book.author}</div>
    </div>
  )
}

function FileFrame({ url, path, title, label }: { url: string; path: string | null; title: string; label: string }) {
  const kind = fileKind(path)
  return (
    <div className="space-y-2">
      {kind === 'image' ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={title} className="w-full rounded-xl ring-1 ring-[#e7dfd0]" />
      ) : kind === 'other' ? null : (
        // Phones don't show PDFs/PowerPoints well inside a page, so they get a big button instead.
        <iframe
          src={embedUrl(url, path)}
          title={title}
          className="hidden h-[60vh] min-h-[360px] w-full rounded-xl bg-white ring-1 ring-[#e7dfd0] sm:block"
          allowFullScreen
        />
      )}
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="flex w-full items-center justify-center gap-1 rounded-full bg-[#22201c] px-5 py-3 text-sm font-semibold text-white sm:inline-flex sm:w-auto sm:bg-transparent sm:p-0 sm:text-emerald-700 sm:hover:underline"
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

export default function MonthCard({ book, isCurrent }: { book: BookView; isCurrent: boolean }) {
  const [tab, setTab] = useState<Tab | null>(null)
  const { average, count } = ratingSummary(book.comments)
  const hasNotes = Boolean(book.summary?.trim())
  const commentCount = book.comments.length

  const tabs: { id: Tab; label: string; enabled: boolean; soon: string }[] = [
    { id: 'slides', label: 'Slides', enabled: Boolean(book.slidesUrl), soon: 'Slides soon' },
    { id: 'notes', label: 'Call recap', enabled: hasNotes, soon: 'Recap soon' },
    { id: 'discussion', label: 'Discussion', enabled: true, soon: '' },
  ]

  return (
    <article
      className={`overflow-hidden rounded-3xl bg-white/80 ring-1 transition ${
        isCurrent ? 'ring-2 ring-emerald-600/70' : 'ring-[#e7dfd0]'
      }`}
    >
      {/* Phones: cover | details, buttons full width below. Desktop: month spine | cover | details. */}
      <div className="grid grid-cols-[84px_1fr] gap-x-4 gap-y-4 p-4 sm:grid-cols-[84px_128px_1fr] sm:gap-x-6 sm:p-6">
        {/* Month spine (desktop) */}
        <div className="hidden flex-col items-center justify-start rounded-2xl bg-[#22201c] py-4 text-[#fbf7f0] sm:row-span-2 sm:flex">
          <span className="font-display text-2xl font-semibold uppercase tracking-wider">{shortMonth(book.month)}</span>
          <span className="mt-1 text-xs tracking-widest text-[#cfc6b6]">{book.month.slice(0, 4)}</span>
        </div>

        {/* Cover */}
        <div className="sm:row-span-2">
          <Cover book={book} />
        </div>

        {/* Details */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {isCurrent ? (
              <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white sm:text-[11px]">
                Current read
              </span>
            ) : null}
            <span className="text-[11px] font-medium uppercase tracking-widest text-[#6b645a] sm:text-xs">
              {monthLabel(book.month)}
            </span>
          </div>

          <h3 className="font-display mt-1.5 text-xl font-semibold leading-tight text-[#22201c] sm:mt-2 sm:text-3xl">
            {book.title}
          </h3>
          <p className="mt-1 text-sm text-[#3a3530] sm:text-base">
            by <span className="font-medium">{book.author}</span>
            {book.published_year ? <span className="text-[#6b645a]"> · {book.published_year}</span> : null}
          </p>
          {book.picked_by ? <p className="mt-0.5 text-sm text-[#6b645a]">{book.picked_by}&rsquo;s pick</p> : null}

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm sm:mt-3">
            <Stars value={average ?? 0} size={15} />
            <span className="text-[#6b645a]">
              {average != null ? `${average.toFixed(1)} · ${count} ${count === 1 ? 'rating' : 'ratings'}` : 'Not rated yet'}
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div className="col-span-2 grid grid-cols-3 gap-2 sm:col-span-1 sm:col-start-3 sm:flex sm:flex-wrap">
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
                    ? 'bg-[#22201c] text-white'
                    : t.enabled
                      ? 'bg-[#f3ede2] text-[#22201c] hover:bg-[#e9e0d0]'
                      : 'cursor-not-allowed bg-[#f3ede2]/60 text-[#a79f92]'
                }`}
              >
                {t.enabled ? t.label : t.soon}
                {t.id === 'discussion' && commentCount > 0 ? (
                  <span className="absolute -right-1 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-pink-500 px-1.5 text-[11px] font-bold text-white sm:static sm:ml-1.5 sm:inline-flex sm:h-auto sm:min-w-0 sm:bg-transparent sm:p-0 sm:text-sm sm:font-semibold sm:text-inherit">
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
        <div className="border-t border-[#e7dfd0] bg-[#fbf7f0]/80 p-4 sm:p-6">
          {tab === 'slides' && book.slidesUrl ? (
            <FileFrame url={book.slidesUrl} path={book.slides_path} title={`${book.title} slides`} label="slides" />
          ) : null}

          {tab === 'notes' ? (
            <div className="max-w-3xl whitespace-pre-line break-words text-[15px] leading-relaxed text-[#3a3530]">
              {book.summary}
            </div>
          ) : null}

          {tab === 'discussion' ? <Discussion bookId={book.id} bookTitle={book.title} comments={book.comments} /> : null}
        </div>
      ) : null}
    </article>
  )
}
