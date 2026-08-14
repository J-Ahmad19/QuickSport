import { useState, useEffect } from 'react';
import { OwnerService } from '../../services/owner.service';

export default function BookingOverview() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const fetchBookings = async () => {
    setIsLoading(true);
    try {
      const data = await OwnerService.getBookings(statusFilter);
      setBookings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED': return 'bg-green-100 text-green-800';
      case 'COMPLETED': return 'bg-blue-100 text-blue-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-zinc-100 text-zinc-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-black uppercase tracking-tight text-ink">Booking Overview</h1>
          <p className="text-zinc-500">Manage and track reservations across your venues.</p>
        </div>
        <select 
          className="px-4 py-2 border rounded-xl bg-white font-medium focus:outline-none focus:ring-2 focus:ring-court-500"
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Bookings</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200 text-sm uppercase tracking-wider text-zinc-500 font-semibold">
                <th className="p-4">User</th>
                <th className="p-4">Venue & Court</th>
                <th className="p-4">Date & Time</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-energy-600"></div>
                  </td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-zinc-500">
                    No bookings found.
                  </td>
                </tr>
              ) : (
                bookings.map((booking) => (
                  <tr key={booking.id} className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50 transition-colors">
                    <td className="p-4">
                      <div className="font-semibold text-ink">{booking.user_name}</div>
                      <div className="text-xs text-zinc-500">{booking.user_email}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold text-ink">{booking.venue_name}</div>
                      <div className="text-sm text-zinc-600">{booking.court_name} <span className="text-xs px-2 py-0.5 bg-zinc-200 rounded-full ml-2">{booking.sport_type}</span></div>
                    </td>
                    <td className="p-4">
                      <div className="font-medium text-ink">{new Date(booking.booking_date).toLocaleDateString()}</div>
                      <div className="text-sm text-zinc-500">{booking.start_time} - {booking.end_time}</div>
                    </td>
                    <td className="p-4 font-semibold text-ink">
                      ${parseFloat(booking.total_price).toFixed(2)}
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(booking.status)}`}>
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
