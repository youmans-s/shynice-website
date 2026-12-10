'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { commentDate, ratingSummary, rememberName, savedName, type BookComment } from '@/lib/bookclub'
import Stars, { StarPicker } from './stars'
import GifPicker, { gifsEnabled } from './gif-picker'

const showGifSetupHint = !gifsEnabled && process.env.NODE_ENV === 'development'

const AVATAR_COLORS = ['bg-emerald-600', 'bg-pink-500', 'bg-amber-500', 'bg-sky-600', 'bg-violet-500', 'bg-rose-600']

function avatarColor(name: string) {
  let h = 0
  for (const ch of name.toLowerCase()) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return AVATAR_COLORS[h % AVATAR_COLORS.length]
}

export default function Discussion({
  bookId,
  bookTitle,
  comments,
}: {
  bookId: string
  bookTitle: string
  comments: BookComment[]
}) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const { average, count } = ratingSummary(comments)

  const [formOpen, setFormOpen] = useState(false)
  const [name, setName] = useState('')
  const [body, setBody] = useState('')
  const [rating, setRating] = useState<number | null>(null)
  const [gifUrl, setGifUrl] = useState<string | null>(null)
  const [pickingGif, setPickingGif] = useState(false)
  const [honeypot, setHoneypot] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [thanks, setThanks] = useState(false)

  function openForm() {
    setFormOpen(true)
    setThanks(false)
    if (!name) setName(savedName())
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (honeypot) return // bots fill hidden fields
    const n = name.trim()
    const b = body.trim()
    if (!n) return setError('Add your name so everyone knows who said it.')
    if (n.length > 40) return setError('Name is too long (40 characters max).')
    if (!b && rating == null && !gifUrl) return setError('Write something, pick a rating, or add a GIF.')
    if (b.length > 2000) return setError('Comment is too long (2,000 characters max).')

    setSending(true)
    const { error: insertError } = await supabase.from('bookclub_comments').insert({
      book_id: bookId,
      name: n,
      body: b || null,
      rating,
      gif_url: gifUrl,
    })
    setSending(false)

    if (insertError) return setError('Could not post that — please try again.')

    rememberName(n)
    setBody('')
    setRating(null)
    setGifUrl(null)
    setPickingGif(false)
    setFormOpen(false)
    setThanks(true)
    router.refresh()
  }

  return (
    <div className="space-y-5">
      {/* Overall rating */}
      <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-white/70 p-4 ring-1 ring-[#e7dfd0]">
        <div className="font-display text-4xl font-semibold text-[#22201c]">{average != null ? average.toFixed(1) : '–'}</div>
        <div>
          <Stars value={average ?? 0} size={20} />
          <div className="mt-1 text-xs text-[#6b645a]">
            {count === 0 ? 'No ratings yet — be the first' : `Club rating from ${count} ${count === 1 ? 'reader' : 'readers'}`}
          </div>
        </div>
        {!formOpen ? (
          <button
            type="button"
            onClick={openForm}
            className="ml-auto rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
          >
            + Add a comment
          </button>
        ) : null}
      </div>

      {thanks ? <p className="text-sm font-medium text-emerald-700">Thanks — your post is up!</p> : null}

      {/* Form */}
      {formOpen ? (
        <form onSubmit={submit} className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-[#e7dfd0]">
          <div className="text-sm font-semibold text-[#22201c]">Your thoughts on {bookTitle}</div>

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            maxLength={40}
            className="w-full rounded-xl border border-[#e7dfd0] bg-[#fbf7f0] px-3 py-2.5 text-base outline-none focus:border-emerald-600 sm:text-sm"
          />

          <StarPicker value={rating} onChange={setRating} />

          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="What did you think?"
            rows={4}
            maxLength={2000}
            className="w-full resize-y rounded-xl border border-[#e7dfd0] bg-[#fbf7f0] px-3 py-2 text-base outline-none focus:border-emerald-600 sm:text-sm"
          />

          {/* GIF option sits right under the comment box */}
          {!gifUrl && !pickingGif ? (
            gifsEnabled ? (
              <button
                type="button"
                onClick={() => setPickingGif(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[#e7dfd0] bg-white px-4 py-2 text-sm font-semibold text-[#22201c] transition hover:bg-[#f3ede2]"
              >
                <span className="rounded-md bg-[#22201c] px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-white">GIF</span>
                Add a GIF
              </button>
            ) : showGifSetupHint ? (
              <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900 ring-1 ring-amber-200">
                Only you see this (dev mode): the &ldquo;Add a GIF&rdquo; button appears here once
                NEXT_PUBLIC_GIPHY_API_KEY is in .env.local.
              </p>
            ) : null
          ) : null}

          {/* hidden from people, tempting to bots */}
          <input
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
            name="website"
          />

          {gifUrl ? (
            <div className="relative inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={gifUrl} alt="Chosen GIF" className="h-32 rounded-xl" />
              <button
                type="button"
                onClick={() => setGifUrl(null)}
                className="absolute right-1 top-1 rounded-full bg-black/60 px-2 text-xs text-white"
                aria-label="Remove GIF"
              >
                ✕
              </button>
            </div>
          ) : null}

          {pickingGif ? (
            <GifPicker
              onPick={(url) => {
                setGifUrl(url)
                setPickingGif(false)
              }}
              onClose={() => setPickingGif(false)}
            />
          ) : null}

          {error ? <p className="text-sm text-rose-700">{error}</p> : null}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setFormOpen(false)
                setPickingGif(false)
                setError(null)
              }}
              className="ml-auto rounded-full px-4 py-2 text-sm text-[#6b645a] hover:bg-[#f3ede2]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sending}
              className="rounded-full bg-emerald-700 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-60"
            >
              {sending ? 'Sending…' : 'Send'}
            </button>
          </div>
        </form>
      ) : null}

      {/* Comments */}
      {comments.length === 0 ? (
        <p className="text-sm text-[#6b645a]">No comments yet. Start the conversation!</p>
      ) : (
        <ul className="space-y-3">
          {comments.map((c) => (
            <li key={c.id} className="flex gap-3 rounded-2xl bg-white/70 p-4 ring-1 ring-[#e7dfd0]">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${avatarColor(c.name)}`}
                aria-hidden="true"
              >
                {c.name.trim().charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-semibold text-[#22201c]">{c.name}</span>
                  {c.rating != null ? <Stars value={c.rating} size={14} /> : null}
                  <span className="text-xs text-[#6b645a]">{commentDate(c.created_at)}</span>
                </div>
                {c.body ? <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-[#3a3530]">{c.body}</p> : null}
                {c.gif_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.gif_url} alt="GIF" className="mt-2 h-32 rounded-xl" loading="lazy" />
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
