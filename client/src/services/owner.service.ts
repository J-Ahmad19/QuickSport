import axios from 'axios';

export const OwnerService = {
  // Venues
  getVenues: async () => {
    const res = await axios.get('/api/owner/venues', {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        Expires: '0',
      },
    });
    return res.data;
  },
  createVenue: async (data: any) => {
    const res = await axios.post('/api/owner/venues', data);
    return res.data;
  },
  updateVenue: async (id: string, data: any) => {
    const res = await axios.put(`/api/owner/venues/${id}`, data);
    return res.data;
  },
  deleteVenue: async (id: string) => {
    const res = await axios.delete(`/api/owner/venues/${id}`);
    return res.data;
  },

  // Courts
  createCourt: async (data: any) => {
    const res = await axios.post('/api/owner/courts', data);
    return res.data;
  },
  updateCourt: async (id: string, data: any) => {
    const res = await axios.put(`/api/owner/courts/${id}`, data);
    return res.data;
  },
  deleteCourt: async (id: string) => {
    const res = await axios.delete(`/api/owner/courts/${id}`);
    return res.data;
  },
  addMaintenanceSlot: async (courtId: string, data: { start_datetime: string; end_datetime: string }) => {
    const res = await axios.post(`/api/owner/courts/${courtId}/maintenance`, data);
    return res.data;
  },
  removeMaintenanceSlot: async (courtId: string, slotId: string) => {
    const res = await axios.delete(`/api/owner/courts/${courtId}/maintenance/${slotId}`);
    return res.data;
  },

  // Dashboard & Bookings
  getDashboard: async () => {
    const res = await axios.get('/api/owner/dashboard');
    return res.data;
  },
  getBookings: async (status?: string) => {
    const url = status && status !== 'ALL' ? `/api/owner/bookings?status=${status}` : '/api/owner/bookings';
    const res = await axios.get(url);
    return res.data;
  }
};
