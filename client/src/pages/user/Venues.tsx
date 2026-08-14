import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import VenueCard from '../../components/VenueCard';
import { VenueService, type VenueSearchParams } from '../../services/venue.service';

export default function Venues() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [venues, setVenues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 });
  
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    sport: searchParams.get('sport') || '',
    venueType: searchParams.get('venueType') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minRating: searchParams.get('minRating') || ''
  });

  const fetchVenues = async (page = 1) => {
    setLoading(true);
    try {
      const params: VenueSearchParams = {
        ...filters,
        page,
        limit: 9
      };
      const data = await VenueService.getVenues(params);
      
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
      
      setVenues(mappedVenues);
      setPagination({
        currentPage: data.pagination.currentPage,
        totalPages: data.pagination.totalPages
      });
    } catch (error) {
      console.error('Failed to fetch venues', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVenues();
    // Update URL without refreshing
    const newParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val) newParams.set(key, val);
    });
    setSearchParams(newParams, { replace: true });
  }, [filters]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({ search: '', sport: '', venueType: '', minPrice: '', maxPrice: '', minRating: '' });
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <Navbar />
      
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 flex-shrink-0 space-y-6">
          <div>
            <h3 className="text-sm font-semibold mb-2">Search by venue name</h3>
            <input 
              type="text" 
              placeholder="Search for venues" 
              className="w-full p-2 border border-zinc-200 rounded-lg text-sm bg-white"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </div>
          
          <div>
            <h3 className="text-sm font-semibold mb-2">Filter by sport type</h3>
            <select 
              className="w-full p-2 border border-zinc-200 rounded-lg text-sm bg-white"
              value={filters.sport}
              onChange={(e) => handleFilterChange('sport', e.target.value)}
            >
              <option value="">All Sports</option>
              <option value="Badminton">Badminton</option>
              <option value="Tennis">Tennis</option>
              <option value="Cricket">Cricket</option>
              <option value="Football">Football</option>
              <option value="Swimming">Swimming</option>
              <option value="Table Tennis">Table Tennis</option>
            </select>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-2">Price range (per hour)</h3>
            <div className="flex gap-2">
              <input 
                type="number" 
                placeholder="₹ 0.00" 
                className="w-full p-2 border border-zinc-200 rounded-lg text-sm bg-white"
                value={filters.minPrice}
                onChange={(e) => handleFilterChange('minPrice', e.target.value)}
              />
              <input 
                type="number" 
                placeholder="₹ 5,000.00" 
                className="w-full p-2 border border-zinc-200 rounded-lg text-sm bg-white"
                value={filters.maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
              />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-2">Choose Venue Type</h3>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input 
                  type="radio" 
                  name="venueType" 
                  value="Indoor" 
                  checked={filters.venueType === 'Indoor'}
                  onChange={(e) => handleFilterChange('venueType', e.target.value)}
                />
                Indoor
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input 
                  type="radio" 
                  name="venueType" 
                  value="Outdoor" 
                  checked={filters.venueType === 'Outdoor'}
                  onChange={(e) => handleFilterChange('venueType', e.target.value)}
                />
                Outdoor
              </label>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-2">Rating</h3>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input 
                  type="radio" 
                  name="rating" 
                  value="4"
                  checked={filters.minRating === '4'}
                  onChange={(e) => handleFilterChange('minRating', e.target.value)}
                />
                4 stars & up
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input 
                  type="radio" 
                  name="rating" 
                  value="3"
                  checked={filters.minRating === '3'}
                  onChange={(e) => handleFilterChange('minRating', e.target.value)}
                />
                3 stars & up
              </label>
            </div>
          </div>

          <button 
            onClick={clearFilters}
            className="w-full py-2 bg-zinc-100 text-zinc-700 hover:bg-zinc-200 rounded-lg text-sm font-semibold transition-colors"
          >
            Clear Filters
          </button>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          <div className="mb-6 border-b border-zinc-200 pb-4">
            <h1 className="text-2xl font-display font-bold">Sports Venues: Discover and Book Nearby Venues</h1>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-pulse">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-80 bg-zinc-200 rounded-2xl"></div>
              ))}
            </div>
          ) : venues.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-zinc-200 shadow-sm">
              <h3 className="text-xl font-bold text-ink mb-2">No venues found</h3>
              <p className="text-ink-soft">Try adjusting your filters or search terms.</p>
              <button 
                onClick={clearFilters}
                className="mt-4 px-4 py-2 bg-energy-500 text-white rounded-lg font-semibold hover:bg-energy-600"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {venues.map(venue => (
                  <VenueCard key={venue.id} venue={venue} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-12 flex justify-center items-center gap-2">
                  <button 
                    disabled={pagination.currentPage === 1}
                    onClick={() => fetchVenues(pagination.currentPage - 1)}
                    className="p-2 border border-zinc-200 rounded-lg disabled:opacity-50"
                  >
                    &lt;
                  </button>
                  {[...Array(pagination.totalPages)].map((_, i) => (
                    <button 
                      key={i}
                      onClick={() => fetchVenues(i + 1)}
                      className={`w-10 h-10 rounded-full font-semibold ${pagination.currentPage === i + 1 ? 'bg-energy-500 text-white' : 'hover:bg-zinc-100 text-zinc-600'}`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button 
                    disabled={pagination.currentPage === pagination.totalPages}
                    onClick={() => fetchVenues(pagination.currentPage + 1)}
                    className="p-2 border border-zinc-200 rounded-lg disabled:opacity-50"
                  >
                    &gt;
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}
