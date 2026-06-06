const BASE_URL = 'https://brillon-tasks.onrender.com/api';
const EVENTS_BASE_URL = 'https://events-2-zn65.onrender.com/api';

const apiConfig = {
  // 1. Event Registration API
  register: `${BASE_URL}/registrations`,

  // 2. Admin APIs
  getAllRegistrations: `${BASE_URL}/registrations`,
  createUser: `${BASE_URL}/users/create`,

  // 3. Authentication APIs
  login: `${BASE_URL}/auth/login`,
  changePassword: `${BASE_URL}/auth/change-password`,
  logout: `${BASE_URL}/auth/logout`,

  // 4. User Dashboard APIs
  getProfile: `${BASE_URL}/users/profile`,
  updateProfile: `${BASE_URL}/users/profile`,
  getRegisteredEvents: `${BASE_URL}/users/events`,

  // 5. Events CRUD (Live Events Backend)
  events: `${EVENTS_BASE_URL}/events`,
  eventById: (id) => `${EVENTS_BASE_URL}/events/${id}`,
};

// CRITICAL: This must be present at the bottom to resolve the import error!
export default apiConfig;