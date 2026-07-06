import axiosInstance from './axiosInstance';

export const authService = {
  async login(email, password) {
    const data = await axiosInstance.post('/user/login', { email, password });
    const token = typeof data === 'string' ? data : data.token;
    if (token) {
      sessionStorage.setItem('lms_token', token);
      sessionStorage.setItem('lms_role', 'user');
    }
    return data;
  },

  async adminLogin(email, password) {
    const data = await axiosInstance.post('/admin/login', { email, password });
    if (data.token) {
      sessionStorage.setItem('lms_token', data.token);
      sessionStorage.setItem('lms_role', 'admin');
    }
    return data;
  },

  async changePassword(newPassword) {
    return axiosInstance.put('/user/change-password', { newPassword });
  },

  async verifyEmail(token) {
    return axiosInstance.get(`/user/verify-email/${token}`);
  },
};

export default authService;
