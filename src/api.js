/**
 * SkillSphere LMS API Client
 * Integrates with the backend API via Axios services
 */

import axiosInstance from './services/axiosInstance';
import authService from './services/authService';
import courseService from './services/courseService';
import moduleService from './services/moduleService';
import chatbotService from './services/chatbotService';
import noteService from './services/noteService';

const API = {
  // --- Helper Methods ---
  getToken() {
    return sessionStorage.getItem('lms_token');
  },

  setToken(token, role) {
    sessionStorage.setItem('lms_token', token);
    sessionStorage.setItem('lms_role', role);
  },

  clearToken() {
    sessionStorage.removeItem('lms_token');
    sessionStorage.removeItem('lms_role');
  },

  getRole() {
    return sessionStorage.getItem('lms_role');
  },

  async request(endpoint, options = {}) {
    const method = (options.method || 'GET').toLowerCase();
    const config = {
      url: endpoint,
      method,
      headers: options.headers,
    };
    if (options.body) {
      config.data = typeof options.body === 'string' ? JSON.parse(options.body) : options.body;
    }
    return axiosInstance(config);
  },

  // --- Auth & Admin Routes ---
  async adminLogin(email, password) {
    return authService.adminLogin(email, password);
  },

  async adminCreateUser(name, email, registerNumber) {
    return axiosInstance.post('/admin/users', { name, email, registerNumber });
  },

  async adminUpdateUser(id, name, registerNumber) {
    return axiosInstance.put(`/admin/users/${id}`, { name, registerNumber });
  },

  async adminGetUsers() {
    return axiosInstance.get('/admin/users');
  },

  // --- Event Management (Admin Only) ---
  async adminCreateEvent(title, description, date, location) {
    return axiosInstance.post('/admin/events', { title, description, date, location });
  },

  async adminUpdateEvent(id, title, description, date, location) {
    return axiosInstance.put(`/admin/events/${id}`, { title, description, date, location });
  },

  async adminDeleteEvent(id) {
    return axiosInstance.delete(`/admin/events/${id}`);
  },

  async adminGetEventRegistrations() {
    return axiosInstance.get('/admin/registrations');
  },

  // --- User Routes & Event Registrations ---
  async userLogin(email, password) {
    return authService.login(email, password);
  },

  async userChangePassword(newPassword) {
    return authService.changePassword(newPassword);
  },

  async userVerifyEmail(token) {
    return authService.verifyEmail(token);
  },

  async userGetEvents() {
    return axiosInstance.get('/user/events');
  },

  async userRegisterEvent(eventId) {
    return axiosInstance.post(`/user/events/register/${eventId}`);
  },

  async userGetMyEvents() {
    return axiosInstance.get('/user/my-events');
  },

  // --- Course Hierarchy ---
  async getDepartments() {
    return courseService.getDepartments();
  },

  async adminCreateDepartment(name, description) {
    return courseService.adminCreateDepartment(name, description);
  },

  async adminUpdateDepartment(id, name, description) {
    return courseService.adminUpdateDepartment(id, name, description);
  },

  async adminDeleteDepartment(id) {
    return courseService.adminDeleteDepartment(id);
  },

  async getCategories(departmentId) {
    return courseService.getCategories(departmentId);
  },

  async adminCreateCategory(departmentId, name, description) {
    return courseService.adminCreateCategory(departmentId, name, description);
  },

  async adminUpdateCategory(id, departmentId, name, description) {
    return courseService.adminUpdateCategory(id, departmentId, name, description);
  },

  async adminDeleteCategory(id) {
    return courseService.adminDeleteCategory(id);
  },

  async getDomains(categoryId) {
    return courseService.getDomains(categoryId);
  },

  async adminCreateDomain(categoryId, name, description) {
    return courseService.adminCreateDomain(categoryId, name, description);
  },

  async adminUpdateDomain(id, categoryId, name, description) {
    return courseService.adminUpdateDomain(id, categoryId, name, description);
  },

  async adminDeleteDomain(id) {
    return courseService.adminDeleteDomain(id);
  },

  async getTracks(domainId) {
    return courseService.getTracks(domainId);
  },

  async adminCreateTrack(domainId, name, description) {
    return courseService.adminCreateTrack(domainId, name, description);
  },

  async adminUpdateTrack(id, domainId, name, description) {
    return courseService.adminUpdateTrack(id, domainId, name, description);
  },

  async adminDeleteTrack(id) {
    return courseService.adminDeleteTrack(id);
  },

  // --- Course Content ---
  async getCourses(parentId) {
    const isLocal = localStorage.getItem('lms_api_env') === 'local';
    let query = '';
    if (parentId) {
      if (typeof parentId === 'object') {
        const keys = Object.keys(parentId);
        query = '?' + keys.map(k => `${k}=${parentId[k]}`).join('&');
      } else {
        const paramName = isLocal ? 'trackId' : 'domainId';
        query = `?${paramName}=${parentId}`;
      }
    }
    return axiosInstance.get(`/content/courses${query}`);
  },

  async adminCreateCourse(trackId, name, description, duration, instructor, status = 'Active') {
    return courseService.adminCreateCourse(trackId, name, description, duration, instructor, status);
  },

  async adminUpdateCourse(id, trackId, name, description, duration, instructor, status = 'Active') {
    return courseService.adminUpdateCourse(id, trackId, name, description, duration, instructor, status);
  },

  async adminDeleteCourse(id) {
    return courseService.adminDeleteCourse(id);
  },

  async adminGenerateCourse(courseName, domainId) {
    return courseService.adminGenerateCourse(courseName, domainId);
  },

  async getModules(courseId) {
    return moduleService.getModules(courseId);
  },

  async adminCreateModule(courseId, name, order) {
    return moduleService.adminCreateModule(courseId, name, order);
  },

  async adminUpdateModule(id, courseId, name, order) {
    return moduleService.adminUpdateModule(id, courseId, name, order);
  },

  async adminDeleteModule(id) {
    return moduleService.adminDeleteModule(id);
  },

  async getSubModules(moduleId) {
    return moduleService.getSubModules(moduleId);
  },

  async adminCreateSubModule(moduleId, name, order) {
    return moduleService.adminCreateSubModule(moduleId, name, order);
  },

  async adminUpdateSubModule(id, moduleId, name, order) {
    return moduleService.adminUpdateSubModule(id, moduleId, name, order);
  },

  async adminDeleteSubModule(id) {
    return moduleService.adminDeleteSubModule(id);
  },

  async getVideos(subModuleId) {
    return moduleService.getVideos(subModuleId);
  },

  async adminCreateVideo(subModuleId, title, videoUrl, duration) {
    return moduleService.adminCreateVideo(subModuleId, title, videoUrl, duration);
  },

  async adminUpdateVideo(id, subModuleId, title, videoUrl, duration) {
    return moduleService.adminUpdateVideo(id, subModuleId, title, videoUrl, duration);
  },

  async adminDeleteVideo(id) {
    return moduleService.adminDeleteVideo(id);
  },

  async getAssignments(moduleId) {
    return moduleService.getAssignments(moduleId);
  },

  async getFinalAssignments(courseId) {
    return moduleService.getFinalAssignments(courseId);
  },

  async adminCreateAssignment(moduleId, title, description, maxMarks) {
    return moduleService.adminCreateAssignment(moduleId, title, description, maxMarks);
  },

  async adminUpdateAssignment(id, moduleId, title, description, maxMarks) {
    return moduleService.adminUpdateAssignment(id, moduleId, title, description, maxMarks);
  },

  async adminDeleteAssignment(id) {
    return moduleService.adminDeleteAssignment(id);
  },

  // --- Enrollments ---
  async enrollInCourse(courseId) {
    return axiosInstance.post('/enrollments', { courseId });
  },

  async getMyEnrollments() {
    return axiosInstance.get('/enrollments/me');
  },

  async updateEnrollmentProgress(enrollmentId, subModuleId) {
    return axiosInstance.put(`/enrollments/${enrollmentId}/progress`, { subModuleId });
  },

  async cancelEnrollment(enrollmentId) {
    return axiosInstance.put(`/enrollments/${enrollmentId}/cancel`);
  },

  async completeEnrollment(enrollmentId) {
    return axiosInstance.put(`/enrollments/${enrollmentId}/complete`);
  },

  async adminGetCourseEnrollments(courseId) {
    return axiosInstance.get(`/enrollments/course/${courseId}`);
  },

  // --- Certificates ---
  async generateCertificate(courseId) {
    return axiosInstance.post('/certificates/generate', { courseId });
  },

  async getMyCertificates() {
    return axiosInstance.get('/certificates/me');
  },

  // --- Notes & Doubts ---
  async createNote(courseId, videoId, text) {
    return noteService.createNote(courseId, videoId, text);
  },

  async getNotesForCourse(courseId) {
    return noteService.getNotesForCourse(courseId);
  },
};

export default API;
