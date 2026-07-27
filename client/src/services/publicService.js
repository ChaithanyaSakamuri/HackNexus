import axiosClient from '../api/axiosClient';

const publicService = {
  getPublicStats: async () => axiosClient.get('/dashboards/public-stats')
};

export default publicService;
