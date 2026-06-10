/**
 * LMS State Management
 * Holds client-side states and provides custom event triggers for reactive rendering
 */

const LMS_STATE = {
  // --- States ---
  user: null, // Current user info { email, role, token }
  activeView: 'auth', // 'auth', 'user-dashboard', 'user-courses', 'user-course-player', 'user-events', 'user-certificates', 'admin-dashboard', 'admin-users', 'admin-hierarchy', 'admin-events'
  loading: false,
  notifications: [],
  selectedCourse: null, // Course selected for detailed view or playing
  selectedEnrollment: null, // Active enrollment detail in player
  selectedHierarchy: { // Used by hierarchy browser or creator
    departmentId: null,
    categoryId: null,
    domainId: null,
    trackId: null,
    courseId: null,
  },
  
  // Cache for lists to optimize loading
  cache: {
    departments: [],
    categories: {},
    domains: {},
    tracks: {},
    courses: {},
    users: [],
    events: [],
    enrollments: [],
    certificates: [],
  },

  // --- Listeners for State Changes ---
  listeners: {},

  subscribe(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  },

  publish(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data));
    }
  },

  // --- Setters ---
  setState(key, value) {
    this[key] = value;
    this.publish(key, value);
    this.publish('state-changed', { key, value });
  },

  setLoading(isLoading) {
    this.setState('loading', isLoading);
  },

  // Add notification
  showNotification(message, type = 'info') {
    const id = Date.now();
    const notification = { id, message, type };
    this.notifications.push(notification);
    this.publish('notifications', this.notifications);
    
    // Auto-remove after 4 seconds
    setTimeout(() => {
      this.notifications = this.notifications.filter(n => n.id !== id);
      this.publish('notifications', this.notifications);
    }, 4000);
  },

  // Restore session from localStorage on startup (Always show login page first)
  initSession() {
    window.LMS_API.clearToken();
    this.user = null;
    this.activeView = 'auth';
  },

  logout() {
    window.LMS_API.clearToken();
    this.user = null;
    this.selectedCourse = null;
    this.selectedEnrollment = null;
    this.selectedHierarchy = {
      departmentId: null,
      categoryId: null,
      domainId: null,
      trackId: null,
      courseId: null,
    };
    this.setState('user', null);
    this.setState('activeView', 'auth');
    this.showNotification('Logged out successfully', 'success');
  }
};

window.LMS_STATE = LMS_STATE;
// Initialize session immediately
LMS_STATE.initSession();
