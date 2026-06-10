import React, { useState, useEffect } from 'react';
import './admin.css';
import apiConfig from './ApiConfig';
import {
  BookOpen, Calendar, Award, User, LogOut, ChevronRight,
  Play, CheckCircle2, AlertCircle, Loader2, ArrowLeft,
  X, CheckSquare, Square, Info, ShieldAlert, Award as CertificateIcon,
  ChevronDown, ExternalLink, CalendarDays, MapPin
} from 'lucide-react';

// Help helper to handle API errors and return error message
const getErrorMessage = async (res) => {
  try {
    const data = await res.json();
    return data.error || data.message || `Request failed with status ${res.status}`;
  } catch {
    return `Server error: ${res.statusText || res.status}`;
  }
};

function LoginPage({ onLogin }) {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(false);
    setIsLoading(true);

    const enteredEmail = formData.email.trim();

    try {
      const res = await fetch(apiConfig.userLogin, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: enteredEmail, password: formData.password })
      });

      const contentType = res.headers.get('content-type') || '';
      let data = {};
      if (contentType.includes('application/json')) {
        data = await res.json();
      } else {
        throw new Error('Server returned non-JSON. The API container may be starting up on Render.');
      }

      if (res.ok && data.token) {
        onLogin(enteredEmail, data.isFirstLogin || false, data.token);
        return;
      }

      setErrorMsg(data.error || data.message || 'Incorrect credentials. Please try again.');
    } catch (err) {
      setErrorMsg(err.message || 'Connection error. Please try again. Render server may be waking up (could take up to 40 seconds).');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
      <div className="login-card">
        <h2 className="login-title">Student Portal</h2>
        <p className="login-subtitle">Sign in to access courses, certificates, and events.</p>

        {errorMsg && (
          <div className="error-message" style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Email Address</label>
            <div className="input-wrapper">
              <input
                type="email"
                placeholder="abcd@gmail.com"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="input-group">
            <label>Password</label>
            <div className="input-wrapper">
              <input
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
          </div>
          <button type="submit" className="login-btn" style={{ background: 'var(--primary)', color: 'white' }} disabled={isLoading}>
            {isLoading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <Loader2 className="animate-spin" size={16} /> Logging in...
              </span>
            ) : 'Login'}
          </button>
        </form>
        <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.85rem' }}>
          <p style={{ color: 'var(--text-light)' }}>
            Are you an Admin? <a href="/admin" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Go to Admin App</a>
          </p>
        </div>
      </div>
    </div>
  );
}

