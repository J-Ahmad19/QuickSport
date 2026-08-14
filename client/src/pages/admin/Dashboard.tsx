import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-display font-bold tracking-tight mb-8 uppercase">Admin Dashboard</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
            <h2 className="text-xl font-bold mb-2">Facility Approvals</h2>
            <p className="text-zinc-600 mb-6">Review pending venue registrations and approve/reject them.</p>
            <Link 
              to="/admin/approvals" 
              className="inline-block px-4 py-2 bg-court-600 text-white rounded hover:bg-court-700 transition-colors font-medium"
            >
              Manage Approvals
            </Link>
          </div>
          
          <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
            <h2 className="text-xl font-bold mb-2">User Management (Coming Soon)</h2>
            <p className="text-zinc-600 mb-6">View all users, facility owners, and moderate accounts.</p>
            <button disabled className="inline-block px-4 py-2 bg-zinc-300 text-zinc-500 rounded cursor-not-allowed font-medium">
              Manage Users
            </button>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
            <h2 className="text-xl font-bold mb-2">Global Stats (Coming Soon)</h2>
            <p className="text-zinc-600 mb-6">View overall platform booking and revenue statistics.</p>
            <button disabled className="inline-block px-4 py-2 bg-zinc-300 text-zinc-500 rounded cursor-not-allowed font-medium">
              View Stats
            </button>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
