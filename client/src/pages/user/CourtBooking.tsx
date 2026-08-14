import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import { CheckCircle2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function CourtBooking() {
  const { venueId } = useParams()
  const navigate = useNavigate()
  const { token } = useAuth()
  
  const [venue, setVenue] = useState<any>(null)
  const [courts, setCourts] = useState<any[]>([])
  
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  // Form State
  const [sport, setSport] = useState('')
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0])
  const [startTime, setStartTime] = useState('')
  const [duration, setDuration] = useState(1) // in hours
  const [courtId, setCourtId] = useState('')

  useEffect(() => {
    fetchVenueData()
  }, [venueId])

  useEffect(() => {
    if (venueId && date) {
      fetchCourtSlots()
    }
  }, [venueId, date])

  const fetchVenueData = async () => {
    try {
      const res = await fetch(`/api/venues/${venueId}`)
      if (res.ok) {
        const data = await res.json()
        setVenue(data)
        if (data.sports_supported && data.sports_supported.length > 0) {
          setSport(data.sports_supported[0])
        }
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchCourtSlots = async () => {
    try {
      const res = await fetch(`/api/venues/${venueId}/slots?date=${date}`)
      if (res.ok) {
        const data = await res.json()
        setCourts(data)
      }
    } catch (err) {
      console.error(err)
    }
  }

  // Derived state
  const endTime = startTime ? (() => {
    const [h, m] = startTime.split(':').map(Number)
    const totalMin = h * 60 + m + duration * 60
    const newH = Math.floor(totalMin / 60).toString().padStart(2, '0')
    const newM = (totalMin % 60).toString().padStart(2, '0')
    return `${newH}:${newM}`
  })() : ''

  const selectedCourt = courts.find(c => c.id === courtId)
  
  // Calculate availability
  const isTimeValid = () => {
    if (!selectedCourt || !startTime || !endTime) return true
    
    const startStr = `${startTime}:00`
    const endStr = `${endTime}:00`
    
    // Check bookings overlap
    const hasOverlap = selectedCourt.bookings?.some((b: any) => {
      return (startStr < b.end_time && endStr > b.start_time)
    })
    
    return !hasOverlap
  }

  const isValid = isTimeValid()

  const price = selectedCourt ? selectedCourt.price_per_hour * duration : 0
  const totalPrice = price > 0 ? price + 2 : 0 // adding $2 service fee

  const handleConfirmBooking = async () => {
    if (!sport || !date || !startTime || !duration || !courtId || !isValid) {
      alert('Please complete all fields with a valid available time slot.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          court_id: courtId,
          booking_date: date,
          start_time: `${startTime}:00`,
          end_time: `${endTime}:00`,
          total_price: totalPrice
        })
      })

      if (res.ok) {
        setSuccess(true)
        setTimeout(() => {
          navigate('/profile', { state: { tab: 'bookings' } })
        }, 2000)
      } else {
        const err = await res.json()
        alert(err.message || 'Failed to book court')
      }
    } catch (err) {
      console.error(err)
      alert('An error occurred during booking')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="min-h-screen bg-canvas pt-32 text-center">Loading...</div>
  if (!venue) return <div className="min-h-screen bg-canvas pt-32 text-center">Venue not found</div>

  if (success) {
    return (
      <div className="min-h-screen flex flex-col bg-canvas text-ink">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-4 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Booking Confirmed!</h1>
          <p className="text-ink-soft mb-8">Your court has been successfully booked. Redirecting to your bookings...</p>
        </main>
      </div>
    )
  }

  const filteredCourts = courts.filter(c => c.sport_type === sport)

  // Generate time options from 07:00 to 23:00
  const timeOptions = []
  for (let i = 7; i <= 22; i++) {
    timeOptions.push(`${i.toString().padStart(2, '0')}:00`)
    timeOptions.push(`${i.toString().padStart(2, '0')}:30`)
  }

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-ink">
      <Navbar />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 py-12">
        <h1 className="text-3xl font-display font-bold mb-8 text-center">Court Booking</h1>
        
        <div className="bg-canvas rounded-2xl shadow-card border border-zinc-100 p-8">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold mb-2">{venue.name}</h2>
            <p className="text-ink-soft text-sm">📍 {venue.short_location} &nbsp; • &nbsp; ⭐ 4.5</p>
          </div>
          
          <div className="space-y-6">
            {/* Sport */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
              <label className="sm:w-32 font-bold text-ink-soft">Sport</label>
              <select 
                className="flex-1 p-3 rounded-xl border border-zinc-200 bg-white focus:outline-none focus:ring-2 focus:ring-energy-500"
                value={sport}
                onChange={e => {
                  setSport(e.target.value)
                  setCourtId('')
                }}
              >
                {venue.sports_supported?.map((s: string) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
              <label className="sm:w-32 font-bold text-ink-soft">Date</label>
              <input 
                type="date" 
                min={new Date().toISOString().split('T')[0]}
                className="flex-1 p-3 rounded-xl border border-zinc-200 bg-white focus:outline-none focus:ring-2 focus:ring-energy-500"
                value={date}
                onChange={e => setDate(e.target.value)}
              />
            </div>

            {/* Start Time */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
              <label className="sm:w-32 font-bold text-ink-soft">Start Time</label>
              <select 
                className="flex-1 p-3 rounded-xl border border-zinc-200 bg-white focus:outline-none focus:ring-2 focus:ring-energy-500"
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
              >
                <option value="">-- Select Time --</option>
                {timeOptions.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            {/* Duration */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
              <label className="sm:w-32 font-bold text-ink-soft">Duration</label>
              <select 
                className="flex-1 p-3 rounded-xl border border-zinc-200 bg-white focus:outline-none focus:ring-2 focus:ring-energy-500"
                value={duration}
                onChange={e => setDuration(Number(e.target.value))}
              >
                <option value={1}>1 Hour</option>
                <option value={1.5}>1.5 Hours</option>
                <option value={2}>2 Hours</option>
                <option value={2.5}>2.5 Hours</option>
                <option value={3}>3 Hours</option>
              </select>
            </div>

            {/* Court Selection */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
              <label className="sm:w-32 font-bold text-ink-soft">Court</label>
              <select 
                className="flex-1 p-3 rounded-xl border border-zinc-200 bg-white focus:outline-none focus:ring-2 focus:ring-energy-500"
                value={courtId}
                onChange={e => setCourtId(e.target.value)}
              >
                <option value="">-- Select Court --</option>
                {filteredCourts.map(c => (
                  <option key={c.id} value={c.id}>{c.name} (${c.price_per_hour}/hr)</option>
                ))}
              </select>
            </div>

            {!isValid && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">
                The selected time slot is already booked for this court. Please choose another time or court.
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-6 mt-6 border-t border-zinc-100">
              <button 
                onClick={handleConfirmBooking}
                disabled={submitting || !isValid || !courtId || !startTime}
                className="w-full flex justify-between items-center bg-energy-500 text-white py-4 px-6 rounded-xl font-bold text-lg hover:bg-energy-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>Continue to Payment</span>
                <span>{totalPrice > 0 ? `$${totalPrice.toFixed(2)}` : ''}</span>
              </button>
              <p className="text-center text-xs text-ink-soft mt-3">Includes $2.00 service fee.</p>
            </div>

          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
