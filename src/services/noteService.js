import axiosInstance from './axiosInstance';

export const noteService = {
  async createNote(courseId, videoId, text) {
    return axiosInstance.post('/notes', { courseId, videoId, text });
  },

  async getNotesForCourse(courseId) {
    return axiosInstance.get(`/notes/course/${courseId}`);
  },
};

export default noteService;
