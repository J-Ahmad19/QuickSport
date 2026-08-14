import CTA from '../../components/CTA'
import Community from '../../components/Community'
import Footer from '../../components/Footer'
import Hero from '../../components/Hero'
import HowItWorks from '../../components/HowItWorks'
import Navbar from '../../components/Navbar'
import SportsGrid from '../../components/SportsGrid'
import Stats from '../../components/Stats'
import Venues from '../../components/Venues'
import { useAuth } from '../../context/AuthContext'
import { Navigate } from 'react-router-dom'

export default function Home() {
  const { user } = useAuth();

  if (user?.role === 'FACILITY_OWNER') {
    return <Navigate to="/owner" replace />;
  }

  if (user?.role === 'ADMIN') {
    return <Navigate to="/admin" replace />;
  }

  return (
    <div id="top" className="min-h-screen bg-canvas text-ink flex flex-col">
      <Navbar />
      
      {user ? (
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-2xl mb-12">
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
              <button className="text-sm font-semibold text-court-600 hover:text-court-700 transition-colors">See all venues &gt;</button>
            </div>
            {/* We can reuse the Venues component or its inner grid. For now, let's just use the Venues component which brings its own heading, or render the VenueCards directly here. */}
            <div className="overflow-hidden">
              {/* To perfectly match the mockup's horizontal scroll, we would need to map the venue data here. 
                  Since we are reusing existing components for speed, we will render the grid from Venues here without the big section heading. */}
            </div>
            <Venues />
          </div>

          <div className="mb-16">
            <h2 className="text-xl font-bold mb-6">Popular Sports</h2>
            <SportsGrid />
          </div>
        </main>
      ) : (
        <main>
          <Hero />
          <Stats />
          <SportsGrid />
          <Venues />
          <Community />
          <HowItWorks />
          <CTA />
        </main>
      )}
      
      <Footer />
    </div>
  )
}

