import { Zap } from 'lucide-react'
import { navLinks } from '../data/content'

const groups = [
  {
    heading: 'Explore',
    links: ['All venues', 'Badminton', 'Turf football', 'Tennis', 'Table tennis', 'Pickleball'],
  },
  {
    heading: 'Community',
    links: ['Open matches', 'Create a match', 'Players near me', 'Leaderboards', 'Tournaments'],
  },
  {
    heading: 'Company',
    links: ['About us', 'Careers', 'Press', 'Contact', 'Partner with us'],
  },
  {
    heading: 'Support',
    links: ['Help center', 'Booking policy', 'Cancellations', 'Privacy', 'Terms'],
  },
]

export default function Footer() {
  return (
    <footer className="border-t border-ink/5 bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <a href="#top" className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-court-600 text-white">
                <Zap className="h-5 w-5 fill-white" strokeWidth={2.5} />
              </span>
              <span className="font-display text-xl font-bold tracking-tight">
                Quick<span className="text-court-600">Court</span>
              </span>
            </a>
            <p className="mt-4 max-w-xs text-sm text-ink-soft">
              Book sports courts, turf grounds and tables near you. Find a venue, grab a
              slot, and play with people who love the game as much as you do.
            </p>
            <div className="mt-6 flex items-center gap-2 text-xs font-medium text-ink-soft">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-mint-100 text-mint-500">
                <Zap className="h-3.5 w-3.5" />
              </span>
              Made for players, by players.
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {groups.map((g) => (
              <div key={g.heading}>
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-ink">
                  {g.heading}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {g.links.map((link) => (
                    <li key={link}>
                      <a
                        href="#"
                        className="text-sm text-ink-soft transition-colors hover:text-court-600"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-ink/5 pt-8 sm:flex-row">
          <p className="text-xs text-ink-soft">© 2026 QuickCourt. All rights reserved.</p>
          <nav className="flex flex-wrap items-center justify-center gap-5">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-xs font-medium text-ink-soft transition-colors hover:text-court-600"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  )
}