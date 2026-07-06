import axiosInstance from './axiosInstance';

export const moduleService = {
  // --- Modules ---
  async getModules(courseId) {
    const query = courseId ? `?courseId=${courseId}` : '';
    return axiosInstance.get(`/content/modules${query}`);
  },

  async adminCreateModule(courseId, name, order) {
    return axiosInstance.post('/content/modules', { courseId, name, order: parseInt(order, 10) });
  },

  async adminUpdateModule(id, courseId, name, order) {
    return axiosInstance.put(`/content/modules/${id}`, { courseId, name, order: parseInt(order, 10) });
  },

  async adminDeleteModule(id) {
    return axiosInstance.delete(`/content/modules/${id}`);
  },

  // --- Sub-Modules / Tutorials ---
  async getSubModules(moduleId) {
    const query = moduleId ? `?moduleId=${moduleId}` : '';
    return axiosInstance.get(`/content/sub-modules${query}`);
  },

  async adminCreateSubModule(moduleId, name, order) {
    return axiosInstance.post('/content/sub-modules', { moduleId, name, order: parseInt(order, 10) });
  },

  async adminUpdateSubModule(id, moduleId, name, order) {
    return axiosInstance.put(`/content/sub-modules/${id}`, { moduleId, name, order: parseInt(order, 10) });
  },

  async adminDeleteSubModule(id) {
    return axiosInstance.delete(`/content/sub-modules/${id}`);
  },

  // --- Videos ---
  async getVideos(subModuleId) {
    const query = subModuleId ? `?subModuleId=${subModuleId}` : '';
    return axiosInstance.get(`/content/videos${query}`);
  },

  async adminCreateVideo(subModuleId, title, videoUrl, duration) {
    return axiosInstance.post('/content/videos', { subModuleId, title, videoUrl, duration });
  },

  async adminUpdateVideo(id, subModuleId, title, videoUrl, duration) {
    return axiosInstance.put(`/content/videos/${id}`, { subModuleId, title, videoUrl, duration });
  },

  async adminDeleteVideo(id) {
    return axiosInstance.delete(`/content/videos/${id}`);
  },

  // --- Assignments ---
  async getAssignments(moduleId) {
    const query = moduleId ? `?moduleId=${moduleId}` : '';
    return axiosInstance.get(`/content/assignments${query}`);
  },

  async adminCreateAssignment(moduleId, title, description, maxMarks) {
    return axiosInstance.post('/content/assignments', { moduleId, title, description, maxMarks: parseInt(maxMarks, 10) });
  },

  async adminUpdateAssignment(id, moduleId, title, description, maxMarks) {
    return axiosInstance.put(`/content/assignments/${id}`, { moduleId, title, description, maxMarks: parseInt(maxMarks, 10) });
  },

  async adminDeleteAssignment(id) {
    return axiosInstance.delete(`/content/assignments/${id}`);
  },

  // --- Final Assignments ---
  async getFinalAssignments(courseId) {
    const query = courseId ? `?courseId=${courseId}` : '';
    return axiosInstance.get(`/content/final-assignments${query}`);
  },
};

export default moduleService;
