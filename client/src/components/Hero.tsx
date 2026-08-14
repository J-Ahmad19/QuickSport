import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import {
  CalendarDays,
  ChevronDown,
  MapPin,
  Search,
} from 'lucide-react'
import { useEffect, useRef } from 'react'
import { searchChips } from '../data/content'

const entrance = {
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
}

export default function Hero() {
  const root = useRef<HTMLDivElement>(null)
  const floats = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } })
      timeline
        .fromTo('.qc-hero-fade', { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.12 })
        .fromTo('.qc-search', { opacity: 0, y: 30, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.6 }, '-=0.3')

      gsap.to('.qc-float', {
        y: 'random(-16, 16)',
        duration: 3.2,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        stagger: { each: 0.4, from: 'start' },
      })
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={root}
      className="relative overflow-hidden bg-canvas"
    >
      <div className="absolute inset-0 bg-radial-fade" />
      <div className="absolute inset-0 bg-grid [mask-image:linear-gradient(to_bottom,black,transparent_70%)] opacity-60" />

      {/* floating deco */}
      <div ref={floats} className="pointer-events-none absolute inset-0 hidden lg:block">
        <div className="qc-float absolute left-[8%] top-24 h-5 w-5 rounded-lg bg-court-400/40 rotate-12" />
        <div className="qc-float absolute right-[12%] top-32 h-6 w-6 rounded-full bg-energy-400/40" />
        <div className="qc-float absolute bottom-40 left-[15%] h-4 w-4 rounded-full bg-mint-500/40" />
        <div className="qc-float absolute bottom-24 right-[18%] h-5 w-5 rounded-lg bg-court-300/50 -rotate-6" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pt-20 lg:px-8 lg:pb-24">
        <div className="mx-auto max-w-3xl text-center">
          <motion.div {...entrance} transition={{ duration: 0.5 }} className="qc-hero-fade">
            <span className="inline-flex items-center gap-2 rounded-full border border-court-200 bg-court-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-court-700">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-court-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-court-500" />
              </span>
              Book a court in under 60 seconds
            </span>
          </motion.div>

          <motion.h1
            {...entrance}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="qc-hero-fade mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl"
          >
            Find your court.
            <br />
            <span className="bg-gradient-to-r from-court-600 via-court-500 to-energy-500 bg-clip-text text-transparent">
              Play your game.
            </span>
          </motion.h1>

          <motion.p
            {...entrance}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="qc-hero-fade mx-auto mt-5 max-w-xl text-balance text-base text-ink-soft sm:text-lg"
          >
            Discover badminton courts, turf grounds and tennis tables near you. Instantly
            reserve a slot, rally your friends, and join local matches.
          </motion.p>
        </div>

        {/* quick search */}
        <motion.div
          initial={{ opacity: 0, y: 34 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.45, ease: 'easeOut' }}
          className="qc-search relative z-10 mx-auto mt-12 max-w-3xl"
        >
          <div className="rounded-2xl border border-ink/8 bg-white p-2 shadow-float">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label className="flex flex-1 items-center gap-3 rounded-xl px-4 py-3">
                <Search className="h-5 w-5 shrink-0 text-court-600" />
                <span className="flex-1">
                  <span className="block text-xs font-medium text-ink-soft">What are you playing?</span>
                  <input
                    type="text"
                    placeholder="Badminton, turf, tennis…"
                    className="w-full bg-transparent text-sm font-medium text-ink outline-none placeholder:text-ink/40"
                  />
                </span>
              </label>

              <div className="hidden h-10 w-px bg-ink/10 sm:block" />

              <label className="flex flex-1 items-center gap-3 rounded-xl px-4 py-3">
                <MapPin className="h-5 w-5 shrink-0 text-court-600" />
                <span className="flex-1">
                  <span className="block text-xs font-medium text-ink-soft">Where?</span>
                  <span className="flex items-center justify-between text-sm font-medium text-ink">
                    Your area
                    <ChevronDown className="h-4 w-4 text-ink/40" />
                  </span>
                </span>
              </label>

              <div className="hidden h-10 w-px bg-ink/10 sm:block" />

              <label className="flex flex-1 items-center gap-3 rounded-xl px-4 py-3">
                <CalendarDays className="h-5 w-5 shrink-0 text-court-600" />
                <span className="flex-1">
                  <span className="block text-xs font-medium text-ink-soft">When?</span>
                  <span className="flex items-center justify-between text-sm font-medium text-ink">
                    Today
                    <ChevronDown className="h-4 w-4 text-ink/40" />
                  </span>
                </span>
              </label>

              <button
                type="button"
                className="group flex items-center justify-center gap-2 rounded-xl bg-court-600 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-court-700 sm:px-7"
              >
                <Search className="h-4 w-4" />
                Search
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-medium text-ink-soft">Popular:</span>
            {searchChips.map((chip) => (
              <button
                key={chip}
                type="button"
                className="group rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-xs font-medium text-ink-soft transition-all hover:-translate-y-0.5 hover:border-court-300 hover:text-court-700"
              >
                {chip}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}