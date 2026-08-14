import { motion } from 'framer-motion'
import { ArrowRight, Zap } from 'lucide-react'

export default function CTA() {
  return (
    <section id="cta" className="scroll-mt-20 bg-canvas py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-court-600 via-court-700 to-court-900 px-6 py-16 text-center shadow-float sm:px-12 sm:py-20"
        >
          <div className="absolute inset-0 bg-grid opacity-10" />
          <div className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-energy-500/30 blur-3xl" />

          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
              <Zap className="h-3.5 w-3.5 fill-white" />
              Join 12,000+ players
            </span>
            <h2 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Your next game is one tap away.
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-balance text-court-100">
              Create a free account and book your first court today. It takes under a
              minute — and it's free to join.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#"
                className="group inline-flex items-center gap-2 rounded-full bg-energy-500 px-7 py-3.5 text-sm font-semibold text-white shadow-card transition-all hover:-translate-y-0.5 hover:bg-energy-600 hover:shadow-card-hover"
              >
                Sign Up Free
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              <a
                href="#venues"
                className="rounded-full border border-white/25 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Browse venues
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}