import { createClient } from '@/lib/supabase/server'
import { CLUB_TIME_ZONE, clubDate, meetingLabel, publicFileUrl, type Book, type BookComment, type BookView, type Member, type Rsvp, type WheelPick } from '@/lib/bookclub'
import BookclubView from './bookclub-view'

// Always show the latest meeting link, comments and ratings.
export const dynamic = 'force-dynamic'

// A meeting still counts as "next" until a few hours after it starts.
const MEETING_GRACE_MS = 4 * 60 * 60 * 1000

function findNextMeeting(books: BookView[]) {
  const cutoff = Date.now() - MEETING_GRACE_MS
  return (
    books
      .filter((b) => b.meeting_at && new Date(b.meeting_at).getTime() >= cutoff)
      .sort((a, b) => new Date(a.meeting_at!).getTime() - new Date(b.meeting_at!).getTime())[0] ?? null
  )
}

/** The "Current read": the book with the upcoming meeting, else a book for this month or later. */
function findCurrentId(books: BookView[], next: BookView | null) {
  if (next) return next.id
  const now = new Date().toLocaleDateString('en-CA', { timeZone: CLUB_TIME_ZONE }) // YYYY-MM-DD
  const thisMonth = `${now.slice(0, 7)}-01`
  return books.find((b) => b.month >= thisMonth)?.id ?? null
}

/** The wheel only spins on the day of the next gathering (club time). */
function wheelLock(next: BookView | null) {
  if (!next?.meeting_at) return { locked: true, unlockLabel: null }
  const open = clubDate(next.meeting_at) === clubDate(new Date())
  return { locked: !open, unlockLabel: meetingLabel(next.meeting_at).date }
}

export default async function BookclubPage() {
  const supabase = await createClient()

  const [booksRes, commentsRes, picksRes, rsvpsRes, membersRes] = await Promise.all([
    supabase.from('bookclub_books').select('*').order('month', { ascending: false }).order('created_at', { ascending: false }),
    supabase.from('bookclub_comments').select('*').order('created_at', { ascending: true }),
    supabase.from('bookclub_picks').select('*').order('created_at', { ascending: true }),
    supabase.from('bookclub_rsvps').select('*').order('created_at', { ascending: true }),
    supabase.from('bookclub_members').select('*').order('name', { ascending: true }),
  ])

  const books = (booksRes.data as Book[] | null) ?? []
  const comments = (commentsRes.data as BookComment[] | null) ?? []
  const picks = (picksRes.data as WheelPick[] | null) ?? []
  const rsvps = (rsvpsRes.data as Rsvp[] | null) ?? []
  const members = (membersRes.data as Member[] | null) ?? []

  const views: BookView[] = books.map((b) => ({
    ...b,
    coverUrl: publicFileUrl(b.cover_path),
    slidesUrl: publicFileUrl(b.slides_path),
    notesUrl: publicFileUrl(b.notes_path),
    comments: comments.filter((c) => c.book_id === b.id),
    rsvps: rsvps.filter((r) => r.book_id === b.id),
  }))

  const nextMeetingBook = findNextMeeting(views)

  // Signed in as you? Then the wheel offers "Make it next month's book".
  const { data: userData } = await supabase.auth.getUser()
  const email = userData.user?.email
  const adminEmail = process.env.ADMIN_EMAIL
  const isAdmin = Boolean(email && (!adminEmail || email.toLowerCase() === adminEmail.toLowerCase()))

  return (
    <BookclubView
      books={views}
      picks={picks}
      members={members}
      nextMeetingBook={nextMeetingBook}
      currentId={findCurrentId(views, nextMeetingBook)}
      isAdmin={isAdmin}
      wheel={wheelLock(nextMeetingBook)}
      setupError={Boolean(booksRes.error)}
    />
  )
}
