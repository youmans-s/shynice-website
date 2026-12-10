'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import ImageDropzone from '@/components/ImageDropzone'
import {
  BOOKCLUB_BUCKET,
  commentDate,
  fromMonthInput,
  meetingLabel,
  monthLabel,
  publicFileUrl,
  toDateTimeLocal,
  toMonthInput,
  type Book,
  type BookComment,
  type Member,
  type Rsvp,
  type WheelPick,
} from '@/lib/bookclub'

type FileField = 'cover' | 'slides'

type FormState = {
  month: string // YYYY-MM
  title: string
  author: string
  published_year: string
  page_count: string
  chapter_count: string
  picked_by: string
  summary: string
  hasMeeting: boolean
  meeting_at: string // datetime-local value
  meeting_link: string
  meeting_location: string
  files: Record<FileField, File | null>
  remove: Record<FileField, boolean>
}

const PATH_COLUMN: Record<FileField, 'cover_path' | 'slides_path'> = {
  cover: 'cover_path',
  slides: 'slides_path',
}

const FILE_INPUTS: { field: FileField; label: string; accept: string; hint: string; types: string }[] = [
  { field: 'cover', label: 'Book cover', accept: 'image/*', hint: 'Drop the cover image', types: 'PNG, JPG, etc.' },
  { field: 'slides', label: 'Slides', accept: '.pdf,.ppt,.pptx,application/pdf', hint: 'Drop the PDF or PowerPoint', types: 'PDF, PPT or PPTX' },
]

function thisMonth() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function lastMonth() {
  const d = new Date()
  d.setDate(1)
  d.setMonth(d.getMonth() - 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function emptyForm(): FormState {
  return {
    month: thisMonth(),
    title: '',
    author: '',
    published_year: '',
    page_count: '',
    chapter_count: '',
    picked_by: '',
    summary: '',
    hasMeeting: false,
    meeting_at: '',
    meeting_link: '',
    meeting_location: '',
    files: { cover: null, slides: null },
    remove: { cover: false, slides: false },
  }
}

function safeFilename(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]+/g, '-')
}

function fileName(path: string | null) {
  if (!path) return null
  return path.split('/').pop()?.replace(/^[0-9a-f-]{36}-/, '') ?? path
}

// text-base on phones stops iPhone Safari from zooming in when you tap a field
const input =
  'w-full rounded-md border px-3 py-2 text-base outline-none focus:border-neutral-900 sm:text-sm'

function FileInput({
  label,
  accept,
  hint,
  types,
  file,
  currentPath,
  removing,
  onFile,
  onToggleRemove,
}: {
  label: string
  accept: string
  hint: string
  types: string
  file: File | null
  currentPath: string | null
  removing: boolean
  onFile: (f: File | null) => void
  onToggleRemove: () => void
}) {
  return (
    <div className="space-y-1">
      <ImageDropzone label={label} accept={accept} hint={hint} types={types} file={file} onFile={onFile} />
      {currentPath && !file ? (
        <div className="flex items-center gap-3 text-xs text-neutral-600">
          <span className={removing ? 'line-through' : ''}>
            Current:{' '}
            <a href={publicFileUrl(currentPath) ?? '#'} target="_blank" rel="noreferrer" className="underline">
              {fileName(currentPath)}
            </a>
          </span>
          <button type="button" onClick={onToggleRemove} className="underline">
            {removing ? 'Keep it' : 'Remove'}
          </button>
        </div>
      ) : null}
    </div>
  )
}

