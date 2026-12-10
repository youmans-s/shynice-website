'use client'

import { useEffect, useState } from 'react'

const GIPHY_KEY = process.env.NEXT_PUBLIC_GIPHY_API_KEY
// Must match the check in supabase/bookclub.sql
const ALLOWED = /^https:\/\/media[0-9]*\.giphy\.com\//

export const gifsEnabled = Boolean(GIPHY_KEY)

type Gif = { id: string; title: string; preview: string; url: string }

type GiphyImage = { url?: string }
type GiphyItem = {
  id: string
  title?: string
  images?: { fixed_height?: GiphyImage; fixed_height_small?: GiphyImage }
}

export default function GifPicker({ onPick, onClose }: { onPick: (url: string) => void; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [gifs, setGifs] = useState<Gif[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!GIPHY_KEY) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setLoading(true)
      setError(null)
      const q = query.trim()
      const endpoint = q
        ? `https://api.giphy.com/v1/gifs/search?api_key=${GIPHY_KEY}&q=${encodeURIComponent(q)}&limit=18&rating=pg-13`
        : `https://api.giphy.com/v1/gifs/trending?api_key=${GIPHY_KEY}&limit=18&rating=pg-13`
      try {
        const res = await fetch(endpoint, { signal: controller.signal })
        if (!res.ok) throw new Error(`GIPHY error ${res.status}`)
        const json = (await res.json()) as { data?: GiphyItem[] }
        const list: Gif[] = (json.data ?? [])
          .map((g) => ({
            id: g.id,
            title: g.title ?? 'GIF',
            preview: g.images?.fixed_height_small?.url ?? g.images?.fixed_height?.url ?? '',
            url: g.images?.fixed_height?.url ?? '',
          }))
          .filter((g) => ALLOWED.test(g.url) && g.preview)
        setGifs(list)
      } catch (e) {
        if ((e as Error).name !== 'AbortError') setError('Could not load GIFs right now.')
      } finally {
        setLoading(false)
      }
    }, 350)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  if (!GIPHY_KEY) return null

  return (
    <div className="rounded-2xl border border-[#d6bf8f] bg-[#fbf3df] p-3">
      <div className="flex items-center gap-2">
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search GIFs…"
          className="w-full rounded-xl border border-[#d6bf8f] bg-[#f4ead3] px-3 py-2 text-base outline-none focus:border-[#a8822f] sm:text-sm"
        />
        <button type="button" onClick={onClose} className="rounded-xl px-3 py-2 text-sm text-[#7a6347] hover:bg-[#eadbb8]">
          Close
        </button>
      </div>

      <div className="mt-3 grid max-h-64 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
        {gifs.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => onPick(g.url)}
            className="overflow-hidden rounded-lg ring-[#a8822f] transition hover:ring-2"
            title={g.title}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={g.preview} alt={g.title} className="h-24 w-full object-cover" loading="lazy" />
          </button>
        ))}
      </div>

      <div className="mt-2 flex items-center justify-between text-[11px] text-[#7a6347]">
        <span>{loading ? 'Loading…' : error ?? (gifs.length === 0 ? 'No GIFs found.' : '')}</span>
        <span className="font-semibold tracking-wide">Powered by GIPHY</span>
      </div>
    </div>
  )
}
