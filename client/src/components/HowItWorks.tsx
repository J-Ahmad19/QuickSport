import { motion } from 'framer-motion'
import { CalendarCheck, Search, UsersRound } from 'lucide-react'
import SectionHeading from './SectionHeading'

const steps = [
  {
    icon: Search,
    step: '01',
    title: 'Search & discover',
    body: 'Filter by sport, location and time. Compare verified venues with live prices and photos.',
    accent: 'bg-court-50 text-court-600',
  },
  {
    icon: CalendarCheck,
    step: '02',
    title: 'Book your slot',
    body: 'Reserve in seconds with instant confirmation. No calls, no forms, no waiting lists.',
    accent: 'bg-energy-50 text-energy-600',
  },
  {
    icon: UsersRound,
    step: '03',
    title: 'Show up & play',
    body: 'Swipe in at the venue, rally your crew, or join a match with players nearby.',
    accent: 'bg-mint-100 text-mint-500',
  },
]

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15 } },
}

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' as const } },
}

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 bg-canvas py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How it works"
          title="From search to play in three steps"
          description="A booking experience so smooth you'll spend more time playing than planning."
        />

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="relative mt-14 grid gap-6 md:grid-cols-3"
        >
          <div className="pointer-events-none absolute left-[16%] right-[16%] top-12 hidden border-t-2 border-dashed border-court-200 md:block" />

          {steps.map((s) => {
            const Icon = s.icon
            return (
              <motion.div
                key={s.step}
                variants={item}
                className="relative rounded-2xl bg-white p-7 text-center shadow-card transition-shadow hover:shadow-card-hover"
              >
                <span className="relative mx-auto grid h-14 w-14 place-items-center rounded-2xl">
                  <span className={`absolute inset-0 rounded-2xl ${s.accent}`} />
                  <Icon className="relative h-6 w-6" strokeWidth={2} />
                </span>
                <span className="mt-5 block font-display text-sm font-bold tracking-widest text-court-400">
                  STEP {s.step}
                </span>
                <h3 className="mt-1.5 font-display text-xl font-bold text-ink">{s.title}</h3>
                <p className="mt-2 text-balance text-sm text-ink-soft">{s.body}</p>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}