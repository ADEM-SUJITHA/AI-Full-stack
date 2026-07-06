import axiosInstance from './axiosInstance';

export const courseService = {
  // --- Departments ---
  async getDepartments() {
    return axiosInstance.get('/hierarchy/departments');
  },

  async adminCreateDepartment(name, description) {
    return axiosInstance.post('/hierarchy/departments', { name, description });
  },

  async adminUpdateDepartment(id, name, description) {
    return axiosInstance.put(`/hierarchy/departments/${id}`, { name, description });
  },

  async adminDeleteDepartment(id) {
    return axiosInstance.delete(`/hierarchy/departments/${id}`);
  },

  // --- Categories ---
  async getCategories(departmentId) {
    const query = departmentId ? `?departmentId=${departmentId}` : '';
    return axiosInstance.get(`/hierarchy/categories${query}`);
  },

  async adminCreateCategory(departmentId, name, description) {
    return axiosInstance.post('/hierarchy/categories', { departmentId, name, description });
  },

  async adminUpdateCategory(id, departmentId, name, description) {
    return axiosInstance.put(`/hierarchy/categories/${id}`, { departmentId, name, description });
  },

  async adminDeleteCategory(id) {
    return axiosInstance.delete(`/hierarchy/categories/${id}`);
  },

  // --- Domains ---
  async getDomains(categoryId) {
    const query = categoryId ? `?categoryId=${categoryId}` : '';
    return axiosInstance.get(`/hierarchy/domains${query}`);
  },

  async adminCreateDomain(categoryId, name, description) {
    return axiosInstance.post('/hierarchy/domains', { categoryId, name, description });
  },

  async adminUpdateDomain(id, categoryId, name, description) {
    return axiosInstance.put(`/hierarchy/domains/${id}`, { categoryId, name, description });
  },

  async adminDeleteDomain(id) {
    return axiosInstance.delete(`/hierarchy/domains/${id}`);
  },

  // --- Tracks ---
  async getTracks(domainId) {
    const query = domainId ? `?domainId=${domainId}` : '';
    return axiosInstance.get(`/hierarchy/tracks${query}`);
  },

  async adminCreateTrack(domainId, name, description) {
    return axiosInstance.post('/hierarchy/tracks', { domainId, name, description });
  },

  async adminUpdateTrack(id, domainId, name, description) {
    return axiosInstance.put(`/hierarchy/tracks/${id}`, { domainId, name, description });
  },

  async adminDeleteTrack(id) {
    return axiosInstance.delete(`/hierarchy/tracks/${id}`);
  },

  // --- Courses ---
  async getCourses(trackId) {
    const query = trackId ? `?trackId=${trackId}` : '';
    return axiosInstance.get(`/content/courses${query}`);
  },

  async adminCreateCourse(trackId, name, description, duration, instructor, status = 'Active') {
    return axiosInstance.post('/content/courses', { trackId, name, description, duration, instructor, status });
  },

  async adminUpdateCourse(id, trackId, name, description, duration, instructor, status = 'Active') {
    return axiosInstance.put(`/content/courses/${id}`, { trackId, name, description, duration, instructor, status });
  },

  async adminDeleteCourse(id) {
    return axiosInstance.delete(`/content/courses/${id}`);
  },

  async adminGenerateCourse(courseName, domainId) {
    return axiosInstance.post('/ai/generate-course', { courseName, domainId });
  },
};

export default courseService;
