import { useState, useEffect } from 'react';
import { OwnerService } from '../../services/owner.service';
import { Plus, X } from 'lucide-react';

export default function CourtManagement() {
  const [venues, setVenues] = useState<any[]>([]);
  const [selectedVenue, setSelectedVenue] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    venue_id: '',
    name: '',
    sport_type: '',
    price_per_hour: '',
    operating_start: '',
    operating_end: ''
  });
  
  const [maintenanceData, setMaintenanceData] = useState<{ [courtId: string]: { start: string, end: string } }>({});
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

  const handleOpenModal = () => {
    setFormData({ ...formData, venue_id: selectedVenue === 'all' ? '' : selectedVenue });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData({ venue_id: '', name: '', sport_type: '', price_per_hour: '', operating_start: '', operating_end: '' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.venue_id) return alert('Please select a venue for the court.');
    
    setIsLoading(true);
    try {
      await OwnerService.createCourt({
        ...formData,
        price_per_hour: parseFloat(formData.price_per_hour)
      });
      fetchVenues();
      handleCloseModal();
    } catch (err) {
      console.error(err);
      alert('Error creating court');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddMaintenance = async (courtId: string) => {
    const data = maintenanceData[courtId];
    if (!data || !data.start || !data.end) return alert('Please select start and end date/time');
    
    try {
      await OwnerService.addMaintenanceSlot(courtId, {
        start_datetime: data.start,
        end_datetime: data.end
      });
      fetchVenues();
      setMaintenanceData({ ...maintenanceData, [courtId]: { start: '', end: '' } });
    } catch (err) {
      console.error(err);
      alert('Error adding maintenance block');
    }
  };

  const handleRemoveMaintenance = async (courtId: string, slotId: string) => {
    if (!confirm('Remove this maintenance block?')) return;
    try {
      await OwnerService.removeMaintenanceSlot(courtId, slotId);
      fetchVenues();
    } catch (err) {
      console.error(err);
      alert('Error removing maintenance block');
    }
  };

  const venueCourts = selectedVenue === 'all'
    ? venues.flatMap(v => (v.courts || []).map((c: any) => ({ ...c, venue_name: v.name })))
    : venues.find(v => v.id === selectedVenue)?.courts?.map((c: any) => ({ ...c, venue_name: venues.find(v2 => v2.id === selectedVenue)?.name })) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-black uppercase tracking-tight text-ink">Manage Courts</h1>
          <p className="text-zinc-500">Add courts and set maintenance blocks for your venues.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          <select 
            className="w-full sm:w-auto px-4 py-2 border border-zinc-200 rounded-xl bg-white font-medium focus:outline-none focus:ring-2 focus:ring-court-500 shadow-sm" 
            value={selectedVenue} 
            onChange={e => setSelectedVenue(e.target.value)}
          >
            <option value="all">All Venues</option>
            {venues.map(v => (
              <option key={v.id} value={v.id}>{v.name}</option>
            ))}
          </select>
          <button 
            onClick={handleOpenModal}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-court-600 text-white rounded-xl font-medium hover:bg-court-700 transition-colors shadow-sm shrink-0"
          >
            <Plus className="w-5 h-5" />
            Add New Court
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {venueCourts.length === 0 ? (
          <div className="col-span-full p-12 text-center border-2 border-dashed border-zinc-200 rounded-2xl">
            <p className="text-zinc-500 mb-4">{selectedVenue === 'all' ? 'No courts added to any venue yet.' : 'No courts added to this venue yet.'}</p>
            <button onClick={handleOpenModal} className="text-court-600 font-medium hover:underline">Add your first court</button>
          </div>
        ) : (
          venueCourts.map((court: any) => (
            <div key={court.id} className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex flex-col gap-4">
              <div className="flex justify-between items-start border-b border-zinc-100 pb-4">
                <div>
                  <h3 className="text-xl font-bold text-ink flex items-center flex-wrap gap-2">
                    {court.name}
                    {selectedVenue === 'all' && <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 bg-zinc-100 px-2 py-1 rounded-md">{court.venue_name}</span>}
                  </h3>
                  <p className="text-zinc-600 text-sm mt-2 font-medium flex items-center gap-2">
                    <span className="px-2 py-1 bg-zinc-100 rounded-md text-xs uppercase">{court.sport_type}</span>
                    <span className="text-court-600 font-bold">${court.price_per_hour}/hr</span>
                  </p>
                  <p className="text-sm text-zinc-500 mt-2">Hours: <span className="font-medium text-ink">{court.operating_start} to {court.operating_end}</span></p>
                </div>
                <button 
                  onClick={async () => {
                    if (confirm(`Delete ${court.name}?`)) {
                      await OwnerService.deleteCourt(court.id);
                      fetchVenues();
                    }
                  }}
                  className="text-red-500 text-sm font-medium hover:underline px-3 py-1 bg-red-50 rounded-lg shrink-0"
                >
                  Delete
                </button>
              </div>

              {/* Maintenance Slots Section */}
              <div>
                <h4 className="font-semibold text-sm mb-3 text-zinc-800">Maintenance Blocks</h4>
                {court.maintenance_slots && court.maintenance_slots.length > 0 ? (
                  <div className="space-y-2 mb-4">
                    {court.maintenance_slots.map((slot: any) => (
                      <div key={slot.id} className="flex items-center justify-between bg-zinc-50 px-4 py-2.5 rounded-xl text-sm border border-zinc-200">
                        <span className="font-medium text-zinc-700">
                          {new Date(slot.start_datetime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })} — {new Date(slot.end_datetime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                        </span>
                        <button onClick={() => handleRemoveMaintenance(court.id, slot.id)} className="text-red-500 hover:text-red-700 font-medium ml-4">Remove</button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-zinc-500 mb-4 italic bg-zinc-50 p-3 rounded-xl border border-zinc-100">No active maintenance blocks.</p>
                )}

                <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1.5 uppercase tracking-wider">Start</label>
                      <input 
                        type="datetime-local" 
                        className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:ring-2 focus:ring-court-500 focus:outline-none"
                        value={maintenanceData[court.id]?.start || ''}
                        onChange={(e) => setMaintenanceData({...maintenanceData, [court.id]: { ...maintenanceData[court.id], start: e.target.value }})}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1.5 uppercase tracking-wider">End</label>
                      <input 
                        type="datetime-local" 
                        className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:ring-2 focus:ring-court-500 focus:outline-none"
                        value={maintenanceData[court.id]?.end || ''}
                        onChange={(e) => setMaintenanceData({...maintenanceData, [court.id]: { ...maintenanceData[court.id], end: e.target.value }})}
                      />
                    </div>
                  </div>
                  <button 
                    onClick={() => handleAddMaintenance(court.id)}
                    className="w-full px-4 py-2 bg-zinc-800 text-white rounded-lg text-sm font-medium hover:bg-black transition-colors"
                  >
                    Block Time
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
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col">
            
            <div className="flex justify-between items-center p-6 border-b border-zinc-100">
              <h2 className="text-xl font-bold uppercase tracking-tight">Add New Court</h2>
              <button onClick={handleCloseModal} className="text-zinc-400 hover:text-zinc-700 transition-colors p-2 rounded-full hover:bg-zinc-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              <form id="court-form" onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-zinc-700">Select Venue</label>
                  <select 
                    required
                    className="w-full px-4 py-2.5 border border-zinc-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-court-500" 
                    value={formData.venue_id} 
                    onChange={e => setFormData({...formData, venue_id: e.target.value})}
                  >
                    <option value="" disabled>Select a venue...</option>
                    {venues.map(v => (
                      <option key={v.id} value={v.id}>{v.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5 text-zinc-700">Court Name</label>
                  <input type="text" required className="w-full px-4 py-2.5 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-court-500" placeholder="e.g. Center Court" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-zinc-700">Sport Type</label>
                  <input type="text" required className="w-full px-4 py-2.5 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-court-500" placeholder="e.g. Tennis" value={formData.sport_type} onChange={e => setFormData({...formData, sport_type: e.target.value})} />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-zinc-700">Price Per Hour ($)</label>
                  <input type="number" step="0.01" required className="w-full px-4 py-2.5 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-court-500" placeholder="0.00" value={formData.price_per_hour} onChange={e => setFormData({...formData, price_per_hour: e.target.value})} />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1.5 text-zinc-700">Start Time</label>
                    <input type="time" required className="w-full px-4 py-2.5 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-court-500" value={formData.operating_start} onChange={e => setFormData({...formData, operating_start: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5 text-zinc-700">End Time</label>
                    <input type="time" required className="w-full px-4 py-2.5 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-court-500" value={formData.operating_end} onChange={e => setFormData({...formData, operating_end: e.target.value})} />
                  </div>
                </div>
              </form>
            </div>

            <div className="p-6 border-t border-zinc-100 flex justify-end gap-3 bg-zinc-50 rounded-b-2xl">
              <button 
                type="button" 
                onClick={handleCloseModal}
                className="px-5 py-2 bg-white border border-zinc-300 text-zinc-700 rounded-xl font-medium hover:bg-zinc-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                form="court-form"
                disabled={isLoading} 
                className="px-5 py-2 bg-court-600 text-white rounded-xl font-medium hover:bg-court-700 transition-colors shadow-sm disabled:opacity-70 flex items-center gap-2"
              >
                {isLoading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>}
                Create Court
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
