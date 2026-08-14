import { useState, useEffect } from 'react';
import { OwnerService } from '../../services/owner.service';
import { Plus, X } from 'lucide-react';


export default function FacilityManagement() {
  const [venues, setVenues] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    short_location: '',
    sports_supported: '',
    amenities: '',
    photo_urls: '',
    venueType: ''
  });
  const [editingVenueId, setEditingVenueId] = useState<string | null>(null);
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

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingVenueId(null);
    setFormData({ name: '', description: '', address: '', short_location: '', sports_supported: '', amenities: '', photo_urls: '', venueType: '' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const amenitiesArr = formData.amenities.split(',').map(a => a.trim()).filter(Boolean);
      
      if (formData.venueType === 'Indoor' && !amenitiesArr.includes('Indoor')) amenitiesArr.push('Indoor');
      if (formData.venueType === 'Outdoor' && !amenitiesArr.includes('Outdoor')) amenitiesArr.push('Outdoor');
      if (formData.venueType === 'Both') {
        if (!amenitiesArr.includes('Indoor')) amenitiesArr.push('Indoor');
        if (!amenitiesArr.includes('Outdoor')) amenitiesArr.push('Outdoor');
      }

      const payload = {
        name: formData.name,
        description: formData.description,
        address: formData.address,
        short_location: formData.short_location,
        sports_supported: formData.sports_supported.split(',').map(s => s.trim()).filter(Boolean),
        amenities: amenitiesArr,
        photo_urls: formData.photo_urls.split(',').map(url => url.trim()).filter(url => url)
      };
      
      if (editingVenueId) {
        await OwnerService.updateVenue(editingVenueId, payload);
      } else {
        await OwnerService.createVenue(payload);
      }
      
      fetchVenues();
      handleCloseModal();
    } catch (err) {
      console.error(err);
      alert(editingVenueId ? 'Error updating venue' : 'Error creating venue');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (venue: any) => {
    setEditingVenueId(venue.id);
    
    let venueType = '';
    const hasIndoor = venue.amenities?.includes('Indoor');
    const hasOutdoor = venue.amenities?.includes('Outdoor');
    if (hasIndoor && hasOutdoor) venueType = 'Both';
    else if (hasIndoor) venueType = 'Indoor';
    else if (hasOutdoor) venueType = 'Outdoor';

    setFormData({
      name: venue.name || '',
      description: venue.description || '',
      address: venue.address || '',
      short_location: venue.short_location || '',
      sports_supported: venue.sports_supported ? venue.sports_supported.join(', ') : '',
      amenities: venue.amenities ? venue.amenities.filter((a: string) => a !== 'Indoor' && a !== 'Outdoor').join(', ') : '',
      photo_urls: venue.photos ? venue.photos.map((p: any) => p.photo_url).join(', ') : '',
      venueType
    });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-black uppercase tracking-tight text-ink">Your Venues</h1>
          <p className="text-zinc-500">Manage your sports facilities and their details.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-court-600 text-white rounded-xl font-medium hover:bg-court-700 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Add New Venue
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {venues.length === 0 ? (
          <div className="col-span-full p-12 text-center border-2 border-dashed border-zinc-200 rounded-2xl">
            <p className="text-zinc-500 mb-4">No venues added yet.</p>
            <button onClick={() => setIsModalOpen(true)} className="text-court-600 font-medium hover:underline">Add your first venue</button>
          </div>
        ) : (
          venues.map(venue => (
            <div key={venue.id} className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col hover:border-court-300 transition-colors">
              <img 
                src={venue.photos && venue.photos.length > 0 ? venue.photos[0].photo_url : 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=400&auto=format&fit=crop'} 
                alt={venue.name} 
                onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=400&auto=format&fit=crop'; }}
                className="w-full h-48 object-cover shrink-0" 
              />
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold">{venue.name}</h3>
                  <span className={`px-2 py-1 text-xs font-bold uppercase rounded-full ${venue.approval_status === 'APPROVED' ? 'bg-green-100 text-green-700' : venue.approval_status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {venue.approval_status}
                  </span>
                </div>
                <p className="text-zinc-600 text-sm mb-4 flex-1">{venue.short_location}</p>
                {venue.admin_comments && <p className="text-sm text-red-500 italic mb-4 bg-red-50 p-2 rounded-lg">"{venue.admin_comments}"</p>}
                
                <div className="flex items-center justify-between mt-auto pt-4 border-t border-zinc-100">
                  <button 
                    onClick={() => handleEdit(venue)}
                    className="text-court-600 text-sm font-medium hover:text-court-700"
                  >
                    Edit Details
                  </button>
                  <button 
                    onClick={async () => {
                      if (confirm(`Are you sure you want to delete ${venue.name}?`)) {
                        await OwnerService.deleteVenue(venue.id);
                        fetchVenues();
                      }
                    }}
                    className="text-red-500 text-sm font-medium hover:text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={handleCloseModal}></div>
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
            
            <div className="flex justify-between items-center p-6 border-b border-zinc-100">
              <h2 className="text-2xl font-bold uppercase tracking-tight">{editingVenueId ? 'Edit Venue' : 'Add New Venue'}</h2>
              <button onClick={handleCloseModal} className="text-zinc-400 hover:text-zinc-700 transition-colors p-2 rounded-full hover:bg-zinc-100">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              <form id="venue-form" onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-zinc-700">Name</label>
                  <input type="text" required className="w-full px-4 py-2.5 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-court-500 transition-shadow" placeholder="e.g. Spike Beach Volleyball" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-zinc-700">Description</label>
                  <textarea required rows={3} className="w-full px-4 py-2.5 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-court-500 transition-shadow resize-none" placeholder="Describe your venue..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-zinc-700">Full Address</label>
                  <input type="text" required className="w-full px-4 py-2.5 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-court-500 transition-shadow" placeholder="123 Sports Ave..." value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-zinc-700">Short Location (City, Area)</label>
                  <input type="text" required className="w-full px-4 py-2.5 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-court-500 transition-shadow" placeholder="e.g. Panjim, Goa" value={formData.short_location} onChange={e => setFormData({...formData, short_location: e.target.value})} />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium mb-1.5 text-zinc-700">Sports (comma-separated)</label>
                    <input type="text" className="w-full px-4 py-2.5 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-court-500 transition-shadow" placeholder="Tennis, Basketball" value={formData.sports_supported} onChange={e => setFormData({...formData, sports_supported: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5 text-zinc-700">Venue Type</label>
                    <select required className="w-full px-4 py-2.5 border border-zinc-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-court-500 transition-shadow" value={formData.venueType} onChange={e => setFormData({...formData, venueType: e.target.value})}>
                      <option value="">Select Venue Type</option>
                      <option value="Indoor">Indoor</option>
                      <option value="Outdoor">Outdoor</option>
                      <option value="Both">Both (Indoor & Outdoor)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5 text-zinc-700">Other Amenities (comma-separated)</label>
                  <input type="text" className="w-full px-4 py-2.5 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-court-500 transition-shadow" placeholder="Parking, Showers, Locker Room" value={formData.amenities} onChange={e => setFormData({...formData, amenities: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-zinc-700">Photo URLs (comma-separated)</label>
                  <input type="text" className="w-full px-4 py-2.5 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-court-500 transition-shadow" placeholder="https://example.com/img1.jpg, https://example.com/img2.jpg" value={formData.photo_urls} onChange={e => setFormData({...formData, photo_urls: e.target.value})} />
                </div>
              </form>
            </div>

            <div className="p-6 border-t border-zinc-100 flex justify-end gap-3 bg-zinc-50 rounded-b-2xl">
              <button 
                type="button" 
                onClick={handleCloseModal}
                className="px-6 py-2.5 bg-white border border-zinc-300 text-zinc-700 rounded-xl font-medium hover:bg-zinc-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                form="venue-form"
                disabled={isLoading} 
                className="px-6 py-2.5 bg-court-600 text-white rounded-xl font-medium hover:bg-court-700 transition-colors shadow-sm disabled:opacity-70 flex items-center gap-2"
              >
                {isLoading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>}
                {editingVenueId ? 'Update Venue' : 'Create Venue'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
