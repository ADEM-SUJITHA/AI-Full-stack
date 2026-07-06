import axiosInstance from './axiosInstance';

export const chatbotService = {
  async sendMessage(message) {
    return axiosInstance.post('/helper/chat', { message });
  },
};

export default chatbotService;
