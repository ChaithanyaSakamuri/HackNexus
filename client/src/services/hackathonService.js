import axiosClient from '../api/axiosClient';

/**
 * Service managing all communication with the Backend Hackathon endpoints
 */
const hackathonService = {
  /**
   * Retrieves a list of hackathons with pagination and filters
   * @param {Object} params - Query filters like { page, limit, q, mode, theme, status, featured, timeline }
   */
  getHackathons: async (params = {}) => {
    return await axiosClient.get('/hackathons', { params });
  },

  /**
   * Fetches detailed data for a specific hackathon by its unique URL slug
   * @param {string} slug 
   */
  getHackathonBySlug: async (slug) => {
    return await axiosClient.get(`/hackathons/${slug}`);
  },

  /**
   * Submits form details to create a new hackathon
   * @param {Object} hackathonData 
   */
  createHackathon: async (hackathonData) => {
    return await axiosClient.post('/hackathons', hackathonData);
  },

  /**
   * Updates an existing hackathon details
   * @param {string} id - Hackathon document database ID
   * @param {Object} hackathonData 
   */
  updateHackathon: async (id, hackathonData) => {
    return await axiosClient.put(`/hackathons/${id}`, hackathonData);
  },

  /**
   * Deletes a hackathon document from the database
   * @param {string} id - Hackathon document database ID
   */
  deleteHackathon: async (id) => {
    return await axiosClient.delete(`/hackathons/${id}`);
  }
};

export default hackathonService;
