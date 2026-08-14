import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import { useAuth } from '../../context/AuthContext'

export default function Profile() {
  const { user, token } = useAuth()
  const location = useLocation()
  const [activeTab, setActiveTab] = useState<'edit' | 'bookings'>(() => {
    return location.state?.tab === 'bookings' ? 'bookings' : 'edit'
  })

  const [formData, setFormData] = useState({
    fullName: user?.full_name || '',
    email: user?.email || '',
    oldPassword: '',
    newPassword: '',
  })
  
  const [bookings, setBookings] = useState<any[]>([])
  const [bookingFilter, setBookingFilter] = useState('ALL')

  useEffect(() => {
    if (activeTab === 'bookings') {
      fetchBookings()
    }
  }, [activeTab])

  const fetchBookings = async () => {
    try {
      const res = await fetch('/api/bookings', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setBookings(data)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({
          full_name: formData.fullName,
          email: formData.email,
          old_password: formData.oldPassword || undefined,
          new_password: formData.newPassword || undefined,
        })
      })
      if (res.ok) {
        alert('Profile updated successfully!')
        setFormData({ ...formData, oldPassword: '', newPassword: '' })
        // A real app would update the auth context user here too
      } else {
        const err = await res.json()
        alert(err.message)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleCancelBooking = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return
    try {
      const res = await fetch(`/api/bookings/${id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        alert('Booking cancelled successfully')
        fetchBookings()
      }
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-ink">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 flex gap-8">
        {/* Sidebar */}
        <aside className="w-64 flex-shrink-0">
          <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 p-6 flex flex-col items-center mb-6">
            <div className="w-20 h-20 rounded-full border-4 border-zinc-100 bg-zinc-200 flex items-center justify-center overflow-hidden mb-4">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl font-bold text-zinc-500">{user?.full_name?.charAt(0).toUpperCase()}</span>
              )}
            </div>
            <h2 className="text-lg font-bold">{user?.full_name}</h2>
            <p className="text-sm text-ink-soft">{user?.email}</p>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 p-2 space-y-1">
            <button
              onClick={() => setActiveTab('edit')}
              className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-colors ${
                activeTab === 'edit' ? 'bg-energy-50 text-energy-600' : 'hover:bg-zinc-50'
              }`}
            >
              Edit Profile
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-colors ${
                activeTab === 'bookings' ? 'bg-energy-50 text-energy-600' : 'hover:bg-zinc-50'
              }`}
            >
              All Bookings
            </button>
          </div>
        </aside>

        {/* Content */}
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-zinc-100 p-8">
          {activeTab === 'edit' && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Edit Profile</h2>
              <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-md">
                <div>
                  <label className="block text-sm font-medium mb-1">Full Name</label>
                  <input 
                    type="text" 
                    value={formData.fullName}
                    onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                    className="w-full rounded-lg border border-zinc-200 p-2.5 focus:border-energy-500 focus:ring-1 focus:ring-energy-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input 
                    type="email" 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full rounded-lg border border-zinc-200 p-2.5 focus:border-energy-500 focus:ring-1 focus:ring-energy-500"
                  />
                </div>
                <div className="pt-4 border-t border-zinc-100">
                  <label className="block text-sm font-medium mb-1">Old Password</label>
                  <input 
                    type="password" 
                    placeholder="Leave blank if not changing"
                    value={formData.oldPassword}
                    onChange={(e) => setFormData({...formData, oldPassword: e.target.value})}
                    className="w-full rounded-lg border border-zinc-200 p-2.5 focus:border-energy-500 focus:ring-1 focus:ring-energy-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">New Password</label>
                  <input 
                    type="password" 
                    value={formData.newPassword}
                    onChange={(e) => setFormData({...formData, newPassword: e.target.value})}
                    className="w-full rounded-lg border border-zinc-200 p-2.5 focus:border-energy-500 focus:ring-1 focus:ring-energy-500"
                  />
                </div>
                <div className="pt-4">
                  <button type="submit" className="bg-energy-500 text-white px-6 py-2.5 rounded-full font-semibold hover:bg-energy-600 transition-colors">
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'bookings' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">All Bookings</h2>
                <select 
                  className="rounded-lg border border-zinc-200 p-2 text-sm focus:outline-none focus:border-energy-500"
                  value={bookingFilter}
                  onChange={e => setBookingFilter(e.target.value)}
                >
                  <option value="ALL">All Status</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="CANCELLED">Cancelled</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>
              {bookings.length === 0 ? (
                <p className="text-ink-soft">No bookings found.</p>
              ) : (
                <div className="space-y-4">
                  {bookings.filter(b => bookingFilter === 'ALL' || b.status === bookingFilter).map(booking => (
                    <div key={booking.id} className="border border-zinc-200 rounded-xl p-4 flex justify-between items-center">
                      <div>
                        <h3 className="font-bold text-lg flex items-center gap-2">
                          {booking.venue_name} - {booking.court_name}
                          <span className="text-xs font-normal text-ink-soft border border-zinc-200 px-2 py-0.5 rounded-full">{booking.sport_type}</span>
                        </h3>
                        <p className="text-sm text-ink-soft mb-2">{booking.short_location}</p>
                        <div className="flex gap-4 text-sm font-medium">
                          <span className="bg-zinc-100 px-2 py-1 rounded">{new Date(booking.booking_date).toLocaleDateString()}</span>
                          <span className="bg-zinc-100 px-2 py-1 rounded">{booking.start_time.slice(0,5)} - {booking.end_time.slice(0,5)}</span>
                          <span className={`px-2 py-1 rounded text-white ${
                            booking.status === 'CONFIRMED' ? 'bg-green-500' : 
                            booking.status === 'CANCELLED' ? 'bg-red-500' : 'bg-blue-500'
                          }`}>
                            {booking.status}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-xl mb-2">${booking.total_price}</p>
                        {booking.status === 'CONFIRMED' && (
                          <button 
                            onClick={() => handleCancelBooking(booking.id)}
                            className="text-sm text-red-500 font-semibold hover:underline"
                          >
                            Cancel Booking
                          </button>
                        )}
                        {booking.status === 'COMPLETED' && (
                          <button className="text-sm text-energy-600 font-semibold hover:underline">
                            Write Review
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {bookings.filter(b => bookingFilter === 'ALL' || b.status === bookingFilter).length === 0 && (
                    <p className="text-ink-soft">No bookings match the selected filter.</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
