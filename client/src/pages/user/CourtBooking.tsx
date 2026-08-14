import { useState } from 'react'
import { useParams, useNavigate, useLocation, Navigate } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import { Calendar, Clock, MapPin, CreditCard, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function CourtBooking() {
  const { courtId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { token } = useAuth()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  // Redirect if accessed directly without state
  if (!location.state) {
    return <Navigate to="/" replace />
  }

  const { venueName, date, time, price } = location.state
  
  // Assuming 1 hour slot for simplicity based on the mocked time strings
  const [startHour, startMin] = time.split(':')
  const endTime = `${(parseInt(startHour) + 1).toString().padStart(2, '0')}:${startMin}`

  const handleConfirmBooking = async () => {
    setLoading(true)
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
          start_time: `${time}:00`,
          end_time: `${endTime}:00`,
          total_price: price
        })
      })

      if (res.ok) {
        setSuccess(true)
        setTimeout(() => {
          navigate('/profile')
        }, 2000)
      } else {
        const err = await res.json()
        alert(err.message || 'Failed to book court')
        setLoading(false)
      }
    } catch (err) {
      console.error(err)
      alert('An error occurred during booking')
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex flex-col bg-canvas text-ink">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-4 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Booking Confirmed!</h1>
          <p className="text-ink-soft mb-8">Your court has been successfully booked. Redirecting to your profile...</p>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-ink">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-12">
        <h1 className="text-3xl font-display font-bold mb-8">Complete Your Booking</h1>
        
        <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 p-8 mb-8">
          <h2 className="text-xl font-bold mb-6 border-b border-zinc-100 pb-4">Booking Summary</h2>
          
          <div className="space-y-4 mb-8">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-court-50 rounded-xl flex items-center justify-center text-court-600 flex-shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-ink-soft">Venue</p>
                <p className="font-semibold text-lg">{venueName}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-energy-50 rounded-xl flex items-center justify-center text-energy-500 flex-shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-ink-soft">Date</p>
                <p className="font-semibold text-lg">{new Date(date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500 flex-shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-ink-soft">Time</p>
                <p className="font-semibold text-lg">{time} - {endTime}</p>
              </div>
            </div>
          </div>

          <div className="bg-zinc-50 rounded-xl p-6 mb-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-ink-soft">Court Price (1 hr)</span>
              <span className="font-semibold">${price.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center mb-4 border-b border-zinc-200 pb-4">
              <span className="text-ink-soft">Service Fee</span>
              <span className="font-semibold">$2.00</span>
            </div>
            <div className="flex justify-between items-center text-xl font-bold">
              <span>Total</span>
              <span>${(price + 2).toFixed(2)}</span>
            </div>
          </div>

          <button 
            onClick={handleConfirmBooking}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-energy-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-energy-600 transition-all disabled:opacity-70"
          >
            {loading ? 'Processing...' : (
              <>
                <CreditCard className="w-5 h-5" />
                Confirm & Pay
              </>
            )}
          </button>
        </div>
      </main>
      <Footer />
    </div>
  )
}
