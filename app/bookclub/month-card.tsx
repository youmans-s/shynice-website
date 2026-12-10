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
      className={`flex aspect-[2/3] w-full flex-col justify-between rounded-md bg-gradient-to-br p-3 text-white shadow-[0_10px_25px_-10px_rgba(0,0,0,0.45)] ${tint} ${className}`}
    >
      <div className="font-display text-sm font-semibold leading-tight">{book.title}</div>
      <div className="text-[10px] uppercase tracking-widest opacity-80">{book.author}</div>
    </div>
  )
}

function FileFrame({ url, path, title }: { url: string; path: string | null; title: string }) {
  const kind = fileKind(path)
  return (
    <div className="space-y-2">
      {kind === 'image' ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={title} className="w-full rounded-xl ring-1 ring-[#e7dfd0]" />
      ) : kind === 'other' ? null : (
        <iframe
          src={embedUrl(url, path)}
          title={title}
          className="h-[60vh] min-h-[360px] w-full rounded-xl bg-white ring-1 ring-[#e7dfd0]"
          allowFullScreen
        />
      )}
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline"
      >
        {kind === 'other' ? 'Download file' : 'Open full screen'} ↗
      </a>
    </div>
  )
}

export default function MonthCard({ book, isCurrent }: { book: BookView; isCurrent: boolean }) {
  const [tab, setTab] = useState<Tab | null>(null)
  const { average, count } = ratingSummary(book.comments)
  const hasNotes = Boolean(book.summary?.trim() || book.notesUrl)
  const commentCount = book.comments.length

  const tabs: { id: Tab; label: string; enabled: boolean; soon: string }[] = [
    { id: 'slides', label: 'Slides', enabled: Boolean(book.slidesUrl), soon: 'Slides coming soon' },
    { id: 'notes', label: 'Summary notes', enabled: hasNotes, soon: 'Notes coming soon' },
    { id: 'discussion', label: `Discussion${commentCount ? ` · ${commentCount}` : ''}`, enabled: true, soon: '' },
  ]

  return (
    <article
      className={`overflow-hidden rounded-3xl bg-white/80 ring-1 transition ${
        isCurrent ? 'ring-2 ring-emerald-600/70' : 'ring-[#e7dfd0]'
      }`}
    >
      <div className="grid grid-cols-[64px_1fr] gap-4 p-4 sm:grid-cols-[84px_128px_1fr] sm:gap-6 sm:p-6">
        {/* Month spine */}
        <div className="flex flex-col items-center justify-start rounded-2xl bg-[#22201c] py-4 text-[#fbf7f0] sm:row-span-1">
          <span className="font-display text-xl font-semibold uppercase tracking-wider sm:text-2xl">{shortMonth(book.month)}</span>
          <span className="mt-1 text-xs tracking-widest text-[#cfc6b6]">{book.month.slice(0, 4)}</span>
        </div>

        {/* Cover (sits under the title on phones) */}
        <div className="col-start-2 w-28 sm:col-start-auto sm:w-full">
          <Cover book={book} />
        </div>

        {/* Details */}
        <div className="col-span-2 min-w-0 sm:col-span-1">
          <div className="flex flex-wrap items-center gap-2">
            {isCurrent ? (
              <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white">
                Current read
              </span>
            ) : null}
            <span className="text-xs font-medium uppercase tracking-widest text-[#6b645a]">{monthLabel(book.month)}</span>
          </div>

          <h3 className="font-display mt-2 text-2xl font-semibold leading-tight text-[#22201c] sm:text-3xl">{book.title}</h3>
          <p className="mt-1 text-[#3a3530]">
            by <span className="font-medium">{book.author}</span>
            {book.published_year ? <span className="text-[#6b645a]"> · {book.published_year}</span> : null}
          </p>
          {book.picked_by ? <p className="mt-1 text-sm text-[#6b645a]">{book.picked_by}&rsquo;s pick</p> : null}

          <div className="mt-3 flex items-center gap-2 text-sm">
            <Stars value={average ?? 0} size={16} />
            <span className="text-[#6b645a]">
              {average != null ? `${average.toFixed(1)} · ${count} ${count === 1 ? 'rating' : 'ratings'}` : 'Not rated yet'}
            </span>
          </div>

          {book.blurb ? <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#3a3530]">{book.blurb}</p> : null}

          <div className="mt-4 flex flex-wrap gap-2">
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
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    active
                      ? 'bg-[#22201c] text-white'
                      : t.enabled
                        ? 'bg-[#f3ede2] text-[#22201c] hover:bg-[#e9e0d0]'
                        : 'cursor-not-allowed bg-[#f3ede2]/60 text-[#a79f92]'
                  }`}
                >
                  {t.enabled ? t.label : t.soon}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {tab ? (
        <div className="border-t border-[#e7dfd0] bg-[#fbf7f0]/80 p-4 sm:p-6">
          {tab === 'slides' && book.slidesUrl ? (
            <FileFrame url={book.slidesUrl} path={book.slides_path} title={`${book.title} slides`} />
          ) : null}

          {tab === 'notes' ? (
            <div className="space-y-4">
              {book.summary?.trim() ? (
                <div className="max-w-3xl whitespace-pre-line text-[15px] leading-relaxed text-[#3a3530]">{book.summary}</div>
              ) : null}
              {book.notesUrl ? <FileFrame url={book.notesUrl} path={book.notes_path} title={`${book.title} notes`} /> : null}
            </div>
          ) : null}

          {tab === 'discussion' ? <Discussion bookId={book.id} bookTitle={book.title} comments={book.comments} /> : null}
        </div>
      ) : null}
    </article>
  )
}
