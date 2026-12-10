// Shared types + helpers for the book club (public page and admin page).

export const BOOKCLUB_BUCKET = 'bookclub'


export type Book = {
  id: string
  month: string // YYYY-MM-DD (1st of the month)
  title: string
  author: string
  published_year: number | null
  page_count: number | null
  chapter_count: number | null
  picked_by: string | null
  blurb: string | null
  cover_path: string | null
  slides_path: string | null
  notes_path: string | null
  summary: string | null
  meeting_at: string | null
  meeting_link: string | null
  meeting_location: string | null
  created_at: string
}

export type BookComment = {
  id: string
  book_id: string
  name: string
  body: string | null
  rating: number | null
  gif_url: string | null
  created_at: string
}

export type WheelPick = {
  id: string
  person: string
  title: string
  author: string | null
  new_member?: boolean
  created_at: string
}

export type Rsvp = {
  id: string
  book_id: string
  name: string
  created_at: string
}

/** Name remembered on this device (shared by comments, RSVPs and new-member form). */
export const NAME_KEY = 'bookclub-name'

export function savedName() {
  try {
    return localStorage.getItem(NAME_KEY) ?? ''
  } catch {
    return ''
  }
}

export function rememberName(name: string) {
  try {
    localStorage.setItem(NAME_KEY, name)
  } catch {
    /* storage unavailable */
  }
}

/** Book with its files already turned into public URLs (for the public page). */
export type BookView = Book & {
  coverUrl: string | null
  slidesUrl: string | null
  notesUrl: string | null
  comments: BookComment[]
  rsvps: Rsvp[]
}

export type Member = {
  id: string
  name: string
  source: string
  created_at: string
}

const AVATAR_COLORS = ['bg-[#6b1d1d]', 'bg-[#1f3d2b]', 'bg-[#1d2547]', 'bg-[#4a2245]', 'bg-[#8a6a2b]', 'bg-[#2f4f4f]']

/** Same colour for the same name everywhere (comments, members). */
export function avatarColor(name: string) {
  let h = 0
  for (const ch of name.toLowerCase()) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return AVATAR_COLORS[h % AVATAR_COLORS.length]
}

export const WHEEL_COLORS = ['#6b1d1d', '#1f3d2b', '#b8892f', '#1d2547', '#4a2245', '#2f5f5a', '#8a4b1f', '#5c2a3d']

/** Times are shown in the club's home time zone so everyone sees the same thing. */
export const CLUB_TIME_ZONE = 'America/New_York'

/** YYYY-MM-DD for a moment, as a calendar date in the club's time zone. */
export function clubDate(when: string | Date) {
  return new Date(when).toLocaleDateString('en-CA', { timeZone: CLUB_TIME_ZONE })
}

export function publicFileUrl(path: string | null) {
  if (!path) return null
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!base) return null
  const encoded = path.split('/').map(encodeURIComponent).join('/')
  return `${base}/storage/v1/object/public/${BOOKCLUB_BUCKET}/${encoded}`
}

export function monthLabel(month: string) {
  // month is YYYY-MM-DD; parse as UTC so the label never shifts a month
  const [y, m] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function shortMonth(month: string) {
  const [y, m] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', {
    month: 'short',
    timeZone: 'UTC',
  })
}

export function meetingLabel(iso: string) {
  const d = new Date(iso)
  const date = d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: CLUB_TIME_ZONE,
  })
  const time = d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: CLUB_TIME_ZONE,
    timeZoneName: 'short',
  })
  return { date, time }
}

export function commentDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: CLUB_TIME_ZONE,
  })
}

export function ratingSummary(comments: BookComment[]) {
  const ratings = comments.map((c) => c.rating).filter((r): r is number => r != null)
  if (ratings.length === 0) return { average: null as number | null, count: 0 }
  const average = ratings.reduce((s, r) => s + r, 0) / ratings.length
  return { average: Math.round(average * 10) / 10, count: ratings.length }
}

export type FileKind = 'pdf' | 'office' | 'image' | 'other'

export function fileKind(path: string | null): FileKind {
  if (!path) return 'other'
  const ext = path.split('.').pop()?.toLowerCase() ?? ''
  if (ext === 'pdf') return 'pdf'
  if (['ppt', 'pptx', 'doc', 'docx', 'xls', 'xlsx'].includes(ext)) return 'office'
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif'].includes(ext)) return 'image'
  return 'other'
}

/** URL to show a file inside an iframe on the page. */
export function embedUrl(url: string, path: string | null) {
  const kind = fileKind(path)
  if (kind === 'office') {
    return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`
  }
  if (kind === 'pdf') return `${url}#view=FitH`
  return url
}

/** "2026-12" from "2026-12-01" (for <input type="month">) and back. */
export function toMonthInput(month: string) {
  return month.slice(0, 7)
}
export function fromMonthInput(value: string) {
  return `${value}-01`
}

/** ISO -> value for <input type="datetime-local"> in the browser's own time. */
export function toDateTimeLocal(iso: string | null) {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
