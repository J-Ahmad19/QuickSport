import axios from 'axios';

export const AdminService = {
  getPendingVenues: async () => {
    const res = await axios.get('/api/admin/venues/pending');
    return res.data;
  },
  approveVenue: async (id: string) => {
    const res = await axios.put(`/api/admin/venues/${id}/approve`);
    return res.data;
  },
  rejectVenue: async (id: string, comments: string) => {
    const res = await axios.put(`/api/admin/venues/${id}/reject`, { comments });
    return res.data;
  }
};
