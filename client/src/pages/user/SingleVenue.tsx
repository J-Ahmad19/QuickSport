import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import { MapPin, Star, Calendar } from 'lucide-react'

export default function SingleVenue() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [venue, setVenue] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchVenueDetails()
  }, [id])

  useEffect(() => {
    if (venue) {
      // Nothing needed here anymore since we moved slots to CourtBooking
    }
  }, [venue])

  const fetchVenueDetails = async () => {
    try {
      const res = await fetch(`/api/venues/${id}`)
      if (res.ok) {
        const data = await res.json()
        setVenue(data)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // fetchSlots and handleBook removed as they are now handled in CourtBooking.tsx

  if (loading) return <div className="min-h-screen bg-canvas pt-32 text-center">Loading venue...</div>
  if (!venue) return <div className="min-h-screen bg-canvas pt-32 text-center">Venue not found</div>

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        {/* Header & Photos */}
        <div className="mb-12">
          <h1 className="text-4xl font-display font-bold mb-4">{venue.name}</h1>
          <div className="flex items-center gap-4 text-ink-soft mb-6">
            <span className="flex items-center gap-1"><MapPin className="w-5 h-5"/> {venue.full_address}</span>
            <span className="flex items-center gap-1 text-energy-500 font-bold"><Star className="w-5 h-5 fill-energy-500"/> 4.8</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[400px]">
            {venue.photos?.slice(0, 3).map((photo: any, idx: number) => (
              <div key={photo.id} className={`rounded-2xl overflow-hidden ${idx === 0 ? 'md:col-span-2' : ''}`}>
                <img src={photo.photo_url} alt="Venue" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column: Details */}
          <div className="lg:col-span-2 space-y-8">
            <section>
              <h2 className="text-2xl font-bold mb-4">About the Venue</h2>
              <p className="text-ink-soft leading-relaxed">{venue.description}</p>
            </section>
            
            <section>
              <h2 className="text-2xl font-bold mb-4">Amenities</h2>
              <div className="flex flex-wrap gap-3">
                {venue.amenities?.map((am: string) => (
                  <span key={am} className="px-4 py-2 bg-white border border-zinc-200 rounded-full text-sm font-medium">
                    {am}
                  </span>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Booking Summary */}
          <div className="bg-white rounded-2xl shadow-card border border-zinc-100 p-6 sticky top-24 h-fit">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Book a Court</h2>
            </div>
            
            <div className="space-y-4 mb-6">
              <div className="flex items-center gap-3 text-ink-soft">
                <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-ink">Operating Hours</p>
                  <p className="text-sm">7:00 AM - 11:00 PM</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-ink-soft">
                <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-ink">Address</p>
                  <p className="text-sm">{venue.short_location}</p>
                </div>
              </div>
            </div>

            <button 
              onClick={() => navigate(`/book/venue/${venue.id}`)}
              className="w-full bg-energy-500 text-white font-bold py-3 rounded-xl hover:bg-energy-600 transition-colors"
            >
              Book This Venue
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
