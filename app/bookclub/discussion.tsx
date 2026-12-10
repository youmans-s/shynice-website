'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { avatarColor, ratingSummary, rememberName, savedName, type BookComment } from '@/lib/bookclub'
import Stars, { StarPicker } from './stars'
import GifPicker, { gifsEnabled } from './gif-picker'

const isDev = process.env.NODE_ENV === 'development'

export default function Discussion({
  bookId,
  bookTitle,
  comments,
  isAdmin = false,
}: {
  bookId: string
  bookTitle: string
  comments: BookComment[]
  isAdmin?: boolean
}) {
  // When GIFs are off, tell you (signed in, or testing locally) why. Visitors never see this.
  const showGifSetupHint = !gifsEnabled && (isDev || isAdmin)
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
      <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-[#fbf3df]/80 p-4 ring-1 ring-[#d6bf8f]">
        <div className="font-display text-4xl font-semibold text-[#2a1d15]">{average != null ? average.toFixed(1) : '–'}</div>
        <div>
          <Stars value={average ?? 0} size={20} />
          <div className="mt-1 text-xs text-[#7a6347]">
            {count === 0 ? 'No ratings yet — be the first' : `Club rating from ${count} ${count === 1 ? 'reader' : 'readers'}`}
          </div>
        </div>
        {!formOpen ? (
          <button
            type="button"
            onClick={openForm}
            className="ml-auto rounded-full bg-[#6b1d1d] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#531414]"
          >
            + Add a comment
          </button>
        ) : null}
      </div>

      {thanks ? <p className="text-sm font-medium text-[#7a2424]">Thanks — your post is up!</p> : null}

      {/* Form */}
      {formOpen ? (
        <form onSubmit={submit} className="space-y-3 rounded-2xl bg-[#fbf3df] p-4 ring-1 ring-[#d6bf8f]">
          <div className="text-sm font-semibold text-[#2a1d15]">Your thoughts on {bookTitle}</div>

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            maxLength={40}
            className="w-full rounded-xl border border-[#d6bf8f] bg-[#f4ead3] px-3 py-2.5 text-base outline-none focus:border-[#a8822f] sm:text-sm"
          />

          <StarPicker value={rating} onChange={setRating} />

          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="What did you think?"
            rows={4}
            maxLength={2000}
            className="w-full resize-y rounded-xl border border-[#d6bf8f] bg-[#f4ead3] px-3 py-2 text-base outline-none focus:border-[#a8822f] sm:text-sm"
          />

          {/* GIF option sits right under the comment box */}
          {!gifUrl && !pickingGif ? (
            gifsEnabled ? (
              <button
                type="button"
                onClick={() => setPickingGif(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[#d6bf8f] bg-[#fbf3df] px-4 py-2 text-sm font-semibold text-[#2a1d15] transition hover:bg-[#eadbb8]"
              >
                <span className="rounded-md bg-[#241812] px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-white">GIF</span>
                Add a GIF
              </button>
            ) : showGifSetupHint ? (
              <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900 ring-1 ring-amber-200">
                Only you see this: GIFs are off because this copy of the site has no GIPHY key. On the live site, add
                NEXT_PUBLIC_GIPHY_API_KEY in Vercel (Settings → Environment Variables), then redeploy. Testing on your
                Mac? Put it in .env.local and restart npm run dev.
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
              className="ml-auto rounded-full px-4 py-2 text-sm text-[#7a6347] hover:bg-[#eadbb8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sending}
              className="rounded-full bg-[#6b1d1d] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#531414] disabled:opacity-60"
            >
              {sending ? 'Sending…' : 'Send'}
            </button>
          </div>
        </form>
      ) : null}

      {/* Comments */}
      {comments.length === 0 ? (
        <p className="text-sm text-[#7a6347]">No comments yet. Start the conversation!</p>
      ) : (
        <ul className="space-y-3">
          {comments.map((c) => (
            <li key={c.id} className="flex gap-3 rounded-2xl bg-[#fbf3df]/80 p-4 ring-1 ring-[#d6bf8f]">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${avatarColor(c.name)}`}
                aria-hidden="true"
              >
                {c.name.trim().charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-semibold text-[#2a1d15]">{c.name}</span>
                  {c.rating != null ? <Stars value={c.rating} size={14} /> : null}
                </div>
                {c.body ? <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-[#3d2b1c]">{c.body}</p> : null}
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
