import axiosClient from '../api/axiosClient';

/**
 * Service managing project evaluations and leaderboard querying.
 */
const evaluationService = {
  /**
   * Submit evaluation scores and feedback for a project (Judge only)
   * @param {Object} data - { submissionId, scores: [{ criteriaName, score }], feedback }
   */
  submitEvaluation: async (data) => {
    return await axiosClient.post('/evaluations', data);
  },

  /**
   * Get detailed evaluations for a submission (Organizer/Judge/Admin)
   * @param {string} submissionId 
   */
  getSubmissionEvaluations: async (submissionId) => {
    return await axiosClient.get(`/evaluations/submission/${submissionId}`);
  },

  /**
   * Fetch leaderboard rankings for a hackathon
   * @param {string} hackathonId 
   */
  getLeaderboard: async (hackathonId) => {
    return await axiosClient.get(`/evaluations/hackathon/${hackathonId}/leaderboard`);
  }
};

export default evaluationService;
