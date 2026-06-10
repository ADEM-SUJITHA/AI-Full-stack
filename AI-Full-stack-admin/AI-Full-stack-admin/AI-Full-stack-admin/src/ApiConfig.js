const BASE_URL = 'https://brillon-tasks-1.onrender.com/api/v1';

const apiConfig = {
  // Base URL
  baseUrl: BASE_URL,

  // 1. Authentication & Admin Routes (/admin)
  adminLogin: `${BASE_URL}/admin/login`,
  createUser: `${BASE_URL}/admin/create-user`,
  getUsers: `${BASE_URL}/admin/users`,
  
  // Manage Events (Admin Only)
  createEvent: `${BASE_URL}/admin/events`,
  updateEvent: (id) => `${BASE_URL}/admin/events/${id}`,
  deleteEvent: (id) => `${BASE_URL}/admin/events/${id}`,
  getAllRegistrations: `${BASE_URL}/admin/registrations`,

  // 2. User Routes & Event Registrations (/user)
  userLogin: `${BASE_URL}/user/login`,
  changePassword: `${BASE_URL}/user/change-password`,
  verifyEmail: (token) => `${BASE_URL}/user/verify-email/${token}`,
  
  // View & Register for Events
  getAvailableEvents: `${BASE_URL}/user/events`,
  registerForEvent: (eventId) => `${BASE_URL}/user/events/register/${eventId}`,
  getMyRegisteredEvents: `${BASE_URL}/user/my-events`,

  // 3. Course Hierarchy (/hierarchy)
  departments: `${BASE_URL}/hierarchy/departments`,
  categories: `${BASE_URL}/hierarchy/categories`, // query: ?departmentId=<id>
  domains: `${BASE_URL}/hierarchy/domains`, // query: ?categoryId=<id>
  tracks: `${BASE_URL}/hierarchy/tracks`, // query: ?domainId=<id>

  // 4. Course Content (/content)
  courses: `${BASE_URL}/content/courses`, // query: ?trackId=<id>
  modules: `${BASE_URL}/content/modules`, // query: ?courseId=<id>
  subModules: `${BASE_URL}/content/sub-modules`, // query: ?moduleId=<id>
  videos: `${BASE_URL}/content/videos`, // query: ?subModuleId=<id>
  assignments: `${BASE_URL}/content/assignments`, // query: ?moduleId=<id>
  finalAssignments: `${BASE_URL}/content/final-assignments`, // query: ?courseId=<id>

  // 5. Enrollments (/enrollments)
  enrollments: `${BASE_URL}/enrollments`,
  myEnrollments: `${BASE_URL}/enrollments/me`,
  updateProgress: (id) => `${BASE_URL}/enrollments/${id}/progress`,
  cancelEnrollment: (id) => `${BASE_URL}/enrollments/${id}/cancel`,
  getCourseEnrollments: (courseId) => `${BASE_URL}/enrollments/course/${courseId}`,

  // 6. Certificates (/certificates)
  generateCertificate: `${BASE_URL}/certificates/generate`,
  myCertificates: `${BASE_URL}/certificates/me`,
};

export default apiConfig;