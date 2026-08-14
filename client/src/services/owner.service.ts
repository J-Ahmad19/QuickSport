import axios from 'axios';

export const OwnerService = {
  // Venues
  getVenues: async () => {
    const res = await axios.get('/api/owner/venues');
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
  }
};
