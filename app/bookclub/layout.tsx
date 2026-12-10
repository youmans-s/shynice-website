import type { Metadata } from 'next'
import { Cinzel, EB_Garamond } from 'next/font/google'
import './bookclub.css'
import NightSky from './night-sky'

// Old-world inscription capitals for headings, classic book type for reading.
const display = Cinzel({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-bookclub-display',
})
const body = EB_Garamond({ subsets: ['latin'], variable: '--font-bookclub-body' })

export const metadata: Metadata = {
  title: 'EBT Big Book Club',
  description: 'Our monthly book club: what we read, the slides, call recaps, ratings and comments.',
}

export default function BookclubLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`bookclub ${display.variable} ${body.variable}`}>
      <NightSky />
      {children}
    </div>
  )
}
