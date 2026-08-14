import { useState, useEffect } from 'react';
import { AdminService } from '../../services/admin.service';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function Approvals() {
  const [pendingVenues, setPendingVenues] = useState<any[]>([]);
  const [rejectionComments, setRejectionComments] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    try {
      const data = await AdminService.getPendingVenues();
      setPendingVenues(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await AdminService.approveVenue(id);
      fetchPending();
    } catch (err) {
      console.error(err);
      alert('Failed to approve venue');
    }
  };

  const handleReject = async (id: string) => {
    try {
      const comment = rejectionComments[id] || 'Does not meet guidelines.';
      await AdminService.rejectVenue(id, comment);
      fetchPending();
    } catch (err) {
      console.error(err);
      alert('Failed to reject venue');
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-12">
        <h1 className="text-3xl font-display font-bold tracking-tight mb-8 uppercase">Facility Approvals</h1>

        {pendingVenues.length === 0 ? (
          <p className="text-zinc-500 bg-white p-6 rounded-xl border border-zinc-200">No pending facilities to approve.</p>
        ) : (
          <div className="space-y-6">
            {pendingVenues.map(venue => (
              <div key={venue.id} className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm flex flex-col md:flex-row gap-6">
                {venue.photos && venue.photos.length > 0 && (
                  <img src={venue.photos[0].photo_url} alt={venue.name} className="w-full md:w-48 h-48 object-cover rounded-lg" />
                )}
                
                <div className="flex-1">
                  <h3 className="text-xl font-bold">{venue.name}</h3>
                  <p className="text-zinc-600 text-sm mb-2">{venue.address}</p>
                  <p className="text-sm mb-2"><strong>Owner:</strong> {venue.owner_name} ({venue.owner_email})</p>
                  <p className="text-sm mb-4"><strong>Description:</strong> {venue.description}</p>
                  
                  <div className="mt-4 pt-4 border-t border-zinc-100 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                    <button 
                      onClick={() => handleApprove(venue.id)}
                      className="px-6 py-2 bg-green-600 text-white rounded font-medium hover:bg-green-700 w-full sm:w-auto"
                    >
                      Approve
                    </button>
                    
                    <div className="flex w-full sm:w-auto gap-2">
                      <input 
                        type="text" 
                        placeholder="Rejection reason..." 
                        className="px-3 py-2 border rounded flex-1 text-sm"
                        value={rejectionComments[venue.id] || ''}
                        onChange={(e) => setRejectionComments({...rejectionComments, [venue.id]: e.target.value})}
                      />
                      <button 
                        onClick={() => handleReject(venue.id)}
                        className="px-6 py-2 bg-red-600 text-white rounded font-medium hover:bg-red-700"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
