import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { venues as mockVenues } from '../data/content'
import SectionHeading from './SectionHeading'
import VenueCard from './VenueCard'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09 } },
}

export default function Venues() {
  const [dbVenues, setDbVenues] = useState<any[]>([])

  useEffect(() => {
    fetch('/api/venues')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setDbVenues(data)
        }
      })
      .catch(console.error)
  }, [])

  // Use database venues if available, fallback to mock data
  const displayVenues = dbVenues.length > 0 ? dbVenues.map(v => ({
    id: v.id,
    name: v.name,
    area: v.short_location,
    city: 'City',
    price: 25, // Mock default since price is on courts not venues
    unit: 'hr',
    rating: '4.8',
    reviews: 124,
    sport: v.sports_supported?.[0] || 'Sports',
    amenities: v.amenities?.slice(0,2) || ['Parking'],
    gradient: 'from-blue-500 to-indigo-600', // Mock styling
    icon: () => <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
  })) : mockVenues

  return (
    <section id="venues" className="scroll-mt-20 bg-canvas py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Popular Venues"
          title="Booked by locals, loved by players"
          description="Handpicked, verified venues with live availability. Reserve your slot in a few taps — no calls, no waiting."
        />

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {displayVenues.map((venue) => (
            <VenueCard key={venue.name} venue={venue as any} />
          ))}
        </motion.div>
      </div>
    </section>
  )
}