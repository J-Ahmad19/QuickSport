import { motion } from 'framer-motion'
import { MapPin, Star } from 'lucide-react'
import type { Venue } from '../data/content'
import { Link } from 'react-router-dom'

const card = {
  hidden: { opacity: 0, y: 34, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.55, ease: 'easeOut' as const },
  },
}

export default function VenueCard({ venue }: { venue: Venue }) {
  const Icon = venue.icon
  const venueId = venue.id || venue.name.toLowerCase().replace(/\s+/g, '-')

  return (
    <motion.article
      variants={card}
      whileHover={{ y: -8 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-shadow hover:shadow-card-hover"
    >
      <Link to={`/venue/${venueId}`} className="absolute inset-0 z-10">
        <span className="sr-only">View {venue.name}</span>
      </Link>
      <div className={`relative h-40 ${venue.primaryPhoto ? 'bg-zinc-100' : 'bg-gradient-to-br ' + venue.gradient} overflow-hidden`}>
        {venue.primaryPhoto ? (
          <img src={venue.primaryPhoto} alt={venue.name} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <>
            <div className="absolute inset-0 bg-grid opacity-20" />
            <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/10" />
            <div className="absolute -bottom-10 -left-6 h-24 w-24 rounded-full bg-white/10" />
            <div className="absolute inset-0 grid place-items-center">
              <Icon
                className="h-16 w-16 text-white/90 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6"
                strokeWidth={1.6}
              />
            </div>
          </>
        )}

        <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-ink shadow-sm">
          <Star className="h-3.5 w-3.5 fill-energy-500 text-energy-500" />
          {venue.rating}
          <span className="font-medium text-ink-soft">({venue.reviews})</span>
        </div>
        <span className="absolute right-3 top-3 rounded-full bg-ink/80 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
          {venue.sport}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold leading-snug text-ink">
          {venue.name}
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
          <MapPin className="h-3.5 w-3.5 text-court-600" />
          {venue.area}, {venue.city}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {venue.amenities.map((a) => (
            <span
              key={a}
              className="rounded-md bg-surface px-2 py-1 text-xs font-medium text-ink-soft"
            >
              {a}
            </span>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-ink/8 pt-4">
          <p className="text-sm text-ink-soft">
            <span className="font-display text-lg font-bold text-ink">₹{venue.price}</span>
            <span className="text-xs"> /{venue.unit}</span>
          </p>
          <button
            type="button"
            className="rounded-full bg-energy-500 px-4 py-2 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-energy-600 hover:shadow-card"
          >
            Book Now
          </button>
        </div>
      </div>
    </motion.article>
  )
}