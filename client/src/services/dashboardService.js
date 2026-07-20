import axiosClient from '../api/axiosClient';

/**
 * Service managing role-specific analytical queries.
 */
const dashboardService = {
  /**
   * Fetch admin stats summary (Admin only)
   */
  getAdminDashboard: async () => {
    return await axiosClient.get('/dashboards/admin');
  },

  /**
   * Fetch organizer stats summary (Organizer only)
   */
  getOrganizerDashboard: async () => {
    return await axiosClient.get('/dashboards/organizer');
  },

  /**
   * Fetch participant registered hackathons, teams, and invites (Participant only)
   */
  getParticipantDashboard: async () => {
    return await axiosClient.get('/dashboards/participant');
  },

  /**
   * Fetch judge assignments and submissions checklist (Judge only)
   */
  getJudgeDashboard: async () => {
    return await axiosClient.get('/dashboards/judge');
  }
};

export default dashboardService;
