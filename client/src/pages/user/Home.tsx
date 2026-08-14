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
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-2xl mb-12">
            <form onSubmit={handleSearch} className="mb-6 flex">
              <input 
                type="text" 
                placeholder="Ahmedabad" 
                className="flex-1 max-w-sm px-4 py-3 rounded-l-xl border border-zinc-200 bg-white shadow-sm focus:outline-none"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit" className="px-6 py-3 bg-energy-500 text-white rounded-r-xl font-semibold shadow-sm hover:bg-energy-600 transition-colors">
                Search
              </button>
            </form>

            <h1 className="text-4xl font-display font-bold tracking-tight mb-4 uppercase">
              Find Players & Venues <br/> Nearby
            </h1>
            <p className="text-ink-soft text-lg">
              Seamlessly explore sports venues and play with sports enthusiasts just like you!
            </p>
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
