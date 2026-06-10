cd /**
 * LMS API Client
 * Integrates with the backend API at https://brillon-tasks-1.onrender.com/api/v1
 */

const API_BASE_URL = localStorage.getItem('lms_api_url') || 
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
    ? 'http://localhost:5000/api/v1' 
    : 'https://brillon-tasks-1.onrender.com/api/v1');

const API = {
  // --- Helper Methods ---
  getToken() {
    return localStorage.getItem('lms_token');
  },

  setToken(token, role) {
    localStorage.setItem('lms_token', token);
    localStorage.setItem('lms_role', role);
  },

  clearToken() {
    localStorage.removeItem('lms_token');
    localStorage.removeItem('lms_role');
  },

  getRole() {
    return localStorage.getItem('lms_role');
  },

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    // Set headers
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);
      let data = {};
      
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        data = { success: response.ok, message: text };
      }

      if (!response.ok) {
        if (response.status === 401) {
          // If a stored token exists, clear it and redirect to the login screen
          if (this.getToken()) {
            this.clearToken();
            if (window.LMS_STATE) {
              window.LMS_STATE.setState('user', null);
              window.LMS_STATE.setState('activeView', 'auth');
              window.LMS_STATE.showNotification('Session expired. Please sign in again.', 'warning');
            }
          }
        }
        throw new Error(data.error || data.message || `Request failed with status ${response.status}`);
      }

      // Automatically unwrap standard response data envelope
      if (data && data.success && data.hasOwnProperty('data')) {
        return data.data;
      }

      return data;
    } catch (error) {
      console.error(`API Error on ${endpoint}:`, error);
      throw error;
    }
  },

  // --- Auth & Admin Routes ---
  async adminLogin(email, password) {
    const data = await this.request('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (data.token) {
      this.setToken(data.token, 'admin');
    }
    return data;
  },

  async adminCreateUser(name, email) {
    return this.request('/admin/create-user', {
      method: 'POST',
      body: JSON.stringify({ name, email }),
    });
  },

  async adminGetUsers() {
    return this.request('/admin/users', { method: 'GET' });
  },

  // --- Event Management (Admin Only) ---
  async adminCreateEvent(title, description, date, location) {
    return this.request('/admin/events', {
      method: 'POST',
      body: JSON.stringify({ title, description, date, location }),
    });
  },

  async adminUpdateEvent(id, title, description, date, location) {
    return this.request(`/admin/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ title, description, date, location }),
    });
  },

  async adminDeleteEvent(id) {
    return this.request(`/admin/events/${id}`, { method: 'DELETE' });
  },

  async adminGetEventRegistrations() {
    return this.request('/admin/registrations', { method: 'GET' });
  },

  // --- User Routes & Event Registrations ---
  async userLogin(email, password) {
    const data = await this.request('/user/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    // Check if the response matches token directly or inside object
    const token = typeof data === 'string' ? data : data.token;
    if (token) {
      this.setToken(token, 'user');
    }
    return data;
  },

  async userChangePassword(newPassword) {
    return this.request('/user/change-password', {
      method: 'PUT',
      body: JSON.stringify({ newPassword }),
    });
  },

  async userVerifyEmail(token) {
    return this.request(`/user/verify-email/${token}`, { method: 'GET' });
  },

  async userGetEvents() {
    return this.request('/user/events', { method: 'GET' });
  },

  async userRegisterEvent(eventId) {
    return this.request(`/user/events/register/${eventId}`, { method: 'POST' });
  },

  async userGetMyEvents() {
    return this.request('/user/my-events', { method: 'GET' });
  },

  // --- Course Hierarchy ---
  async getDepartments() {
    return this.request('/hierarchy/departments', { method: 'GET' });
  },

  async adminCreateDepartment(name, description) {
    return this.request('/hierarchy/departments', {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    });
  },

  async adminUpdateDepartment(id, name, description) {
    return this.request(`/hierarchy/departments/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name, description }),
    });
  },

  async adminDeleteDepartment(id) {
    return this.request(`/hierarchy/departments/${id}`, { method: 'DELETE' });
  },

  async getCategories(departmentId) {
    const query = departmentId ? `?departmentId=${departmentId}` : '';
    return this.request(`/hierarchy/categories${query}`, { method: 'GET' });
  },

  async adminCreateCategory(departmentId, name, description) {
    return this.request('/hierarchy/categories', {
      method: 'POST',
      body: JSON.stringify({ departmentId, name, description }),
    });
  },

  async adminUpdateCategory(id, departmentId, name, description) {
    return this.request(`/hierarchy/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ departmentId, name, description }),
    });
  },

  async adminDeleteCategory(id) {
    return this.request(`/hierarchy/categories/${id}`, { method: 'DELETE' });
  },

  async getDomains(categoryId) {
    const query = categoryId ? `?categoryId=${categoryId}` : '';
    return this.request(`/hierarchy/domains${query}`, { method: 'GET' });
  },

  async adminCreateDomain(categoryId, name, description) {
    return this.request('/hierarchy/domains', {
      method: 'POST',
      body: JSON.stringify({ categoryId, name, description }),
    });
  },

  async adminUpdateDomain(id, categoryId, name, description) {
    return this.request(`/hierarchy/domains/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ categoryId, name, description }),
    });
  },

  async adminDeleteDomain(id) {
    return this.request(`/hierarchy/domains/${id}`, { method: 'DELETE' });
  },

  async getTracks(domainId) {
    const query = domainId ? `?domainId=${domainId}` : '';
    return this.request(`/hierarchy/tracks${query}`, { method: 'GET' });
  },

  async adminCreateTrack(domainId, name, description) {
    return this.request('/hierarchy/tracks', {
      method: 'POST',
      body: JSON.stringify({ domainId, name, description }),
    });
  },

  async adminUpdateTrack(id, domainId, name, description) {
    return this.request(`/hierarchy/tracks/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ domainId, name, description }),
    });
  },

  async adminDeleteTrack(id) {
    return this.request(`/hierarchy/tracks/${id}`, { method: 'DELETE' });
  },

  // --- Course Content ---
  async getCourses(trackId) {
    const query = trackId ? `?trackId=${trackId}` : '';
    return this.request(`/content/courses${query}`, { method: 'GET' });
  },

  async adminCreateCourse(trackId, name, description, duration, instructor, status = 'Active') {
    return this.request('/content/courses', {
      method: 'POST',
      body: JSON.stringify({ trackId, name, description, duration, instructor, status }),
    });
  },

  async adminUpdateCourse(id, trackId, name, description, duration, instructor, status = 'Active') {
    return this.request(`/content/courses/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ trackId, name, description, duration, instructor, status }),
    });
  },

  async adminDeleteCourse(id) {
    return this.request(`/content/courses/${id}`, { method: 'DELETE' });
  },

  async getModules(courseId) {
    const query = courseId ? `?courseId=${courseId}` : '';
    return this.request(`/content/modules${query}`, { method: 'GET' });
  },

  async adminCreateModule(courseId, name, order) {
    return this.request('/content/modules', {
      method: 'POST',
      body: JSON.stringify({ courseId, name, order: parseInt(order, 10) }),
    });
  },

  async adminUpdateModule(id, courseId, name, order) {
    return this.request(`/content/modules/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ courseId, name, order: parseInt(order, 10) }),
    });
  },

  async adminDeleteModule(id) {
    return this.request(`/content/modules/${id}`, { method: 'DELETE' });
  },

  async getSubModules(moduleId) {
    const query = moduleId ? `?moduleId=${moduleId}` : '';
    return this.request(`/content/sub-modules${query}`, { method: 'GET' });
  },

  async adminCreateSubModule(moduleId, name, order) {
    return this.request('/content/sub-modules', {
      method: 'POST',
      body: JSON.stringify({ moduleId, name, order: parseInt(order, 10) }),
    });
  },

  async adminUpdateSubModule(id, moduleId, name, order) {
    return this.request(`/content/sub-modules/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ moduleId, name, order: parseInt(order, 10) }),
    });
  },

  async adminDeleteSubModule(id) {
    return this.request(`/content/sub-modules/${id}`, { method: 'DELETE' });
  },

  async getVideos(subModuleId) {
    const query = subModuleId ? `?subModuleId=${subModuleId}` : '';
    return this.request(`/content/videos${query}`, { method: 'GET' });
  },

  async adminCreateVideo(subModuleId, title, videoUrl, duration) {
    return this.request('/content/videos', {
      method: 'POST',
      body: JSON.stringify({ subModuleId, title, videoUrl, duration }),
    });
  },

  async adminUpdateVideo(id, subModuleId, title, videoUrl, duration) {
    return this.request(`/content/videos/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ subModuleId, title, videoUrl, duration }),
    });
  },

  async adminDeleteVideo(id) {
    return this.request(`/content/videos/${id}`, { method: 'DELETE' });
  },

  async getAssignments(moduleId) {
    const query = moduleId ? `?moduleId=${moduleId}` : '';
    return this.request(`/content/assignments${query}`, { method: 'GET' });
  },

  async getFinalAssignments(courseId) {
    const query = courseId ? `?courseId=${courseId}` : '';
    return this.request(`/content/final-assignments${query}`, { method: 'GET' });
  },

  async adminCreateAssignment(moduleId, title, description, maxMarks) {
    return this.request('/content/assignments', {
      method: 'POST',
      body: JSON.stringify({ moduleId, title, description, maxMarks: parseInt(maxMarks, 10) }),
    });
  },

  async adminUpdateAssignment(id, moduleId, title, description, maxMarks) {
    return this.request(`/content/assignments/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ moduleId, title, description, maxMarks: parseInt(maxMarks, 10) }),
    });
  },

  async adminDeleteAssignment(id) {
    return this.request(`/content/assignments/${id}`, { method: 'DELETE' });
  },

  // --- Enrollments ---
  async enrollInCourse(courseId) {
    return this.request('/enrollments', {
      method: 'POST',
      body: JSON.stringify({ courseId }),
    });
  },

  async getMyEnrollments() {
    return this.request('/enrollments/me', { method: 'GET' });
  },

  async updateEnrollmentProgress(enrollmentId, subModuleId) {
    return this.request(`/enrollments/${enrollmentId}/progress`, {
      method: 'PUT',
      body: JSON.stringify({ subModuleId }),
    });
  },

  async cancelEnrollment(enrollmentId) {
    return this.request(`/enrollments/${enrollmentId}/cancel`, { method: 'PUT' });
  },

  async adminGetCourseEnrollments(courseId) {
    return this.request(`/enrollments/course/${courseId}`, { method: 'GET' });
  },

  // --- Certificates ---
  async generateCertificate(courseId) {
    return this.request('/certificates/generate', {
      method: 'POST',
      body: JSON.stringify({ courseId }),
    });
  },

  async getMyCertificates() {
    return this.request('/certificates/me', { method: 'GET' });
  },
};

window.LMS_API = API;
