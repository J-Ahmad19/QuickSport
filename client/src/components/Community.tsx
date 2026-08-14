import { motion } from 'framer-motion'
import {
  ArrowRight,
  CircleCheck,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react'
import { matches } from '../data/content'

const features = [
  {
    title: 'Create a match',
    body: 'Set a time, skill level and venue. QuickCourt shares it with players nearby.',
  },
  {
    title: 'Join a match',
    body: 'Browse open slots in your area and jump into a game in seconds.',
  },
  {
    title: 'Play with locals',
    body: 'Meet teammates, build a squad, and never play alone again.',
  },
]

export default function Community() {
  return (
    <section
      id="community"
      className="scroll-mt-20 overflow-hidden bg-surface py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          {/* copy */}
          <div>
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full bg-energy-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-energy-600"
            >
              <Sparkles className="h-3.5 w-3.5" />
              QuickCourt Community
            </motion.span>

            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="mt-4 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl"
            >
              Never play alone again.
              <span className="block bg-gradient-to-r from-energy-500 to-energy-600 bg-clip-text text-transparent">
                Create or join matches near you.
              </span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.6, delay: 0.16 }}
              className="mt-4 text-balance text-ink-soft"
            >
              Short on players? So are a thousand other players nearby. Post a match,
              rally a crew, and get on court — all inside QuickCourt.
            </motion.p>

            <motion.ul
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-60px' }}
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}
              className="mt-8 space-y-5"
            >
              {features.map((f) => (
                <motion.li
                  key={f.title}
                  variants={{
                    hidden: { opacity: 0, x: -20 },
                    show: { opacity: 1, x: 0, transition: { duration: 0.5 } },
                  }}
                  className="flex gap-4"
                >
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-energy-500 shadow-card">
                    <CircleCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold text-ink">{f.title}</h3>
                    <p className="mt-1 text-sm text-ink-soft">{f.body}</p>
                  </div>
                </motion.li>
              ))}
            </motion.ul>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <Plus className="h-4 w-4" />
                Create a match
              </button>
              <a
                href="#"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-court-600 transition-colors hover:text-court-700"
              >
                Explore open matches
                <ArrowRight className="h-4 w-4" />
              </a>
            </motion.div>
          </div>

          {/* mock panel */}
          <div className="relative">
            <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-court-500/10 via-transparent to-energy-500/10 blur-2xl" />
            <motion.div
              initial={{ opacity: 0, y: 40, rotateX: 6 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="relative rounded-3xl border border-ink/8 bg-white p-6 shadow-float"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-ink">Matches near you</h3>
                  <p className="text-sm text-ink-soft">Within 5 km of your area</p>
                </div>
                <span className="flex -space-x-2">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-court-100 text-xs font-bold text-court-700 ring-2 ring-white">AR</span>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-energy-100 text-xs font-bold text-energy-600 ring-2 ring-white">SK</span>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-mint-100 text-xs font-bold text-mint-500 ring-2 ring-white">+3</span>
                </span>
              </div>

              <div className="mt-6 space-y-3">
                {matches.map((m, i) => {
                  const Icon = m.icon
                  return (
                    <motion.div
                      key={m.title}
                      initial={{ opacity: 0, x: 24 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: 0.25 + i * 0.12 }}
                      whileHover={{ x: 4 }}
                      className="flex items-center gap-3 rounded-2xl border border-ink/8 bg-white p-3 transition-shadow hover:shadow-card"
                    >
                      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${m.accent} text-white`}>
                        <Icon className="h-5 w-5" strokeWidth={2} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">{m.title}</p>
                        <p className="text-xs text-ink-soft">
                          {m.time} · {m.level} · {m.spots} spot{m.spots > 1 ? 's' : ''} left
                        </p>
                      </div>
                      <button
                        type="button"
                        className="shrink-0 rounded-full bg-court-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-court-700"
                      >
                        Join
                      </button>
                    </motion.div>
                  )
                })}
              </div>

              <div className="mt-5 flex items-center gap-2 rounded-xl bg-court-50 px-4 py-3 text-xs font-medium text-court-700">
                <Users className="h-4 w-4 shrink-0" />
                1,240+ players are looking for games this week
              </div>
            </motion.div>

            {/* floating toast */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.5, delay: 0.6 }}
              animate={{ y: [0, -8, 0] }}
              className="absolute -bottom-6 -left-4 flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-float sm:-left-8"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-mint-100 text-mint-500">
                <CircleCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-bold text-ink">You're in!</p>
                <p className="text-xs text-ink-soft">4v4 Turf · 6:00 PM</p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}