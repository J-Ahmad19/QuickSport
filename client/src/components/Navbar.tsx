import { AnimatePresence, motion } from 'framer-motion'
import { Menu, Zap, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { navLinks } from '../data/content'
import { useAuth } from '../context/AuthContext'
import { LogOut, User } from 'lucide-react'

function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2.5">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-court-600 text-white shadow-float">
        <Zap className="h-5 w-5 fill-white" strokeWidth={2.5} />
        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-energy-500" />
      </span>
      <span className="font-display text-xl font-bold tracking-tight">
        Quick<span className="text-court-600">Court</span>
      </span>
    </a>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const { user, logout } = useAuth()

  const ownerLinks = [
    { label: 'Dashboard', href: '/owner' },
    { label: 'Facilities', href: '/owner/facilities' },
    { label: 'Courts', href: '/owner/courts' }
  ];

  const adminLinks = [
    { label: 'Dashboard', href: '/admin' },
    { label: 'Approvals', href: '/admin/approvals' }
  ];

  const currentLinks = user?.role === 'ADMIN' ? adminLinks : 
                       user?.role === 'FACILITY_OWNER' ? ownerLinks : navLinks;

  return (
    <header className="sticky top-0 z-50 border-b border-ink/5 bg-white/80 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        <ul className="hidden items-center gap-8 md:flex">
          {currentLinks.map((link) => (
            <li key={link.href}>
              <Link
                to={link.href}
                className="text-sm font-medium text-ink-soft transition-colors hover:text-ink"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <div className="relative">
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 focus:outline-none"
              >
                <div className="w-10 h-10 rounded-full border-2 border-zinc-200 overflow-hidden bg-zinc-100 flex items-center justify-center">
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt={user.full_name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-zinc-500 font-bold text-sm">
                      {user.full_name?.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
              </button>
              
              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-zinc-100 py-2 z-50"
                  >
                    <div className="px-4 py-2 border-b border-zinc-50 mb-2">
                      <p className="text-sm font-semibold text-ink truncate">{user.full_name}</p>
                      <p className="text-xs text-ink-soft truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-ink-soft hover:bg-zinc-50 hover:text-ink transition-colors"
                    >
                      <User className="w-4 h-4" />
                      Profile
                    </Link>
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-ink transition-colors hover:text-court-600"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="group inline-flex items-center gap-1.5 rounded-full bg-energy-500 px-5 py-2.5 text-sm font-semibold text-white shadow-card transition-all hover:-translate-y-0.5 hover:bg-energy-600 hover:shadow-card-hover"
              >
                Sign Up Free
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
          className="grid h-10 w-10 place-items-center rounded-xl border border-ink/10 text-ink md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden border-t border-ink/5 bg-white md:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {currentLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-ink-soft hover:bg-surface hover:text-ink"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/register"
                onClick={() => setOpen(false)}
                className="mt-3 block rounded-full bg-energy-500 px-5 py-3 text-center text-sm font-semibold text-white"
              >
                Sign Up Free
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}