export default function BookclubAdminClient() {
  const supabase = useMemo(() => createClient(), [])

  const [books, setBooks] = useState<Book[]>([])
  const [picks, setPicks] = useState<WheelPick[]>([])
  const [comments, setComments] = useState<BookComment[]>([])
  const [rsvps, setRsvps] = useState<Rsvp[]>([])
  const [members, setMembers] = useState<Member[]>([])
  const [memberName, setMemberName] = useState('')
  const handledPickParam = useRef(false)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Book | null>(null)
  const [fromPick, setFromPick] = useState<WheelPick | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [saving, setSaving] = useState(false)

  const [pickForm, setPickForm] = useState({ person: '', title: '', author: '' })

  async function loadAll() {
    setLoading(true)
    setErrorMsg(null)
    const [b, p, c, r, mem] = await Promise.all([
      supabase.from('bookclub_books').select('*').order('month', { ascending: false }),
      supabase.from('bookclub_picks').select('*').order('created_at', { ascending: true }),
      supabase.from('bookclub_comments').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.from('bookclub_rsvps').select('*').order('created_at', { ascending: true }),
      supabase.from('bookclub_members').select('*').order('name', { ascending: true }),
    ])
    const err = b.error ?? p.error ?? c.error ?? r.error ?? mem.error
    if (err) {
      setErrorMsg(
        `${err.message} — if the tables don't exist yet, run supabase/bookclub.sql in the Supabase SQL editor.`
      )
    }
    setBooks((b.data as Book[]) ?? [])
    setPicks((p.data as WheelPick[]) ?? [])
    setComments((c.data as BookComment[]) ?? [])
    setRsvps((r.data as Rsvp[]) ?? [])
    setMembers((mem.data as Member[]) ?? [])
    setLoading(false)

    // Came here from "Make it next month's book" on the public wheel
    if (!handledPickParam.current) {
      handledPickParam.current = true
      const pickId = new URLSearchParams(window.location.search).get('pick')
      const pick = ((p.data as WheelPick[]) ?? []).find((x) => x.id === pickId)
      if (pick) openAdd(pick)
      else if (pickId) setNotice('That pick is no longer on the wheel.')
    }
  }

  useEffect(() => {
    loadAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }
  function setFile(field: FileField, file: File | null) {
    setForm((f) => ({ ...f, files: { ...f.files, [field]: file }, remove: { ...f.remove, [field]: false } }))
  }
  function toggleRemove(field: FileField) {
    setForm((f) => ({ ...f, remove: { ...f.remove, [field]: !f.remove[field] } }))
  }

  /** current = this month's book (meeting details on); otherwise a past book. */
  function openAdd(pick?: WheelPick, current = true) {
    setEditing(null)
    setFromPick(pick ?? null)
    setForm({
      ...emptyForm(),
      month: current ? thisMonth() : lastMonth(),
      hasMeeting: current,
      title: pick?.title ?? '',
      author: pick?.author ?? '',
      picked_by: pick?.person ?? '',
    })
    setNotice(null)
    setFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function openEdit(b: Book) {
    setEditing(b)
    setFromPick(null)
    setForm({
      month: toMonthInput(b.month),
      title: b.title,
      author: b.author,
      published_year: b.published_year != null ? String(b.published_year) : '',
      page_count: b.page_count != null ? String(b.page_count) : '',
      chapter_count: b.chapter_count != null ? String(b.chapter_count) : '',
      picked_by: b.picked_by ?? '',
      summary: b.summary ?? '',
      hasMeeting: Boolean(b.meeting_at || b.meeting_link || b.meeting_location),
      meeting_at: toDateTimeLocal(b.meeting_at),
      meeting_link: b.meeting_link ?? '',
      meeting_location: b.meeting_location ?? '',
      files: { cover: null, slides: null },
      remove: { cover: false, slides: false },
    })
    setNotice(null)
    setFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function closeForm() {
    setFormOpen(false)
    setEditing(null)
    setFromPick(null)
    setForm(emptyForm())
  }

  async function upload(field: FileField, file: File) {
    const path = `${field}/${crypto.randomUUID()}-${safeFilename(file.name)}`
    const { error } = await supabase.storage.from(BOOKCLUB_BUCKET).upload(path, file, {
      contentType: file.type || undefined,
      upsert: false,
    })
    if (error) throw new Error(`Upload failed (${file.name}): ${error.message}`)
    return path
  }

  async function saveBook(e: React.FormEvent) {
    e.preventDefault()
    setErrorMsg(null)
    setNotice(null)

    if (!form.month) return setErrorMsg('Pick the month.')
    if (!form.title.trim() || !form.author.trim()) return setErrorMsg('Title and author are required.')
    const year = form.published_year.trim() ? Number(form.published_year.trim()) : null
    if (year != null && (!Number.isInteger(year) || year < 0 || year > 3000)) {
      return setErrorMsg('Year should be a number like 2008.')
    }
    const toCount = (v: string) => (v.trim() ? Number(v.trim()) : null)
    const pages = toCount(form.page_count)
    const chapters = toCount(form.chapter_count)
    for (const [label, v] of [['Pages', pages], ['Chapters', chapters]] as const) {
      if (v != null && (!Number.isInteger(v) || v <= 0 || v > 100000)) {
        return setErrorMsg(`${label} should be a whole number like 320.`)
      }
    }

    const link = form.hasMeeting ? form.meeting_link.trim() : ''
    if (link && !/^https?:\/\//i.test(link)) return setErrorMsg('Meeting link should start with https://')

    setSaving(true)
    try {
      const paths: Partial<Record<'cover_path' | 'slides_path', string | null>> = {}
      const toDelete: string[] = []

      for (const field of ['cover', 'slides'] as FileField[]) {
        const col = PATH_COLUMN[field]
        const oldPath = editing?.[col] ?? null
        const file = form.files[field]
        if (file) {
          paths[col] = await upload(field, file)
          if (oldPath) toDelete.push(oldPath)
        } else if (form.remove[field] && oldPath) {
          paths[col] = null
          toDelete.push(oldPath)
        }
      }

      const row = {
        month: fromMonthInput(form.month),
        title: form.title.trim(),
        author: form.author.trim(),
        published_year: year,
        // only sent when used, so saving still works before the page/chapter columns exist
        ...(pages != null || editing?.page_count != null ? { page_count: pages } : {}),
        ...(chapters != null || editing?.chapter_count != null ? { chapter_count: chapters } : {}),
        picked_by: form.picked_by.trim() || null,
        summary: form.summary.trim() || null,
        // past books have no meeting; only the current book shows the meeting box
        meeting_at: form.hasMeeting && form.meeting_at ? new Date(form.meeting_at).toISOString() : null,
        meeting_link: link || null,
        meeting_location: form.hasMeeting ? form.meeting_location.trim() || null : null,
        ...paths,
      }

      if (editing) {
        const { error } = await supabase.from('bookclub_books').update(row).eq('id', editing.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('bookclub_books').insert(row)
        if (error) throw error
        if (fromPick) await supabase.from('bookclub_picks').delete().eq('id', fromPick.id)
      }

      if (toDelete.length) await supabase.storage.from(BOOKCLUB_BUCKET).remove(toDelete)

      setNotice(editing ? 'Saved.' : `Added ${row.title} for ${monthLabel(row.month)}.`)
      closeForm()
      await loadAll()
    } catch (err) {
      setErrorMsg((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  async function deleteBook(b: Book) {
    if (!confirm(`Delete "${b.title}" (${monthLabel(b.month)})? Its comments and files will be removed too.`)) return
    setErrorMsg(null)
    const { error } = await supabase.from('bookclub_books').delete().eq('id', b.id)
    if (error) return setErrorMsg(error.message)
    const files = [b.cover_path, b.slides_path, b.notes_path].filter((p): p is string => Boolean(p))
    if (files.length) await supabase.storage.from(BOOKCLUB_BUCKET).remove(files)
    if (editing?.id === b.id) closeForm()
    await loadAll()
  }

  async function addPick(e: React.FormEvent) {
    e.preventDefault()
    setErrorMsg(null)
    if (!pickForm.person.trim() || !pickForm.title.trim()) return setErrorMsg('Pick needs a name and a title.')
    const { error } = await supabase.from('bookclub_picks').insert({
      person: pickForm.person.trim(),
      title: pickForm.title.trim(),
      author: pickForm.author.trim() || null,
    })
    if (error) return setErrorMsg(error.message)
    setPickForm({ person: '', title: '', author: '' })
    await loadAll()
  }

  async function deletePick(p: WheelPick) {
    if (!confirm(`Remove ${p.person}'s pick "${p.title}" from the wheel?`)) return
    const { error } = await supabase.from('bookclub_picks').delete().eq('id', p.id)
    if (error) return setErrorMsg(error.message)
    await loadAll()
  }

  async function addMember(e: React.FormEvent) {
    e.preventDefault()
    setErrorMsg(null)
    const n = memberName.trim()
    if (!n) return setErrorMsg('Type a name to add.')
    if (n.length > 40) return setErrorMsg('Name is too long (40 characters max).')
    const { error } = await supabase.from('bookclub_members').insert({ name: n, source: 'admin' })
    if (error) {
      return setErrorMsg(error.code === '23505' ? `${n} is already a member.` : error.message)
    }
    setMemberName('')
    await loadAll()
  }

  async function deleteMember(m: Member) {
    if (!confirm(`Remove ${m.name} from the members list?`)) return
    const { error } = await supabase.from('bookclub_members').delete().eq('id', m.id)
    if (error) return setErrorMsg(error.message)
    await loadAll()
  }

  async function deleteRsvp(r: Rsvp) {
    if (!confirm(`Take ${r.name} off the "coming" list?`)) return
    const { error } = await supabase.from('bookclub_rsvps').delete().eq('id', r.id)
    if (error) return setErrorMsg(error.message)
    await loadAll()
  }

  async function deleteComment(c: BookComment) {
    if (!confirm(`Delete this comment from ${c.name}?`)) return
    const { error } = await supabase.from('bookclub_comments').delete().eq('id', c.id)
    if (error) return setErrorMsg(error.message)
    await loadAll()
  }

  const bookTitle = (id: string) => books.find((b) => b.id === id)?.title ?? 'Unknown book'

  return (
    <div className="space-y-10">
      {errorMsg ? <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">{errorMsg}</p> : null}
      {notice ? <p className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p> : null}

      {/* ---------------- Book form ---------------- */}
      {formOpen ? (
        <form onSubmit={saveBook} className="space-y-5 rounded-xl border bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              {editing
                ? `Edit: ${editing.title}`
                : fromPick
                  ? `New month from ${fromPick.person}'s pick`
                  : form.hasMeeting
                    ? "Add this month's book"
                    : 'Add a past book'}
            </h2>
            <button type="button" onClick={closeForm} className="text-sm text-neutral-600 hover:underline">
              Cancel
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span className="font-medium">Month *</span>
              <input type="month" required value={form.month} onChange={(e) => set('month', e.target.value)} className={input} />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Picked by</span>
              <input value={form.picked_by} onChange={(e) => set('picked_by', e.target.value)} className={input} placeholder="e.g. Joe" />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Title *</span>
              <input required value={form.title} onChange={(e) => set('title', e.target.value)} className={input} />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Author *</span>
              <input required value={form.author} onChange={(e) => set('author', e.target.value)} className={input} />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Year published</span>
              <input
                inputMode="numeric"
                value={form.published_year}
                onChange={(e) => set('published_year', e.target.value)}
                className={input}
                placeholder="e.g. 2008"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 text-sm">
                <span className="font-medium">Pages</span>
                <input
                  inputMode="numeric"
                  value={form.page_count}
                  onChange={(e) => set('page_count', e.target.value)}
                  className={input}
                  placeholder="e.g. 400"
                />
              </label>
              <label className="space-y-1 text-sm">
                <span className="font-medium">Chapters</span>
                <input
                  inputMode="numeric"
                  value={form.chapter_count}
                  onChange={(e) => set('chapter_count', e.target.value)}
                  className={input}
                  placeholder="e.g. 35"
                />
              </label>
              <p className="col-span-2 -mt-1 text-xs text-neutral-500">
                For the current book: readers get a &ldquo;Reading plan&rdquo; that spreads these out until the meeting.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {FILE_INPUTS.map((fi) => (
              <FileInput
                key={fi.field}
                label={fi.label}
                accept={fi.accept}
                hint={fi.hint}
                types={fi.types}
                file={form.files[fi.field]}
                currentPath={editing?.[PATH_COLUMN[fi.field]] ?? null}
                removing={form.remove[fi.field]}
                onFile={(f) => setFile(fi.field, f)}
                onToggleRemove={() => toggleRemove(fi.field)}
              />
            ))}
          </div>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Call recap</span>
            <span className="block text-xs text-neutral-500">
              A summary of what we talked about. Paste it in; line breaks are kept. Add it after the meeting.
            </span>
            <textarea rows={8} value={form.summary} onChange={(e) => set('summary', e.target.value)} className={input} />
          </label>

          <div className="rounded-lg border p-4">
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={form.hasMeeting}
                onChange={(e) => set('hasMeeting', e.target.checked)}
                className="mt-0.5 h-4 w-4"
              />
              <span>
                <span className="font-semibold">Upcoming meeting</span>
                <span className="block text-xs text-neutral-500">
                  Only for the current book. Shows the &ldquo;Next meeting&rdquo; box at the top of the page. Leave
                  unchecked for past books.
                </span>
              </span>
            </label>

            {form.hasMeeting ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <label className="space-y-1 text-sm">
                <span className="font-medium">Date &amp; time</span>
                <input
                  type="datetime-local"
                  value={form.meeting_at}
                  onChange={(e) => set('meeting_at', e.target.value)}
                  className={input}
                />
              </label>
              <label className="space-y-1 text-sm">
                <span className="font-medium">Link</span>
                <input
                  value={form.meeting_link}
                  onChange={(e) => set('meeting_link', e.target.value)}
                  className={input}
                  placeholder="https://… (add later if not ready)"
                />
              </label>
              <label className="space-y-1 text-sm">
                <span className="font-medium">Where / note</span>
                <input
                  value={form.meeting_location}
                  onChange={(e) => set('meeting_location', e.target.value)}
                  className={input}
                  placeholder="e.g. Zoom, or Joe's place"
                />
              </label>
              </div>
            ) : null}
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={closeForm} className="rounded-md border px-4 py-2 text-sm hover:bg-neutral-50">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-60"
            >
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add month'}
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => openAdd(undefined, true)}
            className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
          >
            + Add this month&apos;s book
          </button>
          <button
            type="button"
            onClick={() => openAdd(undefined, false)}
            className="rounded-md border px-4 py-2 text-sm font-semibold hover:bg-neutral-50"
          >
            + Add a past book
          </button>
          <Link href="/bookclub" target="_blank" className="text-sm text-neutral-700 hover:underline">
            View public page ↗
          </Link>
        </div>
      )}

      {/* ---------------- Months ---------------- */}
      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">Months</h2>
        {loading ? (
          <p className="text-sm text-neutral-600">Loading…</p>
        ) : books.length === 0 ? (
          <p className="text-sm text-neutral-600">No books yet.</p>
        ) : (
          <ul className="divide-y rounded-xl border bg-white">
            {books.map((b) => {
              const cover = publicFileUrl(b.cover_path)
              const meeting = b.meeting_at ? meetingLabel(b.meeting_at) : null
              const count = comments.filter((c) => c.book_id === b.id).length
              const going = rsvps.filter((r) => r.book_id === b.id)
              return (
                <li key={b.id} className="flex flex-wrap items-center gap-4 p-4">
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cover} alt="" className="h-20 w-14 rounded object-cover ring-1 ring-black/10" />
                  ) : (
                    <div className="flex h-20 w-14 items-center justify-center rounded bg-neutral-100 text-[10px] text-neutral-500">
                      no cover
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium uppercase tracking-wide text-neutral-500">{monthLabel(b.month)}</div>
                    <div className="font-semibold">{b.title}</div>
                    <div className="text-sm text-neutral-700">
                      {b.author}
                      {b.published_year ? ` · ${b.published_year}` : ''}
                      {b.picked_by ? ` · ${b.picked_by}'s pick` : ''}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-2 text-xs">
                      <span className={b.slides_path ? 'text-emerald-700' : 'text-neutral-400'}>
                        {b.slides_path ? '✓ slides' : '– slides'}
                      </span>
                      <span className={b.summary ? 'text-emerald-700' : 'text-neutral-400'}>
                        {b.summary ? '✓ recap' : '– recap'}
                      </span>
                      {meeting ? (
                        <>
                          <span className="text-emerald-700">
                            ✓ meeting {meeting.date}, {meeting.time}
                          </span>
                          <span className={b.meeting_link ? 'text-emerald-700' : 'text-amber-700'}>
                            {b.meeting_link ? '✓ link' : '– link not added yet'}
                          </span>
                        </>
                      ) : null}
                      <span className="text-neutral-500">{count} comments</span>
                    </div>
                    {going.length > 0 ? (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="text-neutral-500">Coming ({going.length}):</span>
                        {going.map((r) => (
                          <span key={r.id} className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5">
                            {r.name}
                            <button
                              type="button"
                              onClick={() => deleteRsvp(r)}
                              className="text-neutral-400 hover:text-red-700"
                              aria-label={`Remove ${r.name}`}
                            >
                              ✕
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => openEdit(b)} className="rounded-md border px-3 py-1.5 text-sm hover:bg-neutral-50">
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBook(b)}
                      className="rounded-md border px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* ---------------- Wheel ---------------- */}
      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">On the wheel</h2>
        <p className="text-sm text-neutral-600">
          Spin on the public page while you&apos;re signed in and click <strong>Make it next month&apos;s book</strong>, or
          click <strong>Picked!</strong> here. Either way it opens a new month with the title, author and name filled in,
          and the book comes off the wheel once you save. New members can add their own book from the public page.
        </p>

        <ul className="divide-y rounded-xl border bg-white">
          {picks.length === 0 ? <li className="p-4 text-sm text-neutral-600">The wheel is empty.</li> : null}
          {picks.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                  {p.person}
                  {p.new_member ? (
                    <span className="ml-2 rounded-full bg-pink-100 px-2 py-0.5 normal-case tracking-normal text-pink-700">
                      added by new member
                    </span>
                  ) : null}
                </div>
                <div className="font-semibold">{p.title}</div>
                {p.author ? <div className="text-sm text-neutral-700">{p.author}</div> : null}
              </div>
              <button
                type="button"
                onClick={() => openAdd(p)}
                className="rounded-md bg-emerald-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Picked!
              </button>
              <button
                type="button"
                onClick={() => deletePick(p)}
                className="rounded-md border px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>

        <form onSubmit={addPick} className="grid gap-2 rounded-xl border bg-white p-4 sm:grid-cols-[1fr_2fr_1.5fr_auto]">
          <input
            value={pickForm.person}
            onChange={(e) => setPickForm((f) => ({ ...f, person: e.target.value }))}
            placeholder="Who"
            className={input}
          />
          <input
            value={pickForm.title}
            onChange={(e) => setPickForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="Book title"
            className={input}
          />
          <input
            value={pickForm.author}
            onChange={(e) => setPickForm((f) => ({ ...f, author: e.target.value }))}
            placeholder="Author"
            className={input}
          />
          <button type="submit" className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800">
            Add to wheel
          </button>
        </form>
      </section>

      {/* ---------------- Members ---------------- */}
      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">Members ({members.length})</h2>
        <p className="text-sm text-neutral-600">
          Shown when people hover over &ldquo;members&rdquo; on the public page. Anyone who adds a book to the wheel is
          added automatically.
        </p>

        <form onSubmit={addMember} className="flex flex-wrap gap-2 rounded-xl border bg-white p-4">
          <input
            value={memberName}
            onChange={(e) => setMemberName(e.target.value)}
            placeholder="Name"
            maxLength={40}
            className={`${input} min-w-0 flex-1`}
          />
          <button type="submit" className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800">
            Add member
          </button>
        </form>

        {members.length === 0 ? (
          <p className="text-sm text-neutral-600">No members yet.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {members.map((m) => (
              <li key={m.id} className="inline-flex items-center gap-2 rounded-full border bg-white py-1 pl-3 pr-1.5 text-sm">
                {m.name}
                {m.source === 'new member' ? (
                  <span className="rounded-full bg-pink-100 px-2 py-0.5 text-[11px] text-pink-700">joined via form</span>
                ) : null}
                <button
                  type="button"
                  onClick={() => deleteMember(m)}
                  className="flex h-6 w-6 items-center justify-center rounded-full text-neutral-400 hover:bg-red-50 hover:text-red-700"
                  aria-label={`Remove ${m.name}`}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ---------------- Comments ---------------- */}
      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">Recent comments</h2>
        {comments.length === 0 ? (
          <p className="text-sm text-neutral-600">No comments yet.</p>
        ) : (
          <ul className="divide-y rounded-xl border bg-white">
            {comments.map((c) => (
              <li key={c.id} className="flex items-start gap-3 p-4">
                <div className="min-w-0 flex-1 text-sm">
                  <div>
                    <span className="font-semibold">{c.name}</span>{' '}
                    <span className="text-neutral-500">
                      on {bookTitle(c.book_id)} · {commentDate(c.created_at)}
                      {c.rating ? ` · ${'★'.repeat(c.rating)}` : ''}
                    </span>
                  </div>
                  {c.body ? <p className="mt-1 whitespace-pre-line text-neutral-800">{c.body}</p> : null}
                  {c.gif_url ? <p className="mt-1 text-xs text-neutral-500">[GIF]</p> : null}
                </div>
                <button
                  type="button"
                  onClick={() => deleteComment(c)}
                  className="rounded-md border px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