function UpdatePasswordPage({ email, onUpdate }) {
  const [newPassword, setNewPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newPassword) {
      setErrorMsg('Password is required');
      return;
    }
    setErrorMsg('');
    setIsLoading(true);

    const token = localStorage.getItem('token');

    try {
      const res = await fetch(apiConfig.changePassword, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ newPassword })
      });
      const data = await res.json();

      if (res.ok || data.success) {
        onUpdate();
        return;
      }
      setErrorMsg(data.error || data.message || 'Failed to update password');
    } catch (err) {
      setErrorMsg('Connection error. Render server may be slow to respond.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
      <div className="login-card">
        <h2 className="login-title">Set New Password</h2>
        <p className="login-subtitle">This is your first login. Please update your password to secure your account.</p>

        {errorMsg && (
          <div className="error-message">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>New Password</label>
            <div className="input-wrapper">
              <input
                type="password"
                placeholder="Min 6 characters"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                required
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button type="submit" className="login-btn" style={{ marginTop: 0, flex: 1, background: 'var(--primary)' }} disabled={isLoading}>
              {isLoading ? 'Updating...' : 'Update Password'}
            </button>
            <button type="button" className="action-btn logout-btn" style={{ flex: 1 }} onClick={onUpdate} disabled={isLoading}>
              Skip
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function UserApp() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('user_auth') === 'true';
  });

  const [showUpdatePassword, setShowUpdatePassword] = useState(false);
  const [loggedInEmail, setLoggedInEmail] = useState(() => {
    return localStorage.getItem('user_email') || '';
  });

  const [activeTab, setActiveTab] = useState('courses'); // 'courses', 'events', 'certificates', 'dashboard'

  // Events state
  const [eventList, setEventList] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [registeringEventId, setRegisteringEventId] = useState(null);

  // Enrollments state
  const [myEnrollments, setMyEnrollments] = useState([]);
  const [loadingEnrollments, setLoadingEnrollments] = useState(false);

  // Certificates state
  const [myCertificates, setMyCertificates] = useState([]);
  const [loadingCertificates, setLoadingCertificates] = useState(false);
  const [generatingCertCourseId, setGeneratingCertCourseId] = useState(null);
  const [viewingCertificate, setViewingCertificate] = useState(null); // certificate object to display

  // Course Hierarchy state
  const [hierarchyPath, setHierarchyPath] = useState([]); // Array of { level: 'dept'|'cat'|'domain'|'track'|'course', id, name }
  const [hierarchyItems, setHierarchyItems] = useState([]);
  const [loadingHierarchy, setLoadingHierarchy] = useState(false);

  // Specific course detail content state
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseModules, setCourseModules] = useState([]);
  const [loadingCourseContent, setLoadingCourseContent] = useState(false);
  const [expandedModules, setExpandedModules] = useState({}); // { moduleId: boolean }
  const [moduleSubModules, setModuleSubModules] = useState({}); // { moduleId: [submodules] }
  const [subModuleVideos, setSubModuleVideos] = useState({}); // { subModuleId: [videos] }
  const [subModuleAssignments, setSubModuleAssignments] = useState({}); // { subModuleId: [assignments] }
  const [courseFinalAssignments, setCourseFinalAssignments] = useState([]);

  // Toast notifications
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });
  const showToast = (message, type = 'info') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'info' });
    }, 4000);
  };

  // ── API Fetchers ────────────────────────────────────────────────────────────

  // Fetch student enrollments
  const fetchMyEnrollments = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    setLoadingEnrollments(true);
    try {
      const res = await fetch(apiConfig.myEnrollments, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMyEnrollments(data.data || data.enrollments || data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingEnrollments(false);
    }
  };

  // Fetch student certificates
  const fetchMyCertificates = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    setLoadingCertificates(true);
    try {
      const res = await fetch(apiConfig.myCertificates, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMyCertificates(data.data || data.certificates || data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingCertificates(false);
    }
  };

  // Fetch available events
  const fetchEvents = async () => {
    setLoadingEvents(true);
    try {
      const res = await fetch(apiConfig.getAvailableEvents);
      if (res.ok) {
        const data = await res.json();
        setEventList(data.events || data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingEvents(false);
    }
  };

  // ── Course Hierarchy Browser Logic ─────────────────────────────────────────
  const fetchDepartments = async () => {
    const token = localStorage.getItem('token');
    setLoadingHierarchy(true);
    try {
      const res = await fetch(apiConfig.departments, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.message || `Error: ${res.status}`);
      }
      setHierarchyItems(data.data || data.departments || (Array.isArray(data) ? data : []));
    } catch (err) {
      setHierarchyItems([]);
      showToast(err.message || 'Failed to load departments. Render server may be waking up.', 'danger');
    } finally {
      setLoadingHierarchy(false);
    }
  };

  const loadCategories = async (deptId) => {
    const token = localStorage.getItem('token');
    setLoadingHierarchy(true);
    try {
      const res = await fetch(`${apiConfig.categories}?departmentId=${deptId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.message || `Error: ${res.status}`);
      }
      setHierarchyItems(data.data || data.categories || (Array.isArray(data) ? data : []));
    } catch (err) {
      setHierarchyItems([]);
      showToast(err.message || 'Failed to load categories.', 'danger');
    } finally {
      setLoadingHierarchy(false);
    }
  };

  const loadDomains = async (catId) => {
    const token = localStorage.getItem('token');
    setLoadingHierarchy(true);
    try {
      const res = await fetch(`${apiConfig.domains}?categoryId=${catId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.message || `Error: ${res.status}`);
      }
      setHierarchyItems(data.data || data.domains || (Array.isArray(data) ? data : []));
    } catch (err) {
      setHierarchyItems([]);
      showToast(err.message || 'Failed to load domains.', 'danger');
    } finally {
      setLoadingHierarchy(false);
    }
  };

  const loadTracks = async (domainId) => {
    const token = localStorage.getItem('token');
    setLoadingHierarchy(true);
    try {
      const res = await fetch(`${apiConfig.tracks}?domainId=${domainId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.message || `Error: ${res.status}`);
      }
      setHierarchyItems(data.data || data.tracks || (Array.isArray(data) ? data : []));
    } catch (err) {
      setHierarchyItems([]);
      showToast(err.message || 'Failed to load tracks.', 'danger');
    } finally {
      setLoadingHierarchy(false);
    }
  };

  const loadCourses = async (trackId) => {
    const token = localStorage.getItem('token');
    setLoadingHierarchy(true);
    try {
      const res = await fetch(`${apiConfig.courses}?trackId=${trackId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.message || `Error: ${res.status}`);
      }
      setHierarchyItems(data.data || data.courses || (Array.isArray(data) ? data : []));
    } catch (err) {
      setHierarchyItems([]);
      showToast(err.message || 'Failed to load courses.', 'danger');
    } finally {
      setLoadingHierarchy(false);
    }
  };

  const handleHierarchyItemClick = (item) => {
    const currentLevel = hierarchyPath.length;
    if (currentLevel === 0) {
      // Clicked Department
      setHierarchyPath([{ level: 'dept', id: item._id, name: item.name }]);
      loadCategories(item._id);
    } else if (currentLevel === 1) {
      // Clicked Category
      setHierarchyPath([...hierarchyPath, { level: 'cat', id: item._id, name: item.name }]);
      loadDomains(item._id);
    } else if (currentLevel === 2) {
      // Clicked Domain
      setHierarchyPath([...hierarchyPath, { level: 'domain', id: item._id, name: item.name }]);
      loadTracks(item._id);
    } else if (currentLevel === 3) {
      // Clicked Track
      setHierarchyPath([...hierarchyPath, { level: 'track', id: item._id, name: item.name }]);
      loadCourses(item._id);
    } else if (currentLevel === 4) {
      // Clicked Course
      handleCourseClick(item);
    }
  };

  const handleBreadcrumbClick = (index) => {
    if (index === -1) {
      setHierarchyPath([]);
      setSelectedCourse(null);
      fetchDepartments();
      return;
    }
    const newPath = hierarchyPath.slice(0, index + 1);
    setHierarchyPath(newPath);
    setSelectedCourse(null);
    const lastItem = newPath[newPath.length - 1];
    if (lastItem.level === 'dept') loadCategories(lastItem.id);
    if (lastItem.level === 'cat') loadDomains(lastItem.id);
    if (lastItem.level === 'domain') loadTracks(lastItem.id);
    if (lastItem.level === 'track') loadCourses(lastItem.id);
  };

  // ── Course Content Details Loader ──────────────────────────────────────────
  const handleCourseClick = async (course) => {
    setSelectedCourse(course);
    setHierarchyPath([...hierarchyPath, { level: 'course', id: course._id, name: course.name }]);
    setLoadingCourseContent(true);
    setExpandedModules({});
    setModuleSubModules({});
    setSubModuleVideos({});
    setSubModuleAssignments({});
    setCourseFinalAssignments([]);

    const token = localStorage.getItem('token');
    try {
      // 1. Fetch modules
      const modRes = await fetch(`${apiConfig.modules}?courseId=${course._id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (modRes.ok) {
        const modData = await modRes.json();
        const mods = modData.data || modData.modules || modData || [];
        setCourseModules(mods);
      }

      // 2. Fetch final assignments
      const finalRes = await fetch(`${apiConfig.finalAssignments}?courseId=${course._id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (finalRes.ok) {
        const finalData = await finalRes.json();
        setCourseFinalAssignments(finalData.data || finalData.finalAssignments || finalData || []);
      }
    } catch (err) {
      showToast('Error loading course details.', 'danger');
    } finally {
      setLoadingCourseContent(false);
    }
  };

  const toggleModule = async (moduleId) => {
    const isExpanded = !!expandedModules[moduleId];
    setExpandedModules(prev => ({ ...prev, [moduleId]: !isExpanded }));

    if (!isExpanded && !moduleSubModules[moduleId]) {
      // Load submodules
      const token = localStorage.getItem('token');
      try {
        const subRes = await fetch(`${apiConfig.subModules}?moduleId=${moduleId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (subRes.ok) {
          const subData = await subRes.json();
          const submods = subData.data || subData.subModules || subData || [];
          setModuleSubModules(prev => ({ ...prev, [moduleId]: submods }));

          // Pre-load assignments for the module
          const assRes = await fetch(`${apiConfig.assignments}?moduleId=${moduleId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (assRes.ok) {
            const assData = await assRes.json();
            const assList = assData.data || assData.assignments || assData || [];

            // Map assignments to submodules or keep them in module state
            const mappedAssignments = {};
            submods.forEach(s => {
              mappedAssignments[s._id] = assList;
            });
            setSubModuleAssignments(prev => ({ ...prev, ...mappedAssignments }));
          }
        }
      } catch (err) {
        showToast('Error loading submodules.', 'danger');
      }
    }
  };

  const loadSubModuleDetails = async (subModuleId) => {
    if (subModuleVideos[subModuleId]) return; // already loaded

    const token = localStorage.getItem('token');
    try {
      const vidRes = await fetch(`${apiConfig.videos}?subModuleId=${subModuleId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (vidRes.ok) {
        const vidData = await vidRes.json();
        setSubModuleVideos(prev => ({ ...prev, [subModuleId]: vidData.data || vidData.videos || vidData || [] }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ── Enroll / Cancel / Progress Tracking ────────────────────────────────────

  const handleEnroll = async (courseId) => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await fetch(apiConfig.enrollments, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ courseId })
      });
      const data = await res.json();
      if (res.ok || data.success) {
        showToast('Successfully enrolled in the course!', 'success');
        fetchMyEnrollments();
      } else {
        showToast(data.error || data.message || 'Failed to enroll.', 'danger');
      }
    } catch (err) {
      showToast('Enrollment failed. Connection error.', 'danger');
    }
  };

  const handleCancelEnrollment = async (enrollmentId) => {
    if (!window.confirm('Are you sure you want to cancel this course enrollment? All your progress will be lost.')) return;

    const token = localStorage.getItem('token');
    try {
      const res = await fetch(apiConfig.cancelEnrollment(enrollmentId), {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok || data.success) {
        showToast('Enrollment cancelled successfully.', 'warning');
        fetchMyEnrollments();
      } else {
        showToast(data.error || data.message || 'Failed to cancel enrollment.', 'danger');
      }
    } catch (err) {
      showToast('Cancellation failed.', 'danger');
    }
  };

  const handleMarkProgress = async (enrollmentId, subModuleId, isCompleted) => {
    if (!isCompleted) return; // Spec only defines progress completion trigger
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(apiConfig.updateProgress(enrollmentId), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ subModuleId })
      });
      const data = await res.json();
      if (res.ok || data.success) {
        showToast('Progress updated!', 'success');
        fetchMyEnrollments();
      } else {
        showToast(data.error || data.message || 'Failed to update progress.', 'danger');
      }
    } catch (err) {
      showToast('Progress update failed.', 'danger');
    }
  };

  // ── Certificates Generation ───────────────────────────────────────────────
  const handleGenerateCertificate = async (courseId) => {
    setGeneratingCertCourseId(courseId);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(apiConfig.generateCertificate, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ courseId })
      });
      const data = await res.json();
      if (res.ok || data.success) {
        showToast('Certificate generated successfully!', 'success');
        fetchMyCertificates();
        // Open the newly generated certificate
        if (data.certificate) {
          setViewingCertificate(data.certificate);
        } else {
          showToast('Certificate created. Go to Certificates tab to view.', 'success');
        }
      } else {
        showToast(data.error || data.message || 'Failed to generate certificate. Backend requires 100% course completion.', 'danger');
      }
    } catch (err) {
      showToast('Failed to generate certificate. Please try again.', 'danger');
    } finally {
      setGeneratingCertCourseId(null);
    }
  };

  // ── Event Registrations ───────────────────────────────────────────────────
  const handleRegisterEvent = async (eventId, eventTitle) => {
    setRegisteringEventId(eventId);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(apiConfig.registerForEvent(eventId), {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok || data.success) {
        showToast(`Registered for "${eventTitle}"!`, 'success');
        fetchEvents();
      } else {
        showToast(data.error || data.message || 'Registration failed.', 'danger');
      }
    } catch (err) {
      showToast('Registration failed.', 'danger');
    } finally {
      setRegisteringEventId(null);
    }
  };

  // ── Authentication ─────────────────────────────────────────────────────────
  const handleLogin = (email, needsUpdate, token) => {
    localStorage.setItem('token', token || '');
    localStorage.setItem('user_email', email);
    setLoggedInEmail(email);
    if (needsUpdate) {
      setShowUpdatePassword(true);
    } else {
      localStorage.setItem('user_auth', 'true');
      setIsAuthenticated(true);
    }
  };

  const handlePasswordUpdated = () => {
    setShowUpdatePassword(false);
    localStorage.setItem('user_auth', 'true');
    setIsAuthenticated(true);
    showToast('Password updated successfully!', 'success');
  };

  const handleLogout = () => {
    localStorage.removeItem('user_auth');
    localStorage.removeItem('token');
    localStorage.removeItem('user_email');
    setIsAuthenticated(false);
    setShowUpdatePassword(false);
    setMyEnrollments([]);
    setMyCertificates([]);
    setEventList([]);
  };

  // On tab activate or auth change
  useEffect(() => {
    if (isAuthenticated) {
      fetchMyEnrollments();
      fetchMyCertificates();
      if (activeTab === 'events') {
        fetchEvents();
      } else if (activeTab === 'courses' && hierarchyPath.length === 0) {
        fetchDepartments();
      }
    }
  }, [isAuthenticated, activeTab]);

  if (!isAuthenticated && !showUpdatePassword) {
    return <LoginPage onLogin={handleLogin} />;
  }

  if (showUpdatePassword) {
    return <UpdatePasswordPage email={loggedInEmail} onUpdate={handlePasswordUpdated} />;
  }

  // Active path label in courses hierarchy
  const getHierarchyLabel = () => {
    if (hierarchyPath.length === 0) return 'Departments';
    if (hierarchyPath.length === 1) return 'Categories';
    if (hierarchyPath.length === 2) return 'Domains';
    if (hierarchyPath.length === 3) return 'Tracks';
    if (hierarchyPath.length === 4) return 'Courses';
    return 'Course Details';
  };

  // Find enrollment for the active course
  const activeCourseEnrollment = selectedCourse && myEnrollments.find(e => {
    const cId = e.courseId && typeof e.courseId === 'object' ? e.courseId._id : e.courseId;
    return cId === selectedCourse._id;
  });

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', fontFamily: 'var(--font-sans)' }}>
      {/* Toast Notification */}
      {toast.show && (
        <div style={{
          position: 'fixed', top: '24px', right: '24px', zIndex: 99999,
          background: toast.type === 'success' ? '#10b981' : toast.type === 'danger' ? '#ef4444' : toast.type === 'warning' ? '#f59e0b' : '#3b82f6',
          color: 'white', padding: '12px 24px', borderRadius: '8px', fontWeight: 600,
          boxShadow: '0 10px 25px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', gap: '10px',
          animation: 'slideIn 0.3s ease-out'
        }}>
          {toast.type === 'danger' ? <ShieldAlert size={18} /> : <Info size={18} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Navigation Header */}
      <header style={{
        backgroundColor: '#1e293b', color: '#ffffff', padding: '0 32px', height: '68px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        position: 'sticky', top: 0, zIndex: 100, borderBottom: '1px solid #334155',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white', letterSpacing: '-0.02em', cursor: 'pointer' }} onClick={() => { setActiveTab('courses'); setHierarchyPath([]); setSelectedCourse(null); fetchDepartments(); }}>
            Learnexa<span style={{ color: '#a435f0' }}>.LMS</span>
          </span>
          <nav style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => { setActiveTab('courses'); }}
              style={{
                background: activeTab === 'courses' ? '#a435f0' : 'transparent',
                color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px',
                fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px'
              }}
            >
              <BookOpen size={16} /> Courses
            </button>
            <button
              onClick={() => { setActiveTab('events'); }}
              style={{
                background: activeTab === 'events' ? '#a435f0' : 'transparent',
                color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px',
                fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px'
              }}
            >
              <Calendar size={16} /> Events
            </button>
            <button
              onClick={() => { setActiveTab('certificates'); }}
              style={{
                background: activeTab === 'certificates' ? '#a435f0' : 'transparent',
                color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px',
                fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px'
              }}
            >
              <Award size={16} /> Certificates
            </button>
            <button
              onClick={() => { setActiveTab('dashboard'); }}
              style={{
                background: activeTab === 'dashboard' ? '#a435f0' : 'transparent',
                color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px',
                fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px'
              }}
            >
              <User size={16} /> Profile
            </button>
          </nav>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '0.88rem', color: '#cbd5e1' }}>Logged in as: <strong>{loggedInEmail}</strong></span>
          <button
            onClick={handleLogout}
            style={{
              background: 'transparent', color: '#f8fafc', border: '1px solid #475569',
              padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem',
              display: 'flex', alignItems: 'center', gap: '6px'
            }}
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main style={{ flex: 1, padding: '32px 40px', maxWidth: '1280px', margin: '0 auto', width: '100%' }}>

        {/* ────────── TAB: COURSES ────────── */}
        {activeTab === 'courses' && (
          <div>
            {/* Breadcrumbs Navigation */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
              <span
                onClick={() => handleBreadcrumbClick(-1)}
                style={{ color: '#a435f0', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem' }}
              >
                Home
              </span>
              {hierarchyPath.map((path, idx) => (
                <React.Fragment key={idx}>
                  <ChevronRight size={14} color="#64748b" />
                  <span
                    onClick={() => handleBreadcrumbClick(idx)}
                    style={{
                      color: idx === hierarchyPath.length - 1 ? '#1e293b' : '#a435f0',
                      cursor: idx === hierarchyPath.length - 1 ? 'default' : 'pointer',
                      fontWeight: idx === hierarchyPath.length - 1 ? 700 : 600,
                      fontSize: '0.9rem'
                    }}
                  >
                    {path.name}
                  </span>
                </React.Fragment>
              ))}
            </div>

            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e293b', marginBottom: '8px' }}>
              {selectedCourse ? selectedCourse.name : `Browse by ${getHierarchyLabel()}`}
            </h1>
            <p style={{ color: '#64748b', fontSize: '0.92rem', marginBottom: '28px' }}>
              {selectedCourse
                ? `Detailed syllabus, modules, progress, and assignments for ${selectedCourse.name}.`
                : 'Explore hierarchy tracks and enroll in courses to start learning.'}
            </p>

            {loadingHierarchy ? (
              <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
                <Loader2 className="animate-spin" size={36} color="#a435f0" style={{ margin: '0 auto 12px' }} />
                <span>Loading available items...</span>
              </div>
            ) : !selectedCourse ? (
              /* Display Hierarchy Items */
              hierarchyItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '48px', border: '2px dashed #cbd5e1', borderRadius: '12px', color: '#64748b' }}>
                  <BookOpen size={40} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
                  <p style={{ fontWeight: 600, margin: 0 }}>No items available at this level</p>
                  <p style={{ fontSize: '0.85rem', margin: '4px 0 0 0' }}>Please select a different track or contact an admin.</p>
                </div>
              ) : (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                  gap: '20px'
                }}>
                  {hierarchyItems.map((item) => {
                    const isCourse = hierarchyPath.length === 4;
                    return (
                      <div
                        key={item._id}
                        onClick={() => handleHierarchyItemClick(item)}
                        style={{
                          background: 'white', borderRadius: '12px', padding: '24px',
                          border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                          cursor: 'pointer', transition: 'all 0.2s', position: 'relative',
                          display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                          minHeight: isCourse ? '220px' : 'auto'
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.08)';
                          e.currentTarget.style.borderColor = '#c4b5fd';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)';
                          e.currentTarget.style.borderColor = '#e2e8f0';
                        }}
                      >
                        <div>
                          <div style={{
                            display: 'inline-block', padding: '4px 10px', borderRadius: '20px',
                            background: '#f3e8ff', color: '#7e22ce', fontSize: '0.72rem',
                            fontWeight: 700, textTransform: 'uppercase', marginBottom: '16px'
                          }}>
                            {isCourse ? 'Course' : getHierarchyLabel().slice(0, -1)}
                          </div>
                          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b', margin: '0 0 8px 0', lineHeight: '1.4' }}>
                            {item.name}
                          </h3>
                          <p style={{ fontSize: '0.85rem', color: '#64748b', lineBreak: 'anywhere', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebKitLineClamp: 3, WebKitBoxOrient: 'vertical' }}>
                            {item.description || 'No description provided.'}
                          </p>
                        </div>
                        {isCourse && (
                          <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '12px', marginTop: '16px', fontSize: '0.8rem', color: '#475569', display: 'flex', justifyContent: 'space-between' }}>
                            <span>Instructor: <strong>{item.instructor || 'TBD'}</strong></span>
                            <span>Duration: <strong>{item.duration || 'N/A'}</strong></span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )
            ) : (
              /* Specific Course Detail Page & Syllabus */
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '32px', alignItems: 'start' }}>

                {/* Left: Syllabus Content */}
                <div style={{ background: 'white', padding: '32px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#1e293b', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BookOpen size={20} color="#a435f0" /> Course Syllabus
                  </h2>

                  {loadingCourseContent ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                      <Loader2 className="animate-spin" size={24} color="#a435f0" style={{ margin: '0 auto 8px' }} />
                      <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Fetching modules...</span>
                    </div>
                  ) : courseModules.length === 0 ? (
                    <p style={{ color: '#64748b', fontSize: '0.9rem', textAlign: 'center', padding: '24px' }}>No modules created for this course yet.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {courseModules.map((module, mIdx) => {
                        const isExpanded = !!expandedModules[module._id];
                        const submods = moduleSubModules[module._id] || [];

                        return (
                          <div key={module._id} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                            {/* Module Header */}
                            <div
                              onClick={() => toggleModule(module._id)}
                              style={{
                                padding: '16px 20px', background: '#f8fafc', display: 'flex',
                                justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer',
                                borderBottom: isExpanded ? '1px solid #e2e8f0' : 'none'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <span style={{ fontWeight: 800, color: '#a435f0', fontSize: '0.9rem' }}>Module {module.order || mIdx + 1}</span>
                                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>{module.name}</h3>
                              </div>
                              <ChevronDown size={18} color="#64748b" style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
                            </div>

                            {/* Submodules & Content list inside Module */}
                            {isExpanded && (
                              <div style={{ padding: '12px 20px', background: '#ffffff' }}>
                                {submods.length === 0 ? (
                                  <p style={{ fontSize: '0.82rem', color: '#64748b', margin: '8px 0' }}>No submodules found.</p>
                                ) : (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {submods.map((sub, sIdx) => {
                                      const videos = subModuleVideos[sub._id] || [];
                                      const assignments = subModuleAssignments[sub._id] || [];

                                      // Check if this submodule is already marked complete in the active enrollment
                                      const isSubmoduleCompleted = activeCourseEnrollment &&
                                        activeCourseEnrollment.completedSubModules &&
                                        activeCourseEnrollment.completedSubModules.includes(sub._id);

                                      return (
                                        <div
                                          key={sub._id}
                                          onMouseEnter={() => loadSubModuleDetails(sub._id)}
                                          style={{
                                            borderLeft: '3px solid #cbd5e1', paddingLeft: '16px',
                                            paddingVertical: '8px', position: 'relative'
                                          }}
                                        >
                                          {/* Submodule Header */}
                                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                            <div>
                                              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Submodule {sub.order || sIdx + 1}</span>
                                              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1e293b', margin: '2px 0 0 0' }}>{sub.name}</h4>
                                            </div>

                                            {/* Complete Checkbox */}
                                            {activeCourseEnrollment && (
                                              <button
                                                onClick={() => handleMarkProgress(activeCourseEnrollment._id, sub._id, !isSubmoduleCompleted)}
                                                disabled={isSubmoduleCompleted}
                                                style={{
                                                  background: 'none', border: 'none', cursor: isSubmoduleCompleted ? 'default' : 'pointer',
                                                  display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem',
                                                  color: isSubmoduleCompleted ? '#10b981' : '#64748b', fontWeight: 600
                                                }}
                                              >
                                                {isSubmoduleCompleted ? (
                                                  <>
                                                    <CheckSquare size={16} /> Completed
                                                  </>
                                                ) : (
                                                  <>
                                                    <Square size={16} /> Mark Complete
                                                  </>
                                                )}
                                              </button>
                                            )}
                                          </div>

                                          {/* Videos / Materials List */}
                                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '10px' }}>
                                            {videos.map(vid => (
                                              <div key={vid._id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: '#475569' }}>
                                                <Play size={13} color="#a435f0" style={{ flexShrink: 0 }} />
                                                <span style={{ fontWeight: 500 }}>{vid.title}</span>
                                                <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>({vid.duration} mins)</span>
                                                {vid.videoUrl && (
                                                  <a href={vid.videoUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', color: '#6366f1', textDecoration: 'none', fontSize: '0.75rem', marginLeft: 'auto' }}>
                                                    Watch <ExternalLink size={10} style={{ marginLeft: '2px' }} />
                                                  </a>
                                                )}
                                              </div>
                                            ))}

                                            {assignments.map(ass => (
                                              <div key={ass._id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: '#475569', padding: '4px 8px', background: '#f8fafc', borderRadius: '4px', border: '1px solid #f1f5f9' }}>
                                                <CheckCircle2 size={13} color="#f59e0b" style={{ flexShrink: 0 }} />
                                                <span style={{ fontWeight: 600, color: '#334155' }}>Assignment: {ass.title}</span>
                                                <span style={{ color: '#64748b', fontSize: '0.75rem' }}>({ass.maxMarks} Marks)</span>
                                                <p style={{ margin: '2px 0 0 21px', display: 'block', fontSize: '0.75rem', color: '#64748b', width: '100%' }}>{ass.description}</p>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Course Final Assignments (Course Level) */}
                  {courseFinalAssignments.length > 0 && (
                    <div style={{ marginTop: '32px', borderTop: '1px solid #e2e8f0', paddingTop: '24px' }}>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1e293b', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Award size={18} color="#f59e0b" /> Course Capstone Project / Final Assignments
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {courseFinalAssignments.map(final => (
                          <div key={final._id} style={{ padding: '16px', background: '#fffbeb', border: '1px solid #fef3c7', borderRadius: '8px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                              <strong style={{ fontSize: '0.9rem', color: '#92400e' }}>{final.title || 'Final Assessment'}</strong>
                            </div>
                            <p style={{ fontSize: '0.82rem', color: '#78350f', margin: '0 0 8px 0', lineHeight: 1.4 }}>{final.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right: Enrollment Details */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1e293b', marginBottom: '16px' }}>Enrollment Status</h3>

                    {activeCourseEnrollment ? (
                      /* Enrolled View */
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontWeight: 700, fontSize: '0.9rem', marginBottom: '12px' }}>
                          <CheckCircle2 size={18} /> Active Enrollment
                        </div>
                        <div style={{ marginBottom: '20px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px', fontWeight: 600, color: '#475569' }}>
                            <span>Progress</span>
                            <span>{activeCourseEnrollment.progress || 0}%</span>
                          </div>
                          {/* Progress Bar */}
                          <div style={{ height: '8px', width: '100%', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${activeCourseEnrollment.progress || 0}%`, background: 'linear-gradient(90deg, #a435f0, #7e22ce)', borderRadius: '4px' }}></div>
                          </div>
                        </div>

                        {/* If 100%, show Generate Certificate */}
                        {activeCourseEnrollment.progress === 100 && (
                          <button
                            onClick={() => handleGenerateCertificate(selectedCourse._id)}
                            disabled={generatingCertCourseId === selectedCourse._id}
                            style={{
                              width: '100%', padding: '12px', background: '#a435f0', color: 'white',
                              border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer',
                              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                              marginBottom: '12px'
                            }}
                          >
                            {generatingCertCourseId === selectedCourse._id ? (
                              <>
                                <Loader2 className="animate-spin" size={16} /> Generating...
                              </>
                            ) : (
                              <>
                                <Award size={16} /> Generate Certificate
                              </>
                            )}
                          </button>
                        )}

                        <button
                          onClick={() => handleCancelEnrollment(activeCourseEnrollment._id)}
                          style={{
                            width: '100%', padding: '10px', background: 'none', color: '#ef4444',
                            border: '1.5px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px',
                            fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.2s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = '#fef2f2'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
                        >
                          Cancel Enrollment
                        </button>
                      </div>
                    ) : (
                      /* Not Enrolled View */
                      <div>
                        <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '20px', lineHeight: 1.5 }}>
                          You are not enrolled in this course yet. Enroll now to access learning videos, assignments, and earn a certificate.
                        </p>
                        <button
                          onClick={() => handleEnroll(selectedCourse._id)}
                          style={{
                            width: '100%', padding: '12px', background: '#a435f0', color: 'white',
                            border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                          }}
                        >
                          Enroll Now
                        </button>
                      </div>
                    )}
                  </div>

                  <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '0.82rem', color: '#475569', lineHeight: 1.5 }}>
                    <strong>Course Details</strong>
                    <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div>Instructor: <strong>{selectedCourse.instructor || 'TBD'}</strong></div>
                      <div>Duration: <strong>{selectedCourse.duration || 'N/A'}</strong></div>
                      <div>Status: <span style={{ textTransform: 'uppercase', fontSize: '0.7rem', background: '#dcfce7', color: '#15803d', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>{selectedCourse.status || 'Active'}</span></div>
                    </div>
                  </div>
                </div>

              </div>
            )}
          </div>
        )}

        {/* ────────── TAB: EVENTS ────────── */}
        {activeTab === 'events' && (
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e293b', marginBottom: '8px' }}>Available Events</h1>
            <p style={{ color: '#64748b', fontSize: '0.92rem', marginBottom: '28px' }}>
              Register for tech conferences, training workshops, and cybersecurity webinars.
            </p>

            {loadingEvents ? (
              <div style={{ textAlign: 'center', padding: '60px' }}>
                <Loader2 className="animate-spin" size={36} color="#a435f0" style={{ margin: '0 auto 12px' }} />
                <span>Loading available events...</span>
              </div>
            ) : eventList.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px', border: '2px dashed #cbd5e1', borderRadius: '12px', color: '#64748b' }}>
                <Calendar size={40} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
                <p style={{ fontWeight: 600, margin: 0 }}>No active events</p>
                <p style={{ fontSize: '0.85rem', margin: '4px 0 0 0' }}>Check back later for new events.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
                {eventList.map((evt, idx) => {
                  const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#f43f5e', '#6366f1'];
                  const headerBg = COLORS[idx % COLORS.length];

                  return (
                    <div
                      key={evt._id}
                      style={{
                        background: 'white', borderRadius: '12px', overflow: 'hidden',
                        border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                        display: 'flex', flexDirection: 'column', minHeight: '340px'
                      }}
                    >
                      <div style={{ height: '100px', backgroundColor: headerBg, padding: '20px', color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <span style={{ textTransform: 'uppercase', fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.05em', background: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: '4px', width: 'fit-content' }}>
                          LMS Event
                        </span>
                      </div>
                      <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#1e293b', margin: '0 0 8px 0' }}>{evt.title}</h3>
                          <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '16px', lineHeight: 1.4 }}>{evt.description}</p>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem', color: '#475569' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <CalendarDays size={14} color="#64748b" />
                              <span>{evt.date ? new Date(evt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'TBD'}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <MapPin size={14} color="#64748b" />
                              <span>{evt.location || 'Online'}</span>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => handleRegisterEvent(evt._id, evt.title)}
                          disabled={registeringEventId === evt._id}
                          style={{
                            width: '100%', padding: '10px', background: '#a435f0', color: 'white',
                            border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer',
                            marginTop: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
                          }}
                        >
                          {registeringEventId === evt._id ? <Loader2 className="animate-spin" size={14} /> : null}
                          Register for Event
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ────────── TAB: CERTIFICATES ────────── */}
        {activeTab === 'certificates' && (
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e293b', marginBottom: '8px' }}>My Certificates</h1>
            <p style={{ color: '#64748b', fontSize: '0.92rem', marginBottom: '28px' }}>
              Verify and view your graduation certificates for courses you have fully completed.
            </p>

            {loadingCertificates ? (
              <div style={{ textAlign: 'center', padding: '60px' }}>
                <Loader2 className="animate-spin" size={36} color="#a435f0" style={{ margin: '0 auto 12px' }} />
                <span>Loading certificates...</span>
              </div>
            ) : myCertificates.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px', border: '2px dashed #cbd5e1', borderRadius: '12px', color: '#64748b' }}>
                <Award size={40} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
                <p style={{ fontWeight: 600, margin: 0 }}>No certificates earned yet</p>
                <p style={{ fontSize: '0.85rem', margin: '4px 0 0 0' }}>Complete 100% of any enrolled course to generate a certificate.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                {myCertificates.map((cert) => {
                  const courseObj = cert.courseId && typeof cert.courseId === 'object' ? cert.courseId : null;
                  const courseName = courseObj ? courseObj.name : 'Completed Course';

                  return (
                    <div
                      key={cert._id}
                      style={{
                        background: 'white', borderRadius: '12px', padding: '24px',
                        border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                        display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                        minHeight: '200px'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#d97706', marginBottom: '16px' }}>
                          <Award size={20} />
                          <span style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase' }}>Verified Graduate</span>
                        </div>
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#1e293b', margin: '0 0 8px 0' }}>{courseName}</h3>
                        <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
                          Issued: {cert.issueDate ? new Date(cert.issueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recently'}
                        </p>
                        <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '4px', fontFamily: 'monospace' }}>
                          ID: {cert._id}
                        </p>
                      </div>

                      <button
                        onClick={() => setViewingCertificate(cert)}
                        style={{
                          width: '100%', padding: '8px', background: 'none', color: '#a435f0',
                          border: '1.5px solid rgba(164, 53, 240, 0.3)', borderRadius: '6px',
                          fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', transition: 'all 0.2s',
                          marginTop: '20px'
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#fcf5ff'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
                      >
                        View Certificate
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ────────── TAB: DASHBOARD / PROFILE ────────── */}
        {activeTab === 'dashboard' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '32px', alignItems: 'start' }}>
            {/* Left Column: My Active Courses & Enrollments */}
            <div style={{ background: 'white', padding: '32px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#1e293b', marginBottom: '24px' }}>My Active Course Enrollments</h2>

              {loadingEnrollments ? (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                  <Loader2 className="animate-spin" size={24} color="#a435f0" style={{ margin: '0 auto 8px' }} />
                  <span>Loading enrolled courses...</span>
                </div>
              ) : myEnrollments.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                  <BookOpen size={32} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
                  <p style={{ margin: 0 }}>You are not enrolled in any courses yet.</p>
                  <button onClick={() => setActiveTab('courses')} style={{ border: 'none', background: 'none', color: '#a435f0', fontWeight: 700, cursor: 'pointer', marginTop: '8px' }}>
                    Browse courses to enroll
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {myEnrollments.map((enr) => {
                    const courseObj = enr.courseId && typeof enr.courseId === 'object' ? enr.courseId : null;
                    if (!courseObj) return null;

                    return (
                      <div
                        key={enr._id}
                        style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px', cursor: 'pointer' }}
                        onClick={() => handleCourseClick(courseObj)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>{courseObj.name}</h3>
                          <span style={{ fontSize: '0.78rem', background: '#f1f5f9', color: '#475569', padding: '3px 8px', borderRadius: '12px', fontWeight: 600 }}>
                            {enr.progress}% Done
                          </span>
                        </div>

                        <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0, lineBreak: 'anywhere' }}>{courseObj.description}</p>

                        {/* Progress Bar */}
                        <div style={{ height: '6px', width: '100%', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${enr.progress}%`, background: 'linear-gradient(90deg, #a435f0, #7e22ce)' }}></div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>
                          <span>Duration: <strong>{courseObj.duration || 'N/A'}</strong></span>
                          <span style={{ color: '#a435f0', fontWeight: 700 }}>Continue Learning →</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Column: Profile & Settings */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Profile Card */}
              <div style={{ background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1e293b', marginBottom: '16px' }}>👤 Student Account</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ padding: '8px 12px', background: '#f8fafc', borderRadius: '6px' }}>
                    <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Email</div>
                    <div style={{ fontSize: '0.9rem', color: '#334155', fontWeight: 600, wordBreak: 'break-all' }}>{loggedInEmail}</div>
                  </div>
                  <div style={{ padding: '8px 12px', background: '#f8fafc', borderRadius: '6px' }}>
                    <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Active Enrollments</div>
                    <div style={{ fontSize: '0.9rem', color: '#334155', fontWeight: 600 }}>{myEnrollments.length} Courses</div>
                  </div>
                  <div style={{ padding: '8px 12px', background: '#f8fafc', borderRadius: '6px' }}>
                    <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Certificates Earned</div>
                    <div style={{ fontSize: '0.9rem', color: '#334155', fontWeight: 600 }}>{myCertificates.length} Certificates</div>
                  </div>
                </div>
              </div>

              {/* Password update helper inside dashboard */}
              <div style={{ background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1e293b', marginBottom: '12px' }}>🔒 Security</h3>
                <button
                  onClick={() => setShowUpdatePassword(true)}
                  style={{
                    width: '100%', padding: '10px', background: 'none', color: '#1e293b',
                    border: '1.5px solid #cbd5e1', borderRadius: '8px', fontWeight: 700,
                    fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.borderColor = '#94a3b8'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                >
                  Change Password
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer style={{
        backgroundColor: '#1e293b', borderTop: '1px solid #334155', color: '#94a3b8',
        padding: '24px 40px', fontSize: '0.82rem', textAlign: 'center', marginTop: 'auto'
      }}>
        <p style={{ margin: 0 }}>© 2026 Learnexa LMS Platform. All academic contents and certificates verified by blockchain credentials.</p>
        <p style={{ margin: '4px 0 0 0', color: '#64748b' }}>Connected to API: https://brillon-tasks-1.onrender.com/api/v1</p>
      </footer>

      {/* ── HIGH FIDELITY CERTIFICATE MODAL VIEW ── */}
      {viewingCertificate && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 10000, backgroundColor: 'rgba(15, 23, 42, 0.8)',
          backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px'
        }} onClick={() => setViewingCertificate(null)}>
          <div
            style={{
              background: '#ffffff', borderRadius: '16px', width: '100%', maxWidth: '800px',
              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', overflow: 'hidden', border: '1px solid #e2e8f0'
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 24px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <span style={{ fontWeight: 700, color: '#1e293b' }}>LMS Verified Graduation Certificate</span>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={() => window.print()}
                  style={{
                    background: '#a435f0', color: 'white', border: 'none', padding: '6px 14px',
                    borderRadius: '6px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer'
                  }}
                >
                  Print Certificate
                </button>
                <button
                  onClick={() => setViewingCertificate(null)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                >
                  <X size={20} color="#64748b" />
                </button>
              </div>
            </div>

            {/* Certificate Frame Content */}
            <div style={{ padding: '48px', textAlign: 'center', position: 'relative' }}>
              {/* Outer decorative border */}
              <div style={{
                border: '10px double #d97706', padding: '40px', background: '#fafaf9',
                boxShadow: 'inset 0 0 100px rgba(217, 119, 6, 0.05)', position: 'relative'
              }}>
                {/* Gold Seal watermark */}
                <div style={{ position: 'absolute', opacity: 0.05, top: '50%', left: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'none' }}>
                  <Award size={320} color="#d97706" />
                </div>

                <div style={{ fontSize: '1.25rem', fontFamily: 'serif', fontStyle: 'italic', color: '#d97706', fontWeight: 600, letterSpacing: '0.1em', marginBottom: '16px' }}>
                  Certificate of Graduation
                </div>

                <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: '#64748b', marginBottom: '24px' }}>
                  This credentials verifies that
                </div>

                <h2 style={{ fontSize: '2.2rem', fontFamily: 'serif', fontWeight: 800, color: '#1e293b', marginBottom: '8px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px', display: 'inline-block', minWidth: '300px' }}>
                  {loggedInEmail.split('@')[0].toUpperCase()}
                </h2>

                <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '16px', marginBottom: '24px', lineHeight: 1.6 }}>
                  has successfully completed the online curriculum and assignments for
                </div>

                <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#a435f0', marginBottom: '24px' }}>
                  {viewingCertificate.courseId && typeof viewingCertificate.courseId === 'object' ? viewingCertificate.courseId.name : 'Completed Curriculum'}
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', marginTop: '40px', paddingTop: '24px', borderTop: '1px dashed #cbd5e1' }}>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase' }}>Certificate Identification ID</div>
                    <div style={{ fontSize: '0.75rem', fontFamily: 'monospace', fontWeight: 600, color: '#475569', marginTop: '2px' }}>{viewingCertificate._id}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase' }}>Date of Verification</div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginTop: '2px' }}>
                      {viewingCertificate.issueDate ? new Date(viewingCertificate.issueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Verified recently'}
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: '36px', display: 'flex', justifyContent: 'center' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                    <CertificateIcon size={40} color="#d97706" />
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#d97706' }}>Learnexa LMS Academic Seal</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Inline animations/micro-styles */}
      <style>{`
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes slideIn {
          from { transform: translateY(-20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>

    </div>
  );
}

export default UserApp;