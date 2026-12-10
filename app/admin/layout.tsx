import AdminNav from '@/components/AdminNav'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // A solid light panel so the dark gray admin text is readable over the
  // site's dark animated background.
  return (
    <div className="mx-auto max-w-6xl px-2 py-3 sm:px-6 sm:py-8">
      <section className="space-y-8 rounded-2xl bg-white p-4 text-neutral-900 shadow-xl ring-1 ring-black/5 sm:p-8">
        <AdminNav />
        {children}
      </section>
    </div>
  )
}
