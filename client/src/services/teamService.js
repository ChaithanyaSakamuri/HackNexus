import axiosClient from '../api/axiosClient';

/**
 * Service managing all team-related collaboration and invitation workflows
 */
const teamService = {
  /**
   * Create a new team workspace for a hackathon
   * @param {Object} data - { name, hackathonId }
   */
  createTeam: async (data) => {
    return await axiosClient.post('/teams', data);
  },

  /**
   * Invite a participant by email to join the team
   * @param {Object} data - { email, hackathonId }
   */
  inviteMember: async (data) => {
    return await axiosClient.post('/teams/invite', data);
  },

  /**
   * Accept team invitation using secure token
   * @param {string} token 
   */
  acceptInvitation: async (token) => {
    return await axiosClient.post(`/teams/invitations/${token}/accept`);
  },

  /**
   * Decline team invitation using secure token
   * @param {string} token 
   */
  rejectInvitation: async (token) => {
    return await axiosClient.post(`/teams/invitations/${token}/reject`);
  },

  /**
   * Leave the active team
   * @param {string} teamId 
   */
  leaveTeam: async (teamId) => {
    return await axiosClient.post(`/teams/${teamId}/leave`);
  },

  /**
   * Remove a member from the team (Leader only)
   * @param {string} teamId 
   * @param {string} memberId 
   */
  removeMember: async (teamId, memberId) => {
    return await axiosClient.post(`/teams/${teamId}/remove-member`, { memberId });
  },

  /**
   * Transfer leadership role to another member (Leader only)
   * @param {string} teamId 
   * @param {string} memberId 
   */
  transferLeadership: async (teamId, memberId) => {
    return await axiosClient.post(`/teams/${teamId}/transfer-leadership`, { memberId });
  },

  /**
   * Disband and delete the team (Leader only)
   * @param {string} teamId 
   */
  deleteTeam: async (teamId) => {
    return await axiosClient.delete(`/teams/${teamId}`);
  }
};

export default teamService;
