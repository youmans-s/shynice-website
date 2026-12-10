'use client'

import { useState } from 'react'
import { clubDate } from '@/lib/bookclub'

const DAY = 24 * 60 * 60 * 1000

// Work with plain calendar dates ("2026-12-10") so time zones and daylight saving can't shift a day.
function toTime(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}
function fromTime(t: number) {
  return new Date(t).toISOString().slice(0, 10)
}
function addDays(date: string, n: number) {
  return fromTime(toTime(date) + n * DAY)
}
function pretty(date: string, long = false) {
  return new Date(toTime(date)).toLocaleDateString('en-US', {
    weekday: long ? 'long' : 'short',
    month: long ? 'long' : 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}
function todayLocal() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const storageKey = (bookId: string) => `bookclub-plan-start-${bookId}`

export default function ReadingPlan({
  bookId,
  pages,
  chapters,
  meetingAt,
}: {
  bookId: string
  pages: number | null
  chapters: number | null
  meetingAt: string
}) {
  const meetingDay = clubDate(meetingAt)
  const finishBy = addDays(meetingDay, -1) // finish the day before we meet

  // Only rendered after someone opens the tab, so reading saved choices here is safe.
  const [start, setStart] = useState(() => {
    try {
      return localStorage.getItem(storageKey(bookId)) || todayLocal()
    } catch {
      return todayLocal()
    }
  })

  function choose(value: string) {
    setStart(value)
    try {
      if (value) localStorage.setItem(storageKey(bookId), value)
    } catch {
      /* ignore */
    }
  }

  const days = start ? Math.round((toTime(meetingDay) - toTime(start)) / DAY) : 0
  const weeks = Math.ceil(days / 7)

  const pagesPerDay = pages && days > 0 ? Math.ceil(pages / days) : null
  const chapterRate =
    chapters && days > 0
      ? days >= 7
        ? { n: Math.ceil((chapters * 7) / days), unit: 'week' }
        : { n: Math.ceil(chapters / days), unit: 'day' }
      : null

  const checkpoints =
    days > 0
      ? Array.from({ length: weeks }, (_, i) => {
          const dayNumber = Math.min((i + 1) * 7, days)
          return {
            label: dayNumber === days ? 'Finish' : `Week ${i + 1}`,
            by: addDays(start, dayNumber - 1),
            page: pages ? Math.min(pages, Math.ceil((pages * dayNumber) / days)) : null,
            chapter: chapters ? Math.min(chapters, Math.ceil((chapters * dayNumber) / days)) : null,
          }
        })
      : []

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="font-display text-lg font-semibold text-[#3a1410]">Your reading plan</div>
          <p className="text-sm text-[#7a6347]">
            {[pages ? `${pages} pages` : null, chapters ? `${chapters} chapters` : null].filter(Boolean).join(' · ')} ·
            we meet {pretty(meetingDay, true)}
          </p>
        </div>
        <label className="flex flex-col gap-1 text-sm font-semibold text-[#2a1d15]">
          I&rsquo;m starting on
          <input
            type="date"
            value={start}
            max={finishBy}
            onChange={(e) => choose(e.target.value)}
            className="rounded-xl border border-[#d6bf8f] bg-[#fbf3df] px-3 py-2 text-base font-normal outline-none focus:border-[#a8822f] sm:text-sm"
          />
        </label>
      </div>

      {!start ? null : days <= 0 ? (
        <p className="rounded-2xl bg-[#fbf3df]/90 p-4 text-sm text-[#3d2b1c] ring-1 ring-[#d6bf8f]">
          That&rsquo;s on or after our meeting ({pretty(meetingDay, true)}). Pick a start date before then.
        </p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {pagesPerDay ? (
              <div className="rounded-2xl bg-[#241812] p-4 text-[#f4ead3] ring-1 ring-[#a8822f]/50">
                <div className="font-display text-4xl font-semibold text-[#e9cf86]">{pagesPerDay}</div>
                <div className="text-sm">pages a day</div>
              </div>
            ) : null}
            {chapterRate ? (
              <div className="rounded-2xl bg-[#241812] p-4 text-[#f4ead3] ring-1 ring-[#a8822f]/50">
                <div className="font-display text-4xl font-semibold text-[#e9cf86]">{chapterRate.n}</div>
                <div className="text-sm">
                  {chapterRate.n === 1 ? 'chapter' : 'chapters'} a {chapterRate.unit}
                </div>
              </div>
            ) : null}
          </div>

          <p className="text-sm text-[#3d2b1c]">
            That&rsquo;s {days} {days === 1 ? 'day' : 'days'} of reading, finishing by{' '}
            <span className="font-semibold">{pretty(finishBy, true)}</span>, the day before we meet.
          </p>

          <ol className="divide-y divide-[#e0cda3] overflow-hidden rounded-2xl bg-[#fbf3df]/90 ring-1 ring-[#d6bf8f]">
            {checkpoints.map((c) => (
              <li key={c.label} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-4 py-2.5 text-sm">
                <span>
                  <span className="font-semibold text-[#2a1d15]">{c.label}</span>
                  <span className="text-[#7a6347]"> · by {pretty(c.by)}</span>
                </span>
                <span className="text-[#3d2b1c]">
                  {[c.page ? `through page ${c.page}` : null, c.chapter ? `chapter ${c.chapter}` : null]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  )
}
