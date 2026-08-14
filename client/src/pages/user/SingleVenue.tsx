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
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  })
  const [availableCourts, setAvailableCourts] = useState<any[]>([])

  useEffect(() => {
    fetchVenueDetails()
  }, [id])

  useEffect(() => {
    if (venue) {
      fetchSlots()
    }
  }, [selectedDate, venue])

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

  const fetchSlots = async () => {
    try {
      const res = await fetch(`/api/venues/${id}/slots?date=${selectedDate}`)
      if (res.ok) {
        const data = await res.json()
        setAvailableCourts(data)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleBook = (courtId: string, timeSlot: string, price: number) => {
    // Navigate to checkout with state
    navigate(`/book/${courtId}`, {
      state: {
        venueName: venue.name,
        date: selectedDate,
        time: timeSlot,
        price
      }
    })
  }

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

          {/* Right Column: Booking */}
          <div className="bg-white rounded-2xl shadow-card border border-zinc-100 p-6 sticky top-24 h-fit">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><Calendar className="w-5 h-5 text-court-600"/> Book a Court</h2>
            
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Select Date</label>
              <input 
                type="date" 
                value={selectedDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={e => setSelectedDate(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 p-3 focus:border-court-500 focus:ring-1 focus:ring-court-500 outline-none"
              />
            </div>

            <div className="space-y-6">
              {availableCourts.map(court => (
                <div key={court.id} className="border-t border-zinc-100 pt-4">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h4 className="font-bold">{court.name}</h4>
                      <p className="text-xs text-ink-soft">{court.sport_type} • ${court.price_per_hour}/hr</p>
                    </div>
                  </div>
                  
                  {/* Mock Time Slots (In a real app, generate based on operating hours and filter bookings) */}
                  <div className="grid grid-cols-3 gap-2">
                    {['09:00', '10:00', '11:00', '18:00', '19:00', '20:00'].map(time => {
                      const isBooked = court.bookings?.some((b: any) => b.start_time.startsWith(time))
                      return (
                        <button 
                          key={time}
                          disabled={isBooked}
                          onClick={() => handleBook(court.id, time, court.price_per_hour)}
                          className={`py-2 rounded-lg text-sm font-medium transition-colors ${
                            isBooked 
                              ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed' 
                              : 'bg-court-50 text-court-700 hover:bg-court-600 hover:text-white'
                          }`}
                        >
                          {time}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
              {availableCourts.length === 0 && (
                <p className="text-sm text-ink-soft text-center py-4">No courts available.</p>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
