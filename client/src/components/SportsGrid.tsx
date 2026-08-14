import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { sports } from '../data/content'
import SectionHeading from './SectionHeading'
import { Link } from 'react-router-dom'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
}

const item = {
  hidden: { opacity: 0, y: 26, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: 'easeOut' as const },
  },
}

// Convert motion.a to use motion(Link) for proper routing without reloading
const MotionLink = motion.create(Link);

export default function SportsGrid() {
  return (
    <section id="sports" className="scroll-mt-20 bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            align="left"
            eyebrow="Popular Sports"
            title="Pick your game"
            description="From fast-paced badminton to floodlit turf football — every sport, one booking."
          />
          <MotionLink
            to="/venues"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-court-600 transition-colors hover:text-court-700"
          >
            View all venues
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </MotionLink>
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="mt-12 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4"
        >
          {sports.map((sport) => {
            const Icon = sport.icon
            return (
              <MotionLink
                key={sport.name}
                to={`/venues?sport=${encodeURIComponent(sport.name)}`}
                variants={item}
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="group relative overflow-hidden rounded-2xl bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover"
              >
                <div
                  className={`mb-5 grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br ${sport.gradient} text-white shadow-float`}
                >
                  <Icon className="h-6 w-6" strokeWidth={2} />
                </div>
                <h3 className="font-display text-base font-bold text-ink sm:text-lg">
                  {sport.name}
                </h3>
                <p className="mt-1 text-sm text-ink-soft">{sport.venues} venues near you</p>
                <span className="pointer-events-none absolute -bottom-10 -right-8 h-24 w-24 rounded-full bg-surface opacity-0 transition-all duration-300 group-hover:scale-150 group-hover:opacity-100" />
                </MotionLink>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}