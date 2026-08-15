import CTA from '../../components/CTA'
import Community from '../../components/Community'
import Footer from '../../components/Footer'
import Hero from '../../components/Hero'
import HowItWorks from '../../components/HowItWorks'
import Navbar from '../../components/Navbar'
import SportsGrid from '../../components/SportsGrid'
import Stats from '../../components/Stats'
import { useAuth } from '../../context/AuthContext'
import { Navigate, Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { VenueService } from '../../services/venue.service'
import VenueCard from '../../components/VenueCard'
import { Search } from 'lucide-react'

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [topVenues, setTopVenues] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    // Only fetch if logged in to display the authenticated home page
    if (user && user.role === 'USER') {
      VenueService.getVenues({ limit: 4 }).then(data => {
        const mappedVenues = data.venues.map((v: any) => ({
          id: v.id,
          name: v.name,
          area: v.short_location || v.city || 'Location',
          city: v.city || '',
          price: v.starting_price || 0,
          unit: 'hr',
          rating: v.avg_rating || '0.0',
          reviews: v.review_count || 0,
          sport: v.sports_supported?.[0] || 'Sports',
          amenities: v.amenities?.slice(0, 3) || [],
          primaryPhoto: v.primaryPhoto,
          gradient: 'from-blue-500 to-indigo-600',
          icon: () => <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
        }));
        setTopVenues(mappedVenues);
      }).catch(console.error);
    }
  }, [user]);

  if (user?.role === 'FACILITY_OWNER') {
    return <Navigate to="/owner" replace />;
  }

  if (user?.role === 'ADMIN') {
    return <Navigate to="/admin" replace />;
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/venues?search=${encodeURIComponent(search)}`);
    }
  };

  return (
    <div id="top" className="min-h-screen bg-canvas text-ink flex flex-col">
      <Navbar />
      
      {user ? (
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          
          {/* Premium Welcome Banner */}
          <div className="mb-12 bg-zinc-900 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-[0_20px_40px_-15px_rgba(0,0,0,0.3)]">
            <div className="absolute inset-0 bg-gradient-to-br from-court-600/50 via-zinc-900 to-energy-500/30 mix-blend-overlay"></div>
            
            {/* Abstract Background Element */}
            <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none">
              <svg className="w-96 h-96 transform translate-x-1/4 translate-y-1/4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 22h20L12 2zm0 3.5l7.5 15h-15L12 5.5z"/>
              </svg>
            </div>
            
            <div className="relative z-10 max-w-2xl">
              <h1 className="text-4xl sm:text-5xl font-display font-black tracking-tight mb-4 uppercase text-balance">
                Welcome back, {user.full_name?.split(' ')[0]}!
              </h1>
              <p className="text-zinc-300 text-lg sm:text-xl mb-8 max-w-lg">
                Ready to play? Find courts, join matches, and connect with players near you.
              </p>
              
              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 max-w-md relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search className="w-5 h-5 text-zinc-400" />
                  </div>
                  <input 
                    type="text" 
                    placeholder="Search for venues, sports, or locations..." 
                    className="w-full pl-11 pr-4 py-3.5 rounded-xl border-0 bg-white/10 backdrop-blur-md text-white placeholder-zinc-400 focus:ring-2 focus:ring-energy-500 focus:outline-none transition-all shadow-inner"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <button type="submit" className="px-8 py-3.5 bg-energy-500 text-white rounded-xl font-bold shadow-[0_0_20px_rgba(255,87,22,0.3)] hover:bg-energy-400 hover:shadow-[0_0_25px_rgba(255,87,22,0.5)] transition-all shrink-0">
                  Find Courts
                </button>
              </form>
            </div>
          </div>
          
          <div className="mb-16">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Book Venues</h2>
              <Link to="/venues" className="text-sm font-semibold text-court-600 hover:text-court-700 transition-colors">See all venues &gt;</Link>
            </div>
            
            {topVenues.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {topVenues.map(venue => (
                  <VenueCard key={venue.id} venue={venue} />
                ))}
              </div>
            ) : (
              <p className="text-zinc-500">Loading venues...</p>
            )}
          </div>

          <div className="mb-16">
            <h2 className="text-xl font-bold mb-6">Popular Sports</h2>
            {/* Reusing existing SportsGrid component, but note it might have its own section styling */}
            <SportsGrid />
          </div>
        </main>
      ) : (
        <main>
          <Hero />
          <Stats />
          <SportsGrid />
          <Community />
          <HowItWorks />
          <CTA />
        </main>
      )}
      
      <Footer />
    </div>
  )
}
