import { useState, useEffect } from 'react';
import { OwnerService } from '../../services/owner.service';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function FacilityManagement() {
  const [venues, setVenues] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    short_location: '',
    sports_supported: '',
    amenities: '',
    photo_urls: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchVenues();
  }, []);

  const fetchVenues = async () => {
    try {
      const data = await OwnerService.getVenues();
      setVenues(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const payload = {
        ...formData,
        sports_supported: formData.sports_supported.split(',').map(s => s.trim()),
        amenities: formData.amenities.split(',').map(a => a.trim()),
        photo_urls: formData.photo_urls.split(',').map(url => url.trim()).filter(url => url)
      };
      await OwnerService.createVenue(payload);
      fetchVenues();
      setFormData({ name: '', description: '', address: '', short_location: '', sports_supported: '', amenities: '', photo_urls: '' });
    } catch (err) {
      console.error(err);
      alert('Error creating venue');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-12 flex flex-col md:flex-row gap-8">
        
        <div className="w-full md:w-1/3">
          <h2 className="text-2xl font-bold mb-6 uppercase">Add New Venue</h2>
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input type="text" required className="w-full px-3 py-2 border rounded" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea required className="w-full px-3 py-2 border rounded" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Full Address</label>
              <input type="text" required className="w-full px-3 py-2 border rounded" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Short Location (City, Area)</label>
              <input type="text" required className="w-full px-3 py-2 border rounded" value={formData.short_location} onChange={e => setFormData({...formData, short_location: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Sports (comma-separated)</label>
              <input type="text" className="w-full px-3 py-2 border rounded" value={formData.sports_supported} onChange={e => setFormData({...formData, sports_supported: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Amenities (comma-separated)</label>
              <input type="text" className="w-full px-3 py-2 border rounded" value={formData.amenities} onChange={e => setFormData({...formData, amenities: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Photo URLs (comma-separated)</label>
              <input type="text" className="w-full px-3 py-2 border rounded" value={formData.photo_urls} onChange={e => setFormData({...formData, photo_urls: e.target.value})} />
            </div>
            <button type="submit" disabled={isLoading} className="w-full py-2 bg-court-600 text-white rounded font-medium hover:bg-court-700">
              {isLoading ? 'Saving...' : 'Add Venue'}
            </button>
          </form>
        </div>

        <div className="w-full md:w-2/3">
          <h2 className="text-2xl font-bold mb-6 uppercase">Your Venues</h2>
          <div className="space-y-4">
            {venues.length === 0 ? (
              <p className="text-zinc-500">No venues added yet.</p>
            ) : (
              venues.map(venue => (
                <div key={venue.id} className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm flex flex-col sm:flex-row gap-4">
                  <img 
                    src={venue.photos && venue.photos.length > 0 ? venue.photos[0].photo_url : 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=400&auto=format&fit=crop'} 
                    alt={venue.name} 
                    onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=400&auto=format&fit=crop'; }}
                    className="w-full sm:w-32 h-32 object-cover rounded-lg shrink-0" 
                  />
                  <div className="flex-1">
                    <h3 className="text-xl font-bold">{venue.name}</h3>
                    <p className="text-zinc-600 text-sm mb-2">{venue.short_location}</p>
                    <p className="text-sm mb-2">Status: <span className={`font-semibold ${venue.approval_status === 'APPROVED' ? 'text-green-600' : venue.approval_status === 'REJECTED' ? 'text-red-600' : 'text-yellow-600'}`}>{venue.approval_status}</span></p>
                    {venue.admin_comments && <p className="text-sm text-red-500 italic">"{venue.admin_comments}"</p>}
                    <button 
                      onClick={async () => {
                        if (confirm('Delete this venue?')) {
                          await OwnerService.deleteVenue(venue.id);
                          fetchVenues();
                        }
                      }}
                      className="text-red-500 text-sm font-medium hover:underline mt-2"
                    >
                      Delete Venue
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </main>
      <Footer />
    </div>
  );
}
