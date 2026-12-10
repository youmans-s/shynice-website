import BookclubAdminClient from './bookclub-admin-client'

export default function BookclubAdminPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">Book Club</h1>
      <p className="text-neutral-700">
        Add each month&apos;s book, slides, notes and meeting details, manage the wheel, and tidy up comments.
      </p>
      <BookclubAdminClient />
    </div>
  )
}
