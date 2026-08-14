import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function OwnerDashboard() {
  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-display font-bold tracking-tight mb-8 uppercase">Owner Dashboard</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
            <h2 className="text-xl font-bold mb-2">Facility Management</h2>
            <p className="text-zinc-600 mb-6">Create or update your sports venues, amenities, and photos.</p>
            <Link 
              to="/owner/facilities" 
              className="inline-block px-4 py-2 bg-court-600 text-white rounded hover:bg-court-700 transition-colors font-medium"
            >
              Manage Facilities
            </Link>
          </div>
          
          <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
            <h2 className="text-xl font-bold mb-2">Court Management</h2>
            <p className="text-zinc-600 mb-6">Define specific courts, pricing, and operating hours.</p>
            <Link 
              to="/owner/courts" 
              className="inline-block px-4 py-2 bg-court-600 text-white rounded hover:bg-court-700 transition-colors font-medium"
            >
              Manage Courts
            </Link>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
            <h2 className="text-xl font-bold mb-2">Bookings (Coming Soon)</h2>
            <p className="text-zinc-600 mb-6">View and manage upcoming user bookings.</p>
            <button disabled className="inline-block px-4 py-2 bg-zinc-300 text-zinc-500 rounded cursor-not-allowed font-medium">
              View Bookings
            </button>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
