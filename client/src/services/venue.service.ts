import axios from 'axios';

export interface VenueSearchParams {
  search?: string;
  sport?: string;
  venueType?: string;
  minPrice?: string;
  maxPrice?: string;
  minRating?: string;
  page?: number;
  limit?: number;
}

export const VenueService = {
  getVenues: async (params?: VenueSearchParams) => {
    // Construct query string
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          query.append(key, value.toString());
        }
      });
    }
    
    const response = await axios.get(`/api/venues?${query.toString()}`);
    return response.data;
  },

  getVenueById: async (id: string) => {
    const response = await axios.get(`/api/venues/${id}`);
    return response.data;
  },

  getVenueSlots: async (id: string, date: string) => {
    const response = await axios.get(`/api/venues/${id}/slots?date=${date}`);
    return response.data;
  }
};
