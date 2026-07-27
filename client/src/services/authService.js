import axiosClient from '../api/axiosClient';

const authService = {
  updateProfile: async (data) => axiosClient.put('/auth/profile', data),
  updatePassword: async (data) => axiosClient.put('/auth/password', data),
};

export default authService;
