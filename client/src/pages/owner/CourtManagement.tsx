import { useState, useEffect } from 'react';
import { OwnerService } from '../../services/owner.service';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function CourtManagement() {
  const [venues, setVenues] = useState<any[]>([]);
  const [selectedVenue, setSelectedVenue] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    sport_type: '',
    price_per_hour: '',
    operating_start: '',
    operating_end: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchVenues();
  }, []);

  const fetchVenues = async () => {
    try {
      const data = await OwnerService.getVenues();
      setVenues(data);
      if (data.length > 0 && !selectedVenue) {
        setSelectedVenue(data[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVenue) return alert('Select a venue first');
    
    setIsLoading(true);
    try {
      await OwnerService.createCourt({
        ...formData,
        venue_id: selectedVenue,
        price_per_hour: parseFloat(formData.price_per_hour)
      });
      fetchVenues();
      setFormData({ name: '', sport_type: '', price_per_hour: '', operating_start: '', operating_end: '' });
    } catch (err) {
      console.error(err);
      alert('Error creating court');
    } finally {
      setIsLoading(false);
    }
  };

  const venueCourts = venues.find(v => v.id === selectedVenue)?.courts || [];

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-12 flex flex-col md:flex-row gap-8">
        
        <div className="w-full md:w-1/3">
          <h2 className="text-2xl font-bold mb-6 uppercase">Add New Court</h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Select Venue</label>
            <select 
              className="w-full px-3 py-2 border rounded bg-white" 
              value={selectedVenue} 
              onChange={e => setSelectedVenue(e.target.value)}
            >
              {venues.map(v => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
          </div>

          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Court Name (e.g. Court A)</label>
              <input type="text" required className="w-full px-3 py-2 border rounded" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Sport Type</label>
              <input type="text" required className="w-full px-3 py-2 border rounded" value={formData.sport_type} onChange={e => setFormData({...formData, sport_type: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Price Per Hour ($)</label>
              <input type="number" step="0.01" required className="w-full px-3 py-2 border rounded" value={formData.price_per_hour} onChange={e => setFormData({...formData, price_per_hour: e.target.value})} />
            </div>
            <div className="flex gap-4">
              <div className="w-1/2">
                <label className="block text-sm font-medium mb-1">Start Time (HH:MM)</label>
                <input type="time" required className="w-full px-3 py-2 border rounded" value={formData.operating_start} onChange={e => setFormData({...formData, operating_start: e.target.value})} />
              </div>
              <div className="w-1/2">
                <label className="block text-sm font-medium mb-1">End Time (HH:MM)</label>
                <input type="time" required className="w-full px-3 py-2 border rounded" value={formData.operating_end} onChange={e => setFormData({...formData, operating_end: e.target.value})} />
              </div>
            </div>
            
            <button type="submit" disabled={isLoading} className="w-full py-2 bg-court-600 text-white rounded font-medium hover:bg-court-700">
              {isLoading ? 'Saving...' : 'Add Court'}
            </button>
          </form>
        </div>

        <div className="w-full md:w-2/3">
          <h2 className="text-2xl font-bold mb-6 uppercase">Courts for Selected Venue</h2>
          <div className="space-y-4">
            {venueCourts.length === 0 ? (
              <p className="text-zinc-500">No courts added to this venue yet.</p>
            ) : (
              venueCourts.map((court: any) => (
                <div key={court.id} className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm flex flex-col">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold">{court.name} - <span className="text-court-600">${court.price_per_hour}/hr</span></h3>
                      <p className="text-zinc-600 text-sm mb-1">Sport: {court.sport_type}</p>
                      <p className="text-sm">Hours: {court.operating_start} to {court.operating_end}</p>
                    </div>
                    <button 
                      onClick={async () => {
                        if (confirm('Delete this court?')) {
                          await OwnerService.deleteCourt(court.id);
                          fetchVenues();
                        }
                      }}
                      className="text-red-500 text-sm font-medium hover:underline"
                    >
                      Delete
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
