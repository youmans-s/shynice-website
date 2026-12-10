import type { Metadata } from 'next'
import { Fraunces, Inter } from 'next/font/google'
import './bookclub.css'

const display = Fraunces({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-bookclub-display',
})
const body = Inter({ subsets: ['latin'], variable: '--font-bookclub-body' })

export const metadata: Metadata = {
  title: 'Book Club | shynice.com',
  description: 'Our monthly book club: what we read, the slides, summary notes, ratings and comments.',
}

export default function BookclubLayout({ children }: { children: React.ReactNode }) {
  return <div className={`bookclub ${display.variable} ${body.variable}`}>{children}</div>
}
