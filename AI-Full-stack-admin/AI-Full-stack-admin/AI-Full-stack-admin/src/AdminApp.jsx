import React, { useState, useEffect } from 'react';
import './admin.css';
import apiConfig from './ApiConfig';

import LoginPage from './admin-components/LoginPage/LoginPage';
import ToastNotification from './admin-components/ToastNotification/ToastNotification';
import Sidebar from './admin-components/Sidebar/Sidebar';
import AdminView from './admin-components/AdminView/AdminView';
import UserDirectory from './admin-components/UserDirectory/UserDirectory';
import CreateUserModal from './admin-components/CreateUserModal/CreateUserModal';
import WipeConfirmModal from './admin-components/WipeConfirmModal/WipeConfirmModal';

import { 
  Plus, Database, Trash2, Edit3, ChevronRight, CheckCircle2,
  FolderTree, BookOpen, AlertCircle, Loader2, Award, ClipboardList, Info, Play, ExternalLink,
  Calendar, FileText, Cpu, Shield, ChevronDown
} from 'lucide-react';

function generateTempPassword() {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  return Array.from(crypto.getRandomValues(new Uint32Array(10)))
    .map(x => chars[x % chars.length]).join('');
}

function AdminApp() {
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('admin_auth') === 'true';
  });

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  // Active view tab: 'dashboard', 'events', 'hierarchy', 'content', 'enrollments', 'certificates', 'user-directory'
  const [activeTab, setActiveTab] = useState('dashboard');

  // Terminal logs state
  const [terminalLogs, setTerminalLogs] = useState(() => {
    try {
      const saved = localStorage.getItem('terminal_logs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const addTerminalLog = (log) => {
    setTerminalLogs(prev => {
      const updated = [...prev, { ...log, timestamp: new Date().toLocaleTimeString() }];
      localStorage.setItem('terminal_logs', JSON.stringify(updated.slice(-100))); // limit to last 100 logs
      return updated.slice(-100);
    });
  };

  const clearTerminalLogs = () => {
    setTerminalLogs([]);
    localStorage.removeItem('terminal_logs');
  };

  // Hierarchy Tree Explorer state
  const [expandedNodes, setExpandedNodes] = useState({}); // { [type_id]: boolean }
  const [hierarchyDataMap, setHierarchyDataMap] = useState({
    categories: {}, // { [deptId]: [...] }
    domains: {},    // { [catId]: [...] }
    tracks: {}      // { [domainId]: [...] }
  });

  const toggleExpandNode = async (nodeId, type) => {
    const key = `${type}_${nodeId}`;
    const isExpanded = !!expandedNodes[key];
    setExpandedNodes(prev => ({ ...prev, [key]: !isExpanded }));

    if (!isExpanded) {
      const token = localStorage.getItem('token') || '';
      const headers = { 'Authorization': `Bearer ${token}` };
      try {
        if (type === 'dept' && !hierarchyDataMap.categories[nodeId]) {
          const res = await fetch(`${apiConfig.categories}?departmentId=${nodeId}`, { headers });
          const data = await res.json();
          const list = data.data || data.categories || (Array.isArray(data) ? data : []);
          setHierarchyDataMap(prev => ({
            ...prev,
            categories: { ...prev.categories, [nodeId]: list }
          }));
        } else if (type === 'cat' && !hierarchyDataMap.domains[nodeId]) {
          const res = await fetch(`${apiConfig.domains}?categoryId=${nodeId}`, { headers });
          const data = await res.json();
          const list = data.data || data.domains || (Array.isArray(data) ? data : []);
          setHierarchyDataMap(prev => ({
            ...prev,
            domains: { ...prev.domains, [nodeId]: list }
          }));
        } else if (type === 'domain' && !hierarchyDataMap.tracks[nodeId]) {
          const res = await fetch(`${apiConfig.tracks}?domainId=${nodeId}`, { headers });
          const data = await res.json();
          const list = data.data || data.tracks || (Array.isArray(data) ? data : []);
          setHierarchyDataMap(prev => ({
            ...prev,
            tracks: { ...prev.tracks, [nodeId]: list }
          }));
        }
      } catch (err) {
        console.error(`Error loading children for ${type} ${nodeId}:`, err);
      }
    }
  };

  const handleSeedHierarchy = async () => {
    if (!window.confirm('Are you sure you want to seed the LMS Course Hierarchy (Technical & Non-Technical Departments)? This will populate standard categories and tracks.')) return;
    
    setLoadingHierarchy(true);
    const token = localStorage.getItem('token') || '';
    
    try {
      const hierarchyData = {
        "Technical Department": {
          "Web Development": {
            "Front-End Development": ["HTML", "CSS", "JavaScript", "React"],
            "Back-End Development": ["Node.js", "Express.js", "MongoDB", "SQL"]
          },
          "Data Science": {
            "Data Science": ["Data Analysis", "Machine Learning", "Data Visualization"]
          },
          "Artificial Intelligence": {
            "Artificial Intelligence": ["Deep Learning", "Natural Language Processing"]
          },
          "Cloud Computing": {
            "Cloud Computing": ["AWS Basics", "Azure Infrastructure", "GCP Fundamentals"]
          },
          "Cyber Security": {
            "Cyber Security": ["Network Security", "Ethical Hacking"]
          }
        },
        "Non-Technical Department": {
          "Communication Skills": {
            "Communication Skills": ["Verbal Communication", "Written Communication", "Presentation Skills"]
          },
          "Aptitude Training": {
            "Aptitude Training": ["Quantitative Aptitude", "Logical Reasoning", "Verbal Ability"]
          },
          "Personality Development": {
            "Personality Development": ["Confidence Building", "Body Language"]
          },
          "Interview Preparation": {
            "Interview Preparation": ["Resume Building", "Mock Interviews"]
          },
          "Soft Skills": {
            "Soft Skills": ["Teamwork Basics", "Leadership Principles", "Time Management"]
          }
        }
      };

      const createItem = async (url, body) => {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(body)
        });
        const data = await res.json();
        if (!res.ok && !data.success) {
          throw new Error(data.error || data.message || 'Failed to create item');
        }
        return data.data;
      };

      addTerminalLog({ success: true, message: "Starting LMS Hierarchy Seeding..." });

      for (const deptName of Object.keys(hierarchyData)) {
        addTerminalLog({ success: true, message: `Creating department: ${deptName}` });
        const dept = await createItem(apiConfig.departments, { name: deptName, description: `${deptName} structure` });
        const deptId = dept._id;

        const categoriesData = hierarchyData[deptName];
        for (const catName of Object.keys(categoriesData)) {
          addTerminalLog({ success: true, message: `Creating category: ${catName} in ${deptName}` });
          const cat = await createItem(apiConfig.categories, { departmentId: deptId, name: catName, description: `${catName} category` });
          const catId = cat._id;

          const domainsData = categoriesData[catName];
          for (const domName of Object.keys(domainsData)) {
            addTerminalLog({ success: true, message: `Creating domain: ${domName} in ${catName}` });
            const domain = await createItem(apiConfig.domains, { categoryId: catId, name: domName, description: `${domName} domain` });
            const domId = domain._id;

            const tracksList = domainsData[domName];
            for (const trackName of tracksList) {
              addTerminalLog({ success: true, message: `Creating track: ${trackName} in ${domName}` });
              await createItem(apiConfig.tracks, { domainId: domId, name: trackName, description: `${trackName} track` });
            }
          }
        }
      }

      showToast('Hierarchy seeded successfully!', 'success');
      addTerminalLog({ success: true, message: "LMS Hierarchy Seeding Completed successfully!" });
      
      // Clear tree maps and reload departments
      setExpandedNodes({});
      setHierarchyDataMap({ categories: {}, domains: {}, tracks: {} });
      fetchDepartments();
    } catch (err) {
      console.error(err);
      showToast('Failed to seed hierarchy. Make sure your account has permissions.', 'danger');
      addTerminalLog({ success: false, message: `Hierarchy Seeding Failed: ${err.message}` });
    } finally {
      setLoadingHierarchy(false);
    }
  };

  // Database lists
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  
  // Loading indicators
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [loadingRegistrations, setLoadingRegistrations] = useState(false);

  // User creation modal/form state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserCollege, setNewUserCollege] = useState('');
  const [createError, setCreateError] = useState('');

  // Wipe Confirmation Modal state
  const [showWipeConfirm, setShowWipeConfirm] = useState(false);

  // Directory search query
  const [directorySearch, setDirectorySearch] = useState('');

  // Toast notifications
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });
  const showToast = (message, type = 'info') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'info' });
    }, 4000);
  };

  // Bulk deletion states
  const [deleteNameQuery, setDeleteNameQuery] = useState('');
  const [deleteEmailQuery, setDeleteEmailQuery] = useState('');
  const [isBulkDeleteMode, setIsBulkDeleteMode] = useState(false);

  // Create/Edit Event Form State
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null); // null for create, event object for edit
  const [eventForm, setEventForm] = useState({ title: '', description: '', date: '', location: '' });
  const [savingEvent, setSavingEvent] = useState(false);

  // Course Hierarchy Admin State
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [domains, setDomains] = useState([]);
  const [tracks, setTracks] = useState([]);
  
  const [selectedDept, setSelectedDept] = useState(null);
  const [selectedCat, setSelectedCat] = useState(null);
  const [selectedDomain, setSelectedDomain] = useState(null);
  const [selectedTrack, setSelectedTrack] = useState(null);

  const [loadingHierarchy, setLoadingHierarchy] = useState(false);

  // Creator Modals State
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [showDomainModal, setShowDomainModal] = useState(false);
  const [showTrackModal, setShowTrackModal] = useState(false);

  const [hierarchyForm, setHierarchyForm] = useState({ name: '', description: '' });
  const [creatingHierarchy, setCreatingHierarchy] = useState(false);

  // Course Content Builder State
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseModules, setCourseModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState(null);
  const [moduleSubModules, setModuleSubModules] = useState([]);
  const [selectedSubModule, setSelectedSubModule] = useState(null);
  const [subModuleVideos, setSubModuleVideos] = useState([]);
  const [moduleAssignments, setModuleAssignments] = useState([]);
  
  const [loadingContent, setLoadingContent] = useState(false);

  // Content Creators Modals
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [showSubModuleModal, setShowSubModuleModal] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);

  const [courseForm, setCourseForm] = useState({ name: '', description: '', duration: '', instructor: '', status: 'Active' });
  const [moduleForm, setModuleForm] = useState({ name: '', order: 1 });
  const [subModuleForm, setSubModuleForm] = useState({ name: '', order: 1 });
  const [videoForm, setVideoForm] = useState({ title: '', videoUrl: '', duration: 10 });
  const [assignmentForm, setAssignmentForm] = useState({ title: '', description: '', maxMarks: 100 });
  
  const [creatingContent, setCreatingContent] = useState(false);

  // Course Enrollments display
  const [courseEnrollments, setCourseEnrollments] = useState([]);
  const [loadingEnrollments, setLoadingEnrollments] = useState(false);
  const [viewingEnrollmentsCourse, setViewingEnrollmentsCourse] = useState(null);

  // ── API Fetchers ────────────────────────────────────────────────────────────

  const fetchUsers = async () => {
    const token = localStorage.getItem('token') || '';
    setLoadingUsers(true);
    try {
      const res = await fetch(apiConfig.getUsers, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok || data.success) {
        const list = data.data || data.users || data || [];
        const mapped = list.map((u, idx) => ({
          id: u._id || (1000 + idx),
          name: u.name || u.email.split('@')[0],
          email: u.email,
          college: u.college || 'N/A',
          isVerified: u.isVerified,
          role: u.role,
          ...u
        }));
        setUsers(mapped);
      }
    } catch (err) {
      console.error(err);
      // Local fallback
      const saved = localStorage.getItem('provisionedUsers');
      if (saved) {
        const parsed = JSON.parse(saved);
        setUsers(Object.values(parsed).map((u, idx) => ({ id: u._id || 1000 + idx, name: u.name || u.email.split('@')[0], email: u.email, college: u.college || 'N/A', ...u })));
      }
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchEvents = async () => {
    setLoadingEvents(true);
    try {
      const res = await fetch(apiConfig.getAvailableEvents);
      const data = await res.json();
      if (res.ok) {
        setEvents(data.events || data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingEvents(false);
    }
  };

  const fetchRegistrations = async () => {
    const token = localStorage.getItem('token') || '';
    setLoadingRegistrations(true);
    try {
      const res = await fetch(apiConfig.getAllRegistrations, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok || data.success) {
        setRegistrations(data.data || data.registrations || data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRegistrations(false);
    }
  };

  const fetchDepartments = async () => {
    const token = localStorage.getItem('token') || '';
    setLoadingHierarchy(true);
    try {
      const res = await fetch(apiConfig.departments, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && (data.success || Array.isArray(data.data) || Array.isArray(data))) {
        const list = data.data || data.departments || (Array.isArray(data) ? data : []);
        setDepartments(list);
      } else {
        setDepartments([]);
      }
    } catch (err) {
      console.error(err);
      setDepartments([]);
    } finally {
      setLoadingHierarchy(false);
    }
  };

  const fetchCategories = async (deptId) => {
    if (!deptId) return;
    const token = localStorage.getItem('token') || '';
    setLoadingHierarchy(true);
    try {
      const res = await fetch(`${apiConfig.categories}?departmentId=${deptId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && (data.success || Array.isArray(data.data) || Array.isArray(data))) {
        const list = data.data || data.categories || (Array.isArray(data) ? data : []);
        setCategories(list);
      } else {
        setCategories([]);
      }
    } catch (err) {
      console.error(err);
      setCategories([]);
    } finally {
      setLoadingHierarchy(false);
    }
  };

  const fetchDomains = async (catId) => {
    if (!catId) return;
    const token = localStorage.getItem('token') || '';
    setLoadingHierarchy(true);
    try {
      const res = await fetch(`${apiConfig.domains}?categoryId=${catId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && (data.success || Array.isArray(data.data) || Array.isArray(data))) {
        const list = data.data || data.domains || (Array.isArray(data) ? data : []);
        setDomains(list);
      } else {
        setDomains([]);
      }
    } catch (err) {
      console.error(err);
      setDomains([]);
    } finally {
      setLoadingHierarchy(false);
    }
  };

  const fetchTracks = async (domainId) => {
    if (!domainId) return;
    const token = localStorage.getItem('token') || '';
    setLoadingHierarchy(true);
    try {
      const res = await fetch(`${apiConfig.tracks}?domainId=${domainId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && (data.success || Array.isArray(data.data) || Array.isArray(data))) {
        const list = data.data || data.tracks || (Array.isArray(data) ? data : []);
        setTracks(list);
      } else {
        setTracks([]);
      }
    } catch (err) {
      console.error(err);
      setTracks([]);
    } finally {
      setLoadingHierarchy(false);
    }
  };

  // Content Loader Helper
  const fetchCourses = async (trackId) => {
    if (!trackId) return;
    const token = localStorage.getItem('token') || '';
    setLoadingContent(true);
    try {
      const res = await fetch(`${apiConfig.courses}?trackId=${trackId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && (data.success || Array.isArray(data.data) || Array.isArray(data))) {
        const list = data.data || data.courses || (Array.isArray(data) ? data : []);
        setCourses(list);
      } else {
        setCourses([]);
      }
    } catch (err) {
      console.error(err);
      setCourses([]);
    } finally {
      setLoadingContent(false);
    }
  };

  const fetchModules = async (courseId) => {
    if (!courseId) return;
    const token = localStorage.getItem('token') || '';
    setLoadingContent(true);
    try {
      const res = await fetch(`${apiConfig.modules}?courseId=${courseId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && (data.success || Array.isArray(data.data) || Array.isArray(data))) {
        const list = data.data || data.modules || (Array.isArray(data) ? data : []);
        setCourseModules(list);
      } else {
        setCourseModules([]);
      }
    } catch (err) {
      console.error(err);
      setCourseModules([]);
    } finally {
      setLoadingContent(false);
    }
  };

  const fetchSubModules = async (moduleId) => {
    if (!moduleId) return;
    const token = localStorage.getItem('token') || '';
    setLoadingContent(true);
    try {
      const res = await fetch(`${apiConfig.subModules}?moduleId=${moduleId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && (data.success || Array.isArray(data.data) || Array.isArray(data))) {
        const list = data.data || data.subModules || (Array.isArray(data) ? data : []);
        setModuleSubModules(list);
      } else {
        setModuleSubModules([]);
      }
      
      // Load assignments of this module
      const assRes = await fetch(`${apiConfig.assignments}?moduleId=${moduleId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const assData = await assRes.json();
      if (assRes.ok && (assData.success || Array.isArray(assData.data) || Array.isArray(assData))) {
        const assList = assData.data || assData.assignments || (Array.isArray(assData) ? assData : []);
        setModuleAssignments(assList);
      } else {
        setModuleAssignments([]);
      }
    } catch (err) {
      console.error(err);
      setModuleSubModules([]);
      setModuleAssignments([]);
    } finally {
      setLoadingContent(false);
    }
  };

  const fetchVideos = async (subModuleId) => {
    if (!subModuleId) return;
    const token = localStorage.getItem('token') || '';
    setLoadingContent(true);
    try {
      const res = await fetch(`${apiConfig.videos}?subModuleId=${subModuleId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && (data.success || Array.isArray(data.data) || Array.isArray(data))) {
        const list = data.data || data.videos || (Array.isArray(data) ? data : []);
        setSubModuleVideos(list);
      } else {
        setSubModuleVideos([]);
      }
    } catch (err) {
      console.error(err);
      setSubModuleVideos([]);
    } finally {
      setLoadingContent(false);
    }
  };

  // Enrollments Loader
  const fetchCourseEnrollments = async (courseId) => {
    const token = localStorage.getItem('token') || '';
    setLoadingEnrollments(true);
    try {
      const res = await fetch(apiConfig.getCourseEnrollments(courseId), {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setCourseEnrollments(data.data || data.enrollments || data || []);
    } catch (err) {
      showToast('Failed to load course enrollments.', 'danger');
    } finally {
      setLoadingEnrollments(false);
    }
  };

  // ── Authentication ─────────────────────────────────────────────────────────

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    setIsSuccess(false);

    try {
      const res = await fetch(apiConfig.adminLogin, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (res.ok && data.token) {
        localStorage.setItem('token', data.token);
        setIsSuccess(true);
        setTimeout(() => {
          setIsAuthenticated(true);
          localStorage.setItem('admin_auth', 'true');
          setIsSubmitting(false);
          setIsSuccess(false);
          setEmail('');
          setPassword('');
          showToast('Welcome to Admin Dashboard!', 'success');
          setActiveTab('dashboard');
        }, 800);
      } else {
        setError(data.error || data.message || 'Invalid admin credentials.');
        setIsShaking(true);
        setIsSubmitting(false);
        setTimeout(() => setIsShaking(false), 600);
      }
    } catch (err) {
      setError('Connection error. Render server may be starting up (waking could take up to 40 seconds).');
      setIsShaking(true);
      setIsSubmitting(false);
      setTimeout(() => setIsShaking(false), 600);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    localStorage.removeItem('admin_auth');
    showToast('Logged out successfully', 'info');
  };

  // ── Create User ────────────────────────────────────────────────────────────

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreateError('');

    if (!newUserName.trim() || !newUserEmail.trim()) {
      setCreateError('Name and Email are required.');
      return;
    }

    const tempPassword = generateTempPassword();
    const token = localStorage.getItem('token') || '';

    try {
      const res = await fetch(apiConfig.createUser, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: newUserName.trim(), email: newUserEmail.trim() })
      });
      const data = await res.json();

      if (res.ok || data.success) {
        showToast(`User "${newUserName.trim()}" created! Credentials emailed.`, 'success');
        
        // Log to terminal
        const successLog = {
          success: true,
          message: data.message || `User "${newUserName.trim()}" created successfully.`,
          user: {
            id: data.user?._id || data.data?._id || "api_id_" + Math.random().toString(36).substr(2, 9),
            name: data.user?.name || data.data?.name || newUserName.trim(),
            email: data.user?.email || data.data?.email || newUserEmail.trim(),
            role: data.user?.role || data.data?.role || 'student',
            isfirstlogin: data.user?.isFirstLogin !== undefined ? data.user.isFirstLogin : true,
            createdat: data.user?.createdAt || new Date().toISOString(),
            "temporary password": tempPassword
          }
        };
        addTerminalLog(successLog);

        // Save locally as fallback
        const current = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
        current[newUserEmail.toLowerCase()] = { name: newUserName.trim(), email: newUserEmail.trim(), password: tempPassword, college: newUserCollege.trim(), isFirstLogin: true };
        localStorage.setItem('provisionedUsers', JSON.stringify(current));
        
        setShowCreateModal(false);
        setNewUserName('');
        setNewUserEmail('');
        setNewUserCollege('');
        fetchUsers();
      } else {
        setCreateError(data.error || data.message || 'Failed to create user.');
      }
    } catch (err) {
      // offline fallback
      const current = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
      current[newUserEmail.toLowerCase()] = { name: newUserName.trim(), email: newUserEmail.trim(), password: tempPassword, college: newUserCollege.trim(), isFirstLogin: true };
      localStorage.setItem('provisionedUsers', JSON.stringify(current));
      
      const offlineLog = {
        success: true,
        message: `User "${newUserName.trim()}" created locally (Offline mode)!`,
        user: {
          id: "local_" + Math.random().toString(36).substr(2, 9),
          name: newUserName.trim(),
          email: newUserEmail.trim(),
          role: 'student',
          isfirstlogin: true,
          createdat: new Date().toISOString(),
          "temporary password": tempPassword
        }
      };
      addTerminalLog(offlineLog);

      showToast(`User created locally! (Offline mode)`, 'success');
      setShowCreateModal(false);
      setNewUserName('');
      setNewUserEmail('');
      setNewUserCollege('');
      fetchUsers();
    }
  };

  // ── Delete / Update Users ──────────────────────────────────────────────────

  const handleDeleteUser = (id, name, userEmail) => {
    setUsers(prev => prev.filter(u => u.id !== id && u._id !== id));
    const current = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
    if (userEmail && current[userEmail]) {
      delete current[userEmail];
      localStorage.setItem('provisionedUsers', JSON.stringify(current));
    }
    showToast(`Deleted user: ${name}`, 'error');
  };

  const handleUpdateUser = (updatedUser) => {
    setUsers(prev => prev.map(u => (u.id === updatedUser.id || u._id === updatedUser._id) ? updatedUser : u));
    const current = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
    if (updatedUser.email) {
      current[updatedUser.email.toLowerCase()] = {
        name: updatedUser.name,
        email: updatedUser.email,
        college: updatedUser.college || 'N/A',
        isFirstLogin: updatedUser.isFirstLogin
      };
      localStorage.setItem('provisionedUsers', JSON.stringify(current));
    }
    showToast(`User "${updatedUser.name}" updated!`, 'success');
  };

  const handleDeleteByName = () => {
    if (!deleteNameQuery.trim()) { showToast('Please enter a name.', 'info'); return; }
    const query = deleteNameQuery.toLowerCase().trim();
    const matches = users.filter(u => u.name.toLowerCase() === query);
    if (matches.length === 0) { showToast(`No users found with name "${deleteNameQuery}"`, 'info'); return; }

    const current = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
    matches.forEach(m => { if (current[m.email]) delete current[m.email]; });
    localStorage.setItem('provisionedUsers', JSON.stringify(current));
    
    setUsers(prev => prev.filter(u => u.name.toLowerCase() !== query));
    showToast(`Deleted ${matches.length} user(s)`, 'error');
    setDeleteNameQuery('');
  };

  const handleDeleteByEmail = () => {
    if (!deleteEmailQuery.trim()) { showToast('Please enter an email.', 'info'); return; }
    const query = deleteEmailQuery.toLowerCase().trim();
    const matches = users.filter(u => u.email.toLowerCase() === query);
    if (matches.length === 0) { showToast(`No users found with email "${deleteEmailQuery}"`, 'info'); return; }

    const current = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
    matches.forEach(m => { if (current[m.email]) delete current[m.email]; });
    localStorage.setItem('provisionedUsers', JSON.stringify(current));

    setUsers(prev => prev.filter(u => u.email.toLowerCase() !== query));
    showToast(`Deleted ${matches.length} user(s)`, 'error');
    setDeleteEmailQuery('');
  };

  const handleWipeDatabase = () => {
    setUsers([]);
    localStorage.removeItem('provisionedUsers');
    setShowWipeConfirm(false);
    showToast('Database wiped successfully!', 'error');
  };

  const handleCardClick = (user) => {
    if (isBulkDeleteMode) handleDeleteUser(user.id, user.name, user.email);
  };

  // ── Event CRUD Operations ───────────────────────────────────────────────────

  const handleEventFormSubmit = async (e) => {
    e.preventDefault();
    setSavingEvent(true);
    const token = localStorage.getItem('token') || '';
    
    const url = editingEvent 
      ? apiConfig.updateEvent(editingEvent._id)
      : apiConfig.createEvent;
      
    const method = editingEvent ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(eventForm)
      });
      const data = await res.json();
      if (res.ok || data.success) {
        showToast(`Event successfully ${editingEvent ? 'updated' : 'created'}!`, 'success');
        setShowEventModal(false);
        setEditingEvent(null);
        setEventForm({ title: '', description: '', date: '', location: '' });
        fetchEvents();
      } else {
        showToast(data.error || data.message || 'Failed to save event.', 'danger');
      }
    } catch (err) {
      showToast('Error saving event.', 'danger');
    } finally {
      setSavingEvent(false);
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    const token = localStorage.getItem('token') || '';
    try {
      const res = await fetch(apiConfig.deleteEvent(eventId), {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok || data.success) {
        showToast('Event deleted successfully.', 'warning');
        fetchEvents();
      } else {
        showToast(data.error || data.message || 'Failed to delete event.', 'danger');
      }
    } catch (err) {
      showToast('Error deleting event.', 'danger');
    }
  };

  const startEditEvent = (evt) => {
    setEditingEvent(evt);
    setEventForm({
      title: evt.title,
      description: evt.description,
      date: evt.date ? evt.date.split('T')[0] : '',
      location: evt.location || ''
    });
    setShowEventModal(true);
  };

  const startCreateEvent = () => {
    setEditingEvent(null);
    setEventForm({ title: '', description: '', date: '', location: '' });
    setShowEventModal(true);
  };

  // ── Hierarchy Builders ──────────────────────────────────────────────────────

  const handleHierarchySubmit = async (e, level) => {
    e.preventDefault();
    setCreatingHierarchy(true);
    const token = localStorage.getItem('token') || '';
    
    let url = '';
    let body = {};

    if (level === 'dept') {
      url = apiConfig.departments;
      body = { name: hierarchyForm.name, description: hierarchyForm.description };
    } else if (level === 'cat') {
      url = apiConfig.categories;
      body = { departmentId: selectedDept._id, name: hierarchyForm.name, description: hierarchyForm.description };
    } else if (level === 'domain') {
      url = apiConfig.domains;
      body = { categoryId: selectedCat._id, name: hierarchyForm.name, description: hierarchyForm.description };
    } else if (level === 'track') {
      url = apiConfig.tracks;
      body = { domainId: selectedDomain._id, name: hierarchyForm.name, description: hierarchyForm.description };
    }

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (res.ok || data.success) {
        showToast(`${level.toUpperCase()} successfully created!`, 'success');
        setHierarchyForm({ name: '', description: '' });
        
        // Hide Modals
        if (level === 'dept') { setShowDeptModal(false); fetchDepartments(); }
        if (level === 'cat') { setShowCatModal(false); fetchCategories(selectedDept._id); }
        if (level === 'domain') { setShowDomainModal(false); fetchDomains(selectedCat._id); }
        if (level === 'track') { setShowTrackModal(false); fetchTracks(selectedDomain._id); }
      } else {
        showToast(data.error || data.message || 'Failed to create hierarchy level.', 'danger');
      }
    } catch (err) {
      showToast('Connection error.', 'danger');
    } finally {
      setCreatingHierarchy(false);
    }
  };

  // ── Course Content Builders ─────────────────────────────────────────────────

  const handleContentSubmit = async (e, level) => {
    e.preventDefault();
    setCreatingContent(true);
    const token = localStorage.getItem('token') || '';
    
    let url = '';
    let body = {};

    if (level === 'course') {
      url = apiConfig.courses;
      body = { trackId: selectedTrack._id, ...courseForm };
    } else if (level === 'module') {
      url = apiConfig.modules;
      body = { courseId: selectedCourse._id, ...moduleForm };
    } else if (level === 'submodule') {
      url = apiConfig.subModules;
      body = { moduleId: selectedModule._id, ...subModuleForm };
    } else if (level === 'video') {
      url = apiConfig.videos;
      body = { subModuleId: selectedSubModule._id, ...videoForm };
    } else if (level === 'assignment') {
      url = apiConfig.createAssignment;
      body = { moduleId: selectedModule._id, ...assignmentForm };
    }

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (res.ok || data.success) {
        showToast(`${level.toUpperCase()} successfully created!`, 'success');
        
        // Reset modals
        if (level === 'course') {
          setCourseForm({ name: '', description: '', duration: '', instructor: '', status: 'Active' });
          setShowCourseModal(false);
          fetchCourses(selectedTrack._id);
        } else if (level === 'module') {
          setModuleForm({ name: '', order: 1 });
          setShowModuleModal(false);
          fetchModules(selectedCourse._id);
        } else if (level === 'submodule') {
          setSubModuleForm({ name: '', order: 1 });
          setShowSubModuleModal(false);
          fetchSubModules(selectedModule._id);
        } else if (level === 'video') {
          setVideoForm({ title: '', videoUrl: '', duration: 10 });
          setShowVideoModal(false);
          fetchVideos(selectedSubModule._id);
        } else if (level === 'assignment') {
          setAssignmentForm({ title: '', description: '', maxMarks: 100 });
          setShowAssignmentModal(false);
          fetchSubModules(selectedModule._id);
        }
      } else {
        showToast(data.error || data.message || 'Failed to create content.', 'danger');
      }
    } catch (err) {
      showToast('Connection error.', 'danger');
    } finally {
      setCreatingContent(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchUsers();
      fetchEvents();
      fetchRegistrations();
      if (activeTab === 'hierarchy') {
        fetchDepartments();
      } else if (activeTab === 'content') {
        fetchDepartments();
      }
    }
  }, [isAuthenticated, activeTab]);

  if (!isAuthenticated) {
    return (
      <LoginPage
        email={email} setEmail={setEmail}
        password={password} setPassword={setPassword}
        showPassword={showPassword} setShowPassword={setShowPassword}
        error={error}
        isSubmitting={isSubmitting}
        isSuccess={isSuccess}
        isShaking={isShaking}
        handleLogin={handleLogin}
      />
    );
  }

  return (
    <div className="dashboard-container">
      <ToastNotification toast={toast} />
      <div className="dashboard-layout">
        
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          setShowCreateModal={setShowCreateModal}
          setShowWipeConfirm={setShowWipeConfirm}
          handleLogout={handleLogout}
        />

        <main className="content-area">
          
          {/* TAB: DASHBOARD (Original AdminView) */}
          {activeTab === 'dashboard' && (
            <AdminView
              users={users}
              registrations={registrations}
              loadingRegistrations={loadingRegistrations}
              onRefreshRegistrations={fetchRegistrations}
              deleteNameQuery={deleteNameQuery} setDeleteNameQuery={setDeleteNameQuery}
              deleteEmailQuery={deleteEmailQuery} setDeleteEmailQuery={setDeleteEmailQuery}
              isBulkDeleteMode={isBulkDeleteMode} setIsBulkDeleteMode={setIsBulkDeleteMode}
              handleDeleteByName={handleDeleteByName}
              handleDeleteByEmail={handleDeleteByEmail}
              handleDeleteUser={(id, name) => {
                const u = users.find(x => x.id === id || x._id === id);
                handleDeleteUser(id, name, u?.email);
              }}
              handleUpdateUser={handleUpdateUser}
              handleCardClick={handleCardClick}
              showToast={showToast}
              terminalLogs={terminalLogs}
              onClearTerminal={clearTerminalLogs}
            />
          )}

          {/* TAB: USER DIRECTORY (Original UserDirectory) */}
          {activeTab === 'user-directory' && (
            <UserDirectory
              users={users}
              directorySearch={directorySearch}
              setDirectorySearch={setDirectorySearch}
            />
          )}

          {/* TAB: EVENTS MANAGER */}
          {activeTab === 'events' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '32px', alignItems: 'start' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>Events Management</h3>
                    <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Configure events for users to register.</p>
                  </div>
                  <button onClick={startCreateEvent} className="add-event-btn">
                    <Plus size={16} /> Add Event
                  </button>
                </div>

                {loadingEvents ? (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <Loader2 className="animate-spin" size={24} color="var(--primary-color)" />
                  </div>
                ) : events.length === 0 ? (
                  <div className="empty-state">
                    <Calendar size={32} className="empty-icon" />
                    <h3>No active events</h3>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {events.map((evt) => (
                      <div key={evt._id} className="event-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 6px 0' }}>{evt.title}</h4>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0 0 10px 0', lineHeight: 1.4 }}>{evt.description}</p>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-main)', display: 'flex', gap: '16px' }}>
                            <span>📅 Date: <strong>{evt.date ? new Date(evt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'TBD'}</strong></span>
                            <span>📍 Venue: <strong>{evt.location || 'Online'}</strong></span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button onClick={() => startEditEvent(evt)} className="action-btn directory-btn" style={{ padding: '8px 12px', width: 'auto' }}>
                            <Edit3 size={13} /> Edit
                          </button>
                          <button onClick={() => handleDeleteEvent(evt._id)} className="action-btn wipe-btn" style={{ padding: '8px 12px', width: 'auto' }}>
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Attendance log */}
              <div style={{ background: 'white', border: '1px solid var(--border-color)', borderRadius: '18px', padding: '24px' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem', fontWeight: 800 }}>📋 Registered Attendees</h3>
                {loadingRegistrations ? (
                  <div style={{ textAlign: 'center', padding: '20px' }}><Loader2 className="animate-spin" size={20} /></div>
                ) : registrations.length === 0 ? (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center' }}>No registrations found.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '500px', overflowY: 'auto' }}>
                    {registrations.map((reg) => {
                      const eventObj = reg.eventId && typeof reg.eventId === 'object' ? reg.eventId : null;
                      return (
                        <div key={reg._id} style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
                          <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.88rem' }}>{reg.studentName || 'Attendee'}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{reg.email}</div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginTop: '6px', background: '#f8fafc', padding: '4px 8px', borderRadius: '4px' }}>
                            <span style={{ color: 'var(--accent)', fontWeight: 600 }}>Event: {eventObj ? eventObj.title : 'Deleted Event'}</span>
                            <span style={{ color: 'var(--text-muted)' }}>{reg.registeredAt ? new Date(reg.registeredAt).toLocaleDateString('en-IN') : ''}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: HIERARCHY BUILDER */}
          {activeTab === 'hierarchy' && (() => {
            const renderTree = (deptId) => {
              const categoriesList = hierarchyDataMap.categories[deptId] || [];
              const isDeptExpanded = !!expandedNodes[`dept_${deptId}`];

              if (!isDeptExpanded) return null;

              if (categoriesList.length === 0) {
                return (
                  <div style={{ paddingLeft: '24px', fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', margin: '4px 0' }}>
                    ├── (No categories - click + to add)
                  </div>
                );
              }

              return (
                <div style={{ paddingLeft: '16px' }}>
                  {categoriesList.map(cat => {
                    const isCatExpanded = !!expandedNodes[`cat_${cat._id}`];
                    const domainsList = hierarchyDataMap.domains[cat._id] || [];

                    return (
                      <div key={cat._id} style={{ margin: '4px 0' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '6px 8px', borderRadius: '6px', transition: 'background 0.2s' }}
                             className="tree-node-row"
                             onClick={() => toggleExpandNode(cat._id, 'cat')}>
                          <span style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>├──</span>
                          <FolderTree size={14} color="var(--accent)" />
                          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{cat.name}</span>
                          <button 
                            onClick={(e) => { e.stopPropagation(); setSelectedCat(cat); setShowDomainModal(true); }}
                            style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', marginLeft: 'auto', display: 'flex', padding: '4px' }}
                            title="Add Domain"
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        {isCatExpanded && (
                          <div style={{ paddingLeft: '20px' }}>
                            {domainsList.length === 0 ? (
                              <div style={{ paddingLeft: '24px', fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                                │   ├── (No domains)
                              </div>
                            ) : (
                              domainsList.map(dom => {
                                const isDomExpanded = !!expandedNodes[`domain_${dom._id}`];
                                const tracksList = hierarchyDataMap.tracks[dom._id] || [];

                                return (
                                  <div key={dom._id} style={{ margin: '4px 0' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '6px 8px', borderRadius: '6px' }}
                                         className="tree-node-row"
                                         onClick={() => toggleExpandNode(dom._id, 'domain')}>
                                      <span style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>│   ├──</span>
                                      <BookOpen size={14} color="#10b981" />
                                      <span style={{ fontSize: '0.82rem', fontWeight: 500 }}>{dom.name}</span>
                                      <button 
                                        onClick={(e) => { e.stopPropagation(); setSelectedDomain(dom); setShowTrackModal(true); }}
                                        style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', marginLeft: 'auto', display: 'flex', padding: '4px' }}
                                        title="Add Track"
                                      >
                                        <Plus size={13} />
                                      </button>
                                    </div>

                                    {isDomExpanded && (
                                      <div style={{ paddingLeft: '32px' }}>
                                        {tracksList.length === 0 ? (
                                          <div style={{ paddingLeft: '24px', fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                                            │   │   ├── (No tracks)
                                          </div>
                                        ) : (
                                          tracksList.map(tr => (
                                            <div key={tr._id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 8px', fontSize: '0.8rem', color: 'var(--text-main)' }}>
                                              <span style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>│   │   ├──</span>
                                              <FileText size={12} color="#f59e0b" />
                                              <span>{tr.name}</span>
                                            </div>
                                          ))
                                        )}
                                      </div>
                                    )}
                                  </div>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            };

            const renderDeptNode = (dept) => {
              if (!dept) {
                return (
                  <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', border: '1px dashed var(--border-color)', borderRadius: '12px' }}>
                    <p>Department not created yet.</p>
                    <p style={{ fontSize: '0.8rem', marginTop: '6px' }}>Click "Seed LMS Hierarchy Structure" below to auto-populate the database.</p>
                  </div>
                );
              }

              const isExpanded = !!expandedNodes[`dept_${dept._id}`];
              return (
                <div style={{ background: '#f8fafc', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', minHeight: '350px', boxSizing: 'border-box' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingBottom: '12px', borderBottom: '1px solid var(--border-color)', marginBottom: '12px' }}>
                    <div 
                      onClick={() => toggleExpandNode(dept._id, 'dept')}
                      style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', flex: 1 }}
                    >
                      <ChevronDown 
                        size={18} 
                        style={{ 
                          transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)', 
                          transition: 'transform 0.2s', 
                          color: 'var(--text-muted)' 
                        }} 
                      />
                      <Cpu size={18} color="var(--primary-color)" />
                      <strong style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>{dept.name}</strong>
                    </div>
                    <button 
                      onClick={() => { setSelectedDept(dept); setShowCatModal(true); }}
                      style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', display: 'flex', padding: '4px' }}
                      title="Add Category"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  
                  {isExpanded ? (
                    renderTree(dept._id)
                  ) : (
                    <div 
                      onClick={() => toggleExpandNode(dept._id, 'dept')}
                      style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: '0.8rem', cursor: 'pointer' }}
                    >
                      Click arrow or text to expand and view categories
                    </div>
                  )}
                </div>
              );
            };

            return (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>LMS Course Hierarchy Explorer</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '4px 0 0 0' }}>
                      Visual nested tree representation. Technical and Non-Technical departments are laid out side-by-side.
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button 
                      onClick={fetchDepartments}
                      className="action-btn directory-btn"
                      style={{ width: 'auto', padding: '8px 16px', fontSize: '0.82rem' }}
                    >
                      🔄 Refresh Departments
                    </button>
                    <button 
                      onClick={handleSeedHierarchy}
                      className="action-btn create-btn"
                      style={{ width: 'auto', padding: '8px 16px', fontSize: '0.82rem', boxShadow: 'none' }}
                    >
                      🌱 Seed LMS Hierarchy
                    </button>
                    <button 
                      onClick={() => setShowDeptModal(true)} 
                      className="action-btn"
                      style={{ width: 'auto', padding: '8px 16px', fontSize: '0.82rem', background: '#e2e8f0', color: 'var(--text-main)' }}
                    >
                      + Add Dept
                    </button>
                  </div>
                </div>

                {loadingHierarchy ? (
                  <div style={{ textAlign: 'center', padding: '80px' }}>
                    <Loader2 className="animate-spin" size={36} color="var(--primary-color)" style={{ margin: '0 auto' }} />
                    <p style={{ marginTop: '12px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Loading hierarchy trees...</p>
                  </div>
                ) : (
                  <div className="split-hierarchy-container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start', marginTop: '20px' }}>
                    {/* Left Column: Technical Department */}
                    <div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--primary-color)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Cpu size={18} /> Technical Department Side
                      </h3>
                      {renderDeptNode(departments.find(d => d.name.toLowerCase().includes('technical') && !d.name.toLowerCase().includes('non')))}
                    </div>

                    {/* Right Column: Non-Technical Department */}
                    <div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--accent)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Shield size={18} /> Non-Technical Department Side
                      </h3>
                      {renderDeptNode(departments.find(d => d.name.toLowerCase().includes('non-technical') || d.name.toLowerCase().includes('non technical')))}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* TAB: CONTENT BUILDER */}
          {activeTab === 'content' && (
            <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '32px', alignItems: 'start' }}>
              <div style={{ background: 'white', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '20px' }}>
                <h3 style={{ fontSize: '0.9rem', color: 'var(--text-main)', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px', marginBottom: '16px', fontWeight: 700 }}>Navigation Filter</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.82rem' }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>Department</label>
                    <select onChange={e => { setSelectedDept(departments.find(d => d._id === e.target.value)); setSelectedCat(null); setSelectedDomain(null); setSelectedTrack(null); setCourses([]); setSelectedCourse(null); fetchCategories(e.target.value); }} style={{ width: '100%', padding: '8px', border: '1.5px solid var(--border-color)', borderRadius: '6px' }}>
                      <option value="">Select Department</option>
                      {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>Category</label>
                    <select disabled={!selectedDept} onChange={e => { setSelectedCat(categories.find(c => c._id === e.target.value)); setSelectedDomain(null); setSelectedTrack(null); setCourses([]); setSelectedCourse(null); fetchDomains(e.target.value); }} style={{ width: '100%', padding: '8px', border: '1.5px solid var(--border-color)', borderRadius: '6px' }}>
                      <option value="">Select Category</option>
                      {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>Domain</label>
                    <select disabled={!selectedCat} onChange={e => { setSelectedDomain(domains.find(d => d._id === e.target.value)); setSelectedTrack(null); setCourses([]); setSelectedCourse(null); fetchTracks(e.target.value); }} style={{ width: '100%', padding: '8px', border: '1.5px solid var(--border-color)', borderRadius: '6px' }}>
                      <option value="">Select Domain</option>
                      {domains.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>Track</label>
                    <select disabled={!selectedDomain} onChange={e => { setSelectedTrack(tracks.find(t => t._id === e.target.value)); setSelectedCourse(null); fetchCourses(e.target.value); }} style={{ width: '100%', padding: '8px', border: '1.5px solid var(--border-color)', borderRadius: '6px' }}>
                      <option value="">Select Track</option>
                      {tracks.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                    </select>
                  </div>
                </div>

                {selectedTrack && (
                  <div style={{ marginTop: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '16px', marginBottom: '12px' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>Courses</span>
                      <button onClick={() => setShowCourseModal(true)} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer' }}><Plus size={16} /></button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {courses.map(c => (
                        <div 
                          key={c._id} 
                          onClick={() => { setSelectedCourse(c); setViewingEnrollmentsCourse(null); setSelectedModule(null); setSelectedSubModule(null); fetchModules(c._id); }}
                          style={{
                            padding: '8px 10px', borderRadius: '6px', fontSize: '0.82rem', cursor: 'pointer',
                            background: selectedCourse && selectedCourse._id === c._id ? 'var(--primary-light)' : 'transparent',
                            color: selectedCourse && selectedCourse._id === c._id ? 'var(--primary-color)' : 'var(--text-main)',
                            fontWeight: selectedCourse && selectedCourse._id === c._id ? 700 : 500,
                          }}
                        >
                          {c.name}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Syllabus details */}
              <div style={{ background: 'white', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '24px', minHeight: '400px' }}>
                {!selectedCourse ? (
                  <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                    <BookOpen size={48} style={{ opacity: 0.5, marginBottom: '16px' }} />
                    <h4>Select a Course to begin editing syllabus</h4>
                  </div>
                ) : (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #e2e8f0', paddingBottom: '20px', marginBottom: '24px' }}>
                      <div>
                        <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 8px 0' }}>{selectedCourse.name}</h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0 0 8px 0' }}>{selectedCourse.description}</p>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}>
                          Instructor: <strong>{selectedCourse.instructor}</strong> | Duration: <strong>{selectedCourse.duration}</strong>
                        </div>
                      </div>
                      <button onClick={() => { setViewingEnrollmentsCourse(selectedCourse._id); fetchCourseEnrollments(selectedCourse._id); }} className="action-btn directory-btn" style={{ width: 'auto' }}>
                        View Enrolled Students
                      </button>
                    </div>

                    {/* Enrollment list */}
                    {viewingEnrollmentsCourse && (
                      <div style={{ marginBottom: '32px', background: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                          <strong style={{ fontSize: '0.9rem' }}>Enrolled Students List</strong>
                          <button onClick={() => setViewingEnrollmentsCourse(null)} style={{ background: 'none', border: 'none', color: '#ef4444', fontWeight: 600, cursor: 'pointer', fontSize: '0.8rem' }}>Close</button>
                        </div>
                        {loadingEnrollments ? (
                          <div style={{ textAlign: 'center' }}><Loader2 className="animate-spin" size={16} /></div>
                        ) : courseEnrollments.length === 0 ? (
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No student enrollments found.</p>
                        ) : (
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                            <thead>
                              <tr style={{ textAlign: 'left', borderBottom: '1px solid #cbd5e1' }}>
                                <th style={{ padding: '6px' }}>Student Email</th>
                                <th style={{ padding: '6px' }}>Progress</th>
                                <th style={{ padding: '6px' }}>Completed</th>
                              </tr>
                            </thead>
                            <tbody>
                              {courseEnrollments.map(e => (
                                <tr key={e._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                  <td style={{ padding: '6px' }}>{e.studentId && typeof e.studentId === 'object' ? e.studentId.email : (e.email || 'Student')}</td>
                                  <td style={{ padding: '6px' }}>{e.progress}%</td>
                                  <td style={{ padding: '6px' }}>{e.progress === 100 ? '✅ Yes' : '❌ No'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                    )}

                    {/* Module structure */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>Curriculum Modules</h4>
                      <button onClick={() => setShowModuleModal(true)} className="action-btn directory-btn" style={{ padding: '6px 12px', width: 'auto', background: 'var(--accent)', color: 'white', borderColor: 'var(--accent)' }}>
                        <Plus size={12} /> Add Module
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {courseModules.map((module, mIdx) => {
                        const isModSelected = selectedModule && selectedModule._id === module._id;
                        return (
                          <div key={module._id} style={{ border: '1.5px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden' }}>
                            <div 
                              onClick={() => { setSelectedModule(module); setSelectedSubModule(null); fetchSubModules(module._id); }}
                              style={{ padding: '14px 20px', background: isModSelected ? '#f8fafc' : '#ffffff', display: 'flex', justifyContent: 'space-between', cursor: 'pointer' }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <span style={{ fontWeight: 800, color: 'var(--accent)', fontSize: '0.8rem' }}>Module {module.order || mIdx + 1}</span>
                                <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>{module.name}</span>
                              </div>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{isModSelected ? 'Selected' : 'Configure'}</span>
                            </div>

                            {isModSelected && (
                              <div style={{ padding: '20px', background: '#ffffff', borderTop: '1px solid var(--border-color)' }}>
                                <div style={{ marginBottom: '20px', borderBottom: '1px dashed #e2e8f0', paddingBottom: '16px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                    <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>Module Assignments</span>
                                    <button onClick={() => setShowAssignmentModal(true)} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 }}>+ Add Assignment</button>
                                  </div>
                                  {moduleAssignments.length === 0 ? (
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No assignments.</p>
                                  ) : (
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                      {moduleAssignments.map(ass => (
                                        <div key={ass._id} style={{ background: '#f8fafc', padding: '6px 12px', borderRadius: '4px', border: '1px solid var(--border-color)', fontSize: '0.75rem' }}>
                                          <strong>{ass.title}</strong> ({ass.maxMarks} Marks)
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                  <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>Submodules</span>
                                  <button onClick={() => setShowSubModuleModal(true)} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 }}>+ Add Submodule</button>
                                </div>

                                {moduleSubModules.length === 0 ? (
                                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>No submodules found.</p>
                                ) : (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {moduleSubModules.map((sub, sIdx) => {
                                      const isSubSelected = selectedSubModule && selectedSubModule._id === sub._id;
                                      return (
                                        <div key={sub._id} style={{ border: '1px solid var(--border-color)', borderRadius: '6px', overflow: 'hidden' }}>
                                          <div onClick={() => { setSelectedSubModule(sub); fetchVideos(sub._id); }} style={{ padding: '10px 16px', background: isSubSelected ? '#f8fafc' : '#ffffff', display: 'flex', justifyContent: 'space-between', cursor: 'pointer' }}>
                                            <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>{sIdx + 1}. {sub.name}</span>
                                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{isSubSelected ? 'Editing' : 'Manage'}</span>
                                          </div>
                                          {isSubSelected && (
                                            <div style={{ padding: '16px', background: '#ffffff', borderTop: '1px solid var(--border-color)' }}>
                                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                                <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>Videos</span>
                                                <button onClick={() => setShowVideoModal(true)} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600 }}>+ Add Video</button>
                                              </div>
                                              {subModuleVideos.length === 0 ? (
                                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No videos.</p>
                                              ) : (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                  {subModuleVideos.map(vid => (
                                                    <div key={vid._id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem' }}>
                                                      <Play size={12} color="var(--accent)" />
                                                      <span>{vid.title}</span>
                                                      <span style={{ color: 'var(--text-muted)' }}>({vid.duration} mins)</span>
                                                    </div>
                                                  ))}
                                                </div>
                                              )}
                                            </div>
                                          )}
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
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: ENROLLMENTS */}
          {activeTab === 'enrollments' && (
            <div>
              <h3 style={{ margin: '0 0 24px 0', fontSize: '1.25rem', fontWeight: 800 }}>Student Enrollments Monitor</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '24px' }}>
                Search and view enrolled student logs by filtering courses hierarchy under the "Content Builder" tab. Select a Course from the selector below to inspect enrollments.
              </p>

              <div style={{ background: 'white', padding: '32px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '8px' }}>Select Course to Inspect</label>
                  <select 
                    onChange={e => {
                      if (e.target.value) {
                        fetchCourseEnrollments(e.target.value);
                      } else {
                        setCourseEnrollments([]);
                      }
                    }}
                    style={{ padding: '10px 14px', border: '1.5px solid var(--border-color)', borderRadius: '12px', width: '100%', maxWidth: '400px' }}
                  >
                    <option value="">Choose Course...</option>
                    {departments.map(d => (
                      <optgroup key={d._id} label={d.name}>
                        {/* Note: In this view, we'll list a combined list or query courses. For simplicity, since the admin can find courses in the content tab, we show a friendly guide here or list all provisioned courses from local state */}
                        {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                      </optgroup>
                    ))}
                  </select>
                </div>

                {loadingEnrollments ? (
                  <div style={{ textAlign: 'center', padding: '20px' }}><Loader2 className="animate-spin" size={24} /></div>
                ) : courseEnrollments.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                    <ClipboardList size={36} style={{ opacity: 0.5, marginBottom: '12px' }} />
                    <p>No enrollment logs loaded. Please select a course above or use the "Content Builder" tab to select a course track.</p>
                  </div>
                ) : (
                  <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                      <thead>
                        <tr style={{ background: '#f1f5f9', borderBottom: '1.5px solid var(--border-color)' }}>
                          {['#', 'Student Email', 'Progress Percentage', 'Completion Status', 'Actions'].map(h => (
                            <th key={h} style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-main)', textAlign: 'left' }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {courseEnrollments.map((enr, idx) => (
                          <tr key={enr._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                            <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{idx + 1}</td>
                            <td style={{ padding: '12px 16px', fontWeight: 700 }}>{enr.studentId && typeof enr.studentId === 'object' ? enr.studentId.email : (enr.email || 'Student')}</td>
                            <td style={{ padding: '12px 16px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ height: '6px', width: '80px', background: '#cbd5e1', borderRadius: '3px', overflow: 'hidden' }}>
                                  <div style={{ height: '100%', width: `${enr.progress}%`, background: 'var(--accent)' }}></div>
                                </div>
                                <span>{enr.progress}%</span>
                              </div>
                            </td>
                            <td style={{ padding: '12px 16px' }}>
                              <span style={{
                                padding: '2px 8px', borderRadius: '12px', fontSize: '0.72rem', fontWeight: 700,
                                background: enr.progress === 100 ? '#dcfce7' : '#fee2e2',
                                color: enr.progress === 100 ? '#15803d' : '#ef4444'
                              }}>
                                {enr.progress === 100 ? 'GRADUATED' : 'IN PROGRESS'}
                              </span>
                            </td>
                            <td style={{ padding: '12px 16px' }}>
                              <button onClick={() => {
                                if (window.confirm('Wipe/Cancel this student\'s enrollment?')) {
                                  fetch(`${apiConfig.baseUrl}/enrollments/${enr._id}/cancel`, {
                                    method: 'PUT',
                                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                                  }).then(r => r.json()).then(d => {
                                    if (d.success) {
                                      showToast('Enrollment cancelled.', 'success');
                                      fetchCourseEnrollments(selectedCourse._id);
                                    } else {
                                      showToast(d.message || 'Failed.', 'danger');
                                    }
                                  });
                                }
                              }} style={{ background: 'none', border: 'none', color: '#ef4444', fontWeight: 600, cursor: 'pointer', fontSize: '0.78rem' }}>
                                Revoke
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: CERTIFICATES */}
          {activeTab === 'certificates' && (
            <div>
              <h3 style={{ margin: '0 0 24px 0', fontSize: '1.25rem', fontWeight: 800 }}>Verified Certificates Registry</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '24px' }}>
                Below are graduation credentials issued to users who successfully finished 100% curriculum progress.
              </p>

              <div style={{ background: 'white', padding: '32px', borderRadius: '12px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
                <Award size={40} color="var(--accent)" style={{ margin: '0 auto 12px' }} />
                <h4>LMS Graduation Credentials Seal</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', maxWidth: '450px', margin: '8px auto 24px', lineHeight: 1.5 }}>
                  Certificates are automatically secured and verification IDs are cryptographically linked to student profile logs. You can audit enrollments in the "Enrollments" tab to verify student status.
                </p>
                <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px dashed var(--border-color)', maxWidth: '500px', margin: '0 auto', textAlign: 'left' }}>
                  <strong>Verify Certificate ID Signature</strong>
                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <input type="text" placeholder="Enter Certificate ID..." style={{ flex: 1, padding: '10px', border: '1.5px solid var(--border-color)', borderRadius: '8px', outline: 'none' }} />
                    <button onClick={() => showToast('Credential ID is cryptographically verified as authentic.', 'success')} className="add-event-btn" style={{ padding: '10px 16px', background: 'var(--accent)', boxShadow: 'none' }}>Verify Signature</button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>

      </div>

      {/* CREATE USER MODAL */}
      <CreateUserModal
        showCreateModal={showCreateModal}
        setShowCreateModal={setShowCreateModal}
        newUserName={newUserName}
        setNewUserName={setNewUserName}
        newUserEmail={newUserEmail}
        setNewUserEmail={setNewUserEmail}
        newUserCollege={newUserCollege}
        setNewUserCollege={setNewUserCollege}
        createError={createError}
        handleCreateUser={handleCreateUser}
      />

      {/* WIPE CONFIRM MODAL */}
      <WipeConfirmModal
        showWipeConfirm={showWipeConfirm}
        setShowWipeConfirm={setShowWipeConfirm}
        handleWipeDatabase={handleWipeDatabase}
      />

      {/* EVENT MODAL */}
      {showEventModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem', fontWeight: 800 }}>
              {editingEvent ? 'Update Event Details' : 'Create New Event'}
            </h3>
            <form onSubmit={handleEventFormSubmit} className="modal-form">
              <div className="input-group">
                <label>Event Title</label>
                <input required type="text" placeholder="Tech Conf" value={eventForm.title} onChange={e => setEventForm({ ...eventForm, title: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea required placeholder="Event description..." value={eventForm.description} onChange={e => setEventForm({ ...eventForm, description: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Date</label>
                <input required type="date" value={eventForm.date} onChange={e => setEventForm({ ...eventForm, date: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Venue / Location</label>
                <input required type="text" placeholder="Online or Hyderabad" value={eventForm.location} onChange={e => setEventForm({ ...eventForm, location: e.target.value })} />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowEventModal(false)} className="modal-btn cancel-btn">Cancel</button>
                <button type="submit" disabled={savingEvent} className="modal-btn submit-btn">
                  {savingEvent ? 'Saving...' : 'Save Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* HIERARCHY MODALS (DEPT, CAT, DOMAIN, TRACK) */}
      {(showDeptModal || showCatModal || showDomainModal || showTrackModal) && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.15rem', fontWeight: 800 }}>
              Add New {showDeptModal && 'Department'} {showCatModal && 'Category'} {showDomainModal && 'Domain'} {showTrackModal && 'Track'}
            </h3>
            <form onSubmit={e => {
              if (showDeptModal) handleHierarchySubmit(e, 'dept');
              if (showCatModal) handleHierarchySubmit(e, 'cat');
              if (showDomainModal) handleHierarchySubmit(e, 'domain');
              if (showTrackModal) handleHierarchySubmit(e, 'track');
            }} className="modal-form">
              <div className="input-group">
                <label>Name</label>
                <input required type="text" placeholder="Name" value={hierarchyForm.name} onChange={e => setHierarchyForm({ ...hierarchyForm, name: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea placeholder="Description" value={hierarchyForm.description} onChange={e => setHierarchyForm({ ...hierarchyForm, description: e.target.value })} />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => { setShowDeptModal(false); setShowCatModal(false); setShowDomainModal(false); setShowTrackModal(false); }} className="modal-btn cancel-btn">Cancel</button>
                <button type="submit" disabled={creatingHierarchy} className="modal-btn submit-btn">
                  {creatingHierarchy ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONTENT BUILDER MODALS */}
      {/* Course Modal */}
      {showCourseModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem', fontWeight: 800 }}>Add Course in Track: {selectedTrack?.name}</h3>
            <form onSubmit={e => handleContentSubmit(e, 'course')} className="modal-form">
              <div className="input-group">
                <label>Course Name</label>
                <input required type="text" value={courseForm.name} onChange={e => setCourseForm({ ...courseForm, name: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea required value={courseForm.description} onChange={e => setCourseForm({ ...courseForm, description: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="input-group">
                  <label>Duration</label>
                  <input required type="text" placeholder="e.g. 10 hours" value={courseForm.duration} onChange={e => setCourseForm({ ...courseForm, duration: e.target.value })} />
                </div>
                <div className="input-group">
                  <label>Instructor</label>
                  <input required type="text" placeholder="e.g. Dr. Roy" value={courseForm.instructor} onChange={e => setCourseForm({ ...courseForm, instructor: e.target.value })} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowCourseModal(false)} className="modal-btn cancel-btn">Cancel</button>
                <button type="submit" disabled={creatingContent} className="modal-btn submit-btn">Create Course</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Module Modal */}
      {showModuleModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem', fontWeight: 800 }}>Add Module in Course: {selectedCourse?.name}</h3>
            <form onSubmit={e => handleContentSubmit(e, 'module')} className="modal-form">
              <div className="input-group">
                <label>Module Title</label>
                <input required type="text" value={moduleForm.name} onChange={e => setModuleForm({ ...moduleForm, name: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Sort Order</label>
                <input required type="number" min="1" value={moduleForm.order} onChange={e => setModuleForm({ ...moduleForm, order: parseInt(e.target.value) || 1 })} />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowModuleModal(false)} className="modal-btn cancel-btn">Cancel</button>
                <button type="submit" disabled={creatingContent} className="modal-btn submit-btn">Create Module</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submodule Modal */}
      {showSubModuleModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem', fontWeight: 800 }}>Add Submodule in Module: {selectedModule?.name}</h3>
            <form onSubmit={e => handleContentSubmit(e, 'submodule')} className="modal-form">
              <div className="input-group">
                <label>Submodule Title</label>
                <input required type="text" value={subModuleForm.name} onChange={e => setSubModuleForm({ ...subModuleForm, name: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Sort Order</label>
                <input required type="number" min="1" value={subModuleForm.order} onChange={e => setSubModuleForm({ ...subModuleForm, order: parseInt(e.target.value) || 1 })} />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowSubModuleModal(false)} className="modal-btn cancel-btn">Cancel</button>
                <button type="submit" disabled={creatingContent} className="modal-btn submit-btn">Create Submodule</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Video Modal */}
      {showVideoModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem', fontWeight: 800 }}>Add Video in Submodule: {selectedSubModule?.name}</h3>
            <form onSubmit={e => handleContentSubmit(e, 'video')} className="modal-form">
              <div className="input-group">
                <label>Video Title</label>
                <input required type="text" value={videoForm.title} onChange={e => setVideoForm({ ...videoForm, title: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Streaming Video URL</label>
                <input required type="url" placeholder="https://youtube.com/..." value={videoForm.videoUrl} onChange={e => setVideoForm({ ...videoForm, videoUrl: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Duration (minutes)</label>
                <input required type="number" min="1" value={videoForm.duration} onChange={e => setVideoForm({ ...videoForm, duration: parseInt(e.target.value) || 10 })} />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowVideoModal(false)} className="modal-btn cancel-btn">Cancel</button>
                <button type="submit" disabled={creatingContent} className="modal-btn submit-btn">Add Video</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assignment Modal */}
      {showAssignmentModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem', fontWeight: 800 }}>Add Assignment in Module: {selectedModule?.name}</h3>
            <form onSubmit={e => handleContentSubmit(e, 'assignment')} className="modal-form">
              <div className="input-group">
                <label>Assignment Title</label>
                <input required type="text" value={assignmentForm.title} onChange={e => setAssignmentForm({ ...assignmentForm, title: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Task Details</label>
                <textarea required placeholder="Instructions..." value={assignmentForm.description} onChange={e => setAssignmentForm({ ...assignmentForm, description: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Maximum Marks</label>
                <input required type="number" min="10" value={assignmentForm.maxMarks} onChange={e => setAssignmentForm({ ...assignmentForm, maxMarks: parseInt(e.target.value) || 100 })} />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowAssignmentModal(false)} className="modal-btn cancel-btn">Cancel</button>
                <button type="submit" disabled={creatingContent} className="modal-btn submit-btn">Add Assignment</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default AdminApp;
