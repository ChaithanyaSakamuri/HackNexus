import axiosClient from '../api/axiosClient';

/**
 * Service managing all communication with project submission endpoints.
 */
const submissionService = {
  /**
   * Submit a new project on behalf of the participant's team (multipart form-data)
   * @param {FormData} formData - Contains hackathonId, projectTitle, projectDescription, githubLink, and optional demoVideoLink, liveDemoLink, and file (the project attachment)
   */
  createSubmission: async (formData) => {
    return await axiosClient.post('/submissions', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  /**
   * Get submission detail sheets for the requester's team
   * @param {string} hackathonId 
   */
  getMyTeamSubmission: async (hackathonId) => {
    return await axiosClient.get(`/submissions/my-team/${hackathonId}`);
  },

  /**
   * Get detailed specs of a submission by its ID
   * @param {string} id 
   */
  getSubmissionById: async (id) => {
    return await axiosClient.get(`/submissions/${id}`);
  },

  /**
   * Get all submissions list for a hackathon event (Organizer, Judges, Admin)
   * @param {string} hackathonId 
   */
  getHackathonSubmissions: async (hackathonId) => {
    return await axiosClient.get(`/submissions/hackathon/${hackathonId}`);
  },

  /**
   * Update an existing submission
   * @param {string} id 
   * @param {FormData} formData 
   */
  updateSubmission: async (id, formData) => {
    return await axiosClient.put(`/submissions/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }
};

export default submissionService;
