import axiosClient from '../api/axiosClient';

/**
 * Service managing individual hackathon registration operations
 */
const registrationService = {
  /**
   * Register individually for a hackathon
   * @param {string} hackathonId 
   */
  register: async (hackathonId) => {
    return await axiosClient.post('/registrations', { hackathonId });
  },

  /**
   * Cancel an active registration before deadline
   * @param {string} registrationId 
   */
  cancel: async (registrationId) => {
    return await axiosClient.post(`/registrations/${registrationId}/cancel`);
  },

  /**
   * Get all registrations for a specific hackathon (Organizer/Admin)
   * @param {string} hackathonId 
   */
  getRegistrations: async (hackathonId) => {
    return await axiosClient.get(`/registrations/hackathon/${hackathonId}`);
  },

  /**
   * Approve or Reject registration status (Organizer/Admin)
   * @param {string} registrationId 
   * @param {Object} data - { status: 'Approved' | 'Rejected', rejectionReason?: string }
   */
  updateStatus: async (registrationId, data) => {
    return await axiosClient.put(`/registrations/${registrationId}/status`, data);
  }
};

export default registrationService;
