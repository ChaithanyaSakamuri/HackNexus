import axiosClient from '../api/axiosClient';

const userService = {
  getUsers: async (params) => axiosClient.get('/users', { params }),
  getUserById: async (id) => axiosClient.get(`/users/${id}`),
  updateUser: async (id, data) => axiosClient.put(`/users/${id}`, data),
  deleteUser: async (id) => axiosClient.delete(`/users/${id}`),
  toggleBlock: async (id) => axiosClient.patch(`/users/${id}/block`),
};

export default userService;
