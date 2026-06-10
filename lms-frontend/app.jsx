/**
 * Vortex / SkillSphere LMS Application Controller
 * Handles view transitions, navbar links, click events, form actions, and API bindings
 */

document.addEventListener('DOMContentLoaded', () => {
  // Shortcut helper to grab DOM nodes with fallback proxy to prevent null-reference runtime exceptions
  const $ = id => document.getElementById(id) || {
    addEventListener: () => {},
    style: {},
    classList: { add: () => {}, remove: () => {}, contains: () => false, toggle: () => {} },
    querySelector: () => ({ textContent: '' }),
    querySelectorAll: () => [],
    reset: () => {},
    value: '',
    placeholder: '',
    onclick: null,
    click: () => {},
    innerHTML: '',
    textContent: '',
    outerHTML: ''
  };

  // Classification helper to group departments into technical and non-technical categories
  function classifyDepartment(dept) {
    if (!dept) return 'non-technical';
    const name = (dept.name || '').toLowerCase();
    const desc = (dept.description || '').toLowerCase();
    const techKeywords = [
      'engineering', 'technical', 'tech', 'developer', 'code', 
      'programming', 'software', 'backend', 'frontend', 
      'full stack', 'fullstack', 'data', 'science', 'math', 
      'algorithms', 'computers'
    ];
    const isTech = techKeywords.some(keyword => name.includes(keyword) || desc.includes(keyword));
    return isTech ? 'technical' : 'non-technical';
  }

  // --- Initialize Event Listeners & State Subscriptions ---
  function init() {
    setupSubscriptions();
    setupNavigation();
    setupFormHandlers();
    setupUIEventHandlers();
    
    // Check if there's a verification token in the URL query parameters
    checkUrlParams();

    // Update login API badge target
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const savedEnv = localStorage.getItem('lms_api_env') || (isLocalhost ? 'local' : 'live');
    const badge = $('login-api-badge');
    if (badge) {
      if (savedEnv === 'local') {
        badge.textContent = 'API Target: Local Mock Server';
        badge.style.backgroundColor = '#10b981'; // Green
      } else {
        badge.textContent = 'API Target: Live Render Server';
        badge.style.backgroundColor = '#7c3aed'; // Purple
      }
    }
    
    // Initial view rendering
    renderView(LMS_STATE.activeView);
    updateUserSidebarCard();
  }

  // Check URL parameters (email verification link handling removed)
  function checkUrlParams() {}

  // --- State Subscriptions (Reactive UI Updates) ---
  function setupSubscriptions() {
    // Watch active view changes
    LMS_STATE.subscribe('activeView', (newView) => {
      renderView(newView);
    });

    // Watch notifications list
    LMS_STATE.subscribe('notifications', (notes) => {
      renderNotifications(notes);
    });

    // Watch user login/logout changes
    LMS_STATE.subscribe('user', (user) => {
      updateUserSidebarCard();
      if (!user) {
        // Logged out
        document.querySelectorAll('.public-only').forEach(el => el.style.display = 'block');
        document.querySelectorAll('.student-only').forEach(el => el.style.display = 'none');
        
        $('app-header').style.display = 'none';
        $('verify-pending-banner').style.display = 'none';
      } else {
        // Logged in
        document.querySelectorAll('.public-only').forEach(el => el.style.display = 'none');
        document.querySelectorAll('.student-only').forEach(el => el.style.display = 'block');
        
        $('app-header').style.display = 'flex';
        $('header-role-badge').textContent = `Role: ${user.role}`;
        $('header-role-badge').className = `badge badge-primary`;
      }
    });

    // Watch loading state
    LMS_STATE.subscribe('loading', (isLoading) => {
      const loader = $('global-loader');
      if (loader) {
        loader.style.display = isLoading ? 'flex' : 'none';
      }
    });
  }

  // --- View Router ---
  function renderView(viewName) {
    // Hide all sections
    const sections = [
      'view-home', 'view-courses', 'view-user-courses', 'view-course-details',
      'view-categories', 'view-category-details', 'view-events', 'view-event-details',
      'view-login', 'view-signup', 'view-change-password-force',
      'view-student-dashboard', 'view-course-player', 'view-student-certificates'
    ];
    
    sections.forEach(id => {
      const el = $(id);
      if (el) el.style.display = 'none';
    });

    // Update active class on top Navbar links
    const linkMap = {
      'home': 'nav-home',
      'courses': 'nav-courses',
      'course-details': 'nav-courses',
      'user-courses': 'nav-courses',
      'categories': 'nav-categories',
      'category-details': 'nav-categories',
      'events': 'nav-events',
      'event-details': 'nav-events',
      'login': 'nav-login',
      'signup': 'nav-signup',
      'student-dashboard': 'nav-dashboard',
      'certificates': 'nav-certs'
    };

    const activeLinkId = linkMap[viewName];
    document.querySelectorAll('.navbar-link').forEach(link => link.classList.remove('active'));
    if (activeLinkId) {
      const activeLink = $(activeLinkId);
      if (activeLink) activeLink.classList.add('active');
    }

    // Toggle app header
    const showHeaderViews = ['student-dashboard', 'course-player', 'certificates', 'user-courses'];
    $('app-header').style.display = showHeaderViews.includes(viewName) ? 'flex' : 'none';

    let headerTitle = "Student Dashboard";

    switch(viewName) {
      case 'home':
        loadHomeCatalog();
        $('view-home').style.display = 'block';
        break;
      case 'courses':
        loadAllCoursesCatalog();
        $('view-courses').style.display = 'block';
        break;
      case 'user-courses':
        headerTitle = "Knowledge Library";
        $('view-user-courses').style.display = 'block';
        loadHierarchyRoot();
        break;
      case 'course-details':
        loadCourseDetailsView();
        $('view-course-details').style.display = 'block';
        break;
      case 'categories':
        loadAllCategoriesCatalog();
        $('view-categories').style.display = 'block';
        break;
      case 'category-details':
        loadCategoryDetailsView();
        $('view-category-details').style.display = 'block';
        break;
      case 'events':
        loadUserEvents();
        $('view-events').style.display = 'block';
        break;
      case 'event-details':
        loadEventDetailsView();
        $('view-event-details').style.display = 'block';
        break;
      case 'login':
        $('view-login').style.display = 'block';
        break;
      case 'signup':
        $('view-signup').style.display = 'block';
        break;

      case 'change-password-force':
        $('view-change-password-force').style.display = 'block';
        break;
      
      // Logged in views
      case 'student-dashboard':
        headerTitle = "My Student Dashboard";
        $('view-student-dashboard').style.display = 'block';
        loadUserDashboard();
        break;
      case 'course-player':
        headerTitle = "Course Player";
        $('view-course-player').style.display = 'block';
        loadCoursePlayer();
        break;
      case 'certificates':
        headerTitle = "My Certifications";
        $('view-student-certificates').style.display = 'block';
        loadUserCertificates();
        break;
    }

    $('page-title').textContent = headerTitle;
  }

  // --- Navbar Header Avatar Info ---
  function updateUserSidebarCard() {
    const user = LMS_STATE.user;
    if (user) {
      const email = user.email || 'User';
      // update text if we need it later
    }
  }

  // --- Toast notifications injector ---
  function renderNotifications(notes) {
    const container = $('notification-container');
    container.innerHTML = '';
    notes.forEach(note => {
      const toast = document.createElement('div');
      toast.className = `notification-toast ${note.type}`;
      toast.innerHTML = `
        <span>${note.message}</span>
        <button class="notification-close" data-id="${note.id}">&times;</button>
      `;
      container.appendChild(toast);
    });
  }

  // --- Navigation Event Bindings ---
  function setupNavigation() {
    const navBindings = {
      'nav-logo': 'home',
      'nav-home': 'home',
      'nav-courses': 'courses',
      'nav-categories': 'categories',
      'nav-events': 'events',
      'nav-login': 'login',
      'nav-signup': 'signup',
      'nav-dashboard': 'student-dashboard',
      'nav-certs': 'certificates'
    };

    Object.entries(navBindings).forEach(([id, view]) => {
      const btn = $(id);
      if (btn && typeof btn.addEventListener === 'function') {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          // Close mobile menu if open
          $('navbar-menu').classList.remove('active');
          LMS_STATE.setState('activeView', view);
        });
      }
    });

    $('btn-hero-explore').addEventListener('click', () => {
      LMS_STATE.setState('activeView', 'courses');
    });

    $('btn-home-all-cats').addEventListener('click', () => {
      LMS_STATE.setState('activeView', 'categories');
    });

    $('link-signup-redirect').addEventListener('click', (e) => {
      e.preventDefault();
      LMS_STATE.setState('activeView', 'signup');
    });

    $('btn-signup-back-login').addEventListener('click', () => {
      LMS_STATE.setState('activeView', 'login');
    });



    $('nav-logout').addEventListener('click', (e) => {
      e.preventDefault();
      LMS_STATE.logout();
    });

    $('btn-change-password-trigger').addEventListener('click', () => {
      $('modal-change-password-user').style.display = 'flex';
    });

    // Mobile Navbar Hamburger Toggle
    const toggleBtn = $('navbar-toggle-btn');
    const menu = $('navbar-menu');
    if (toggleBtn && menu) {
      toggleBtn.addEventListener('click', () => {
        menu.classList.toggle('active');
        toggleBtn.querySelectorAll('.bar').forEach(b => b.classList.toggle('open'));
      });
    }
  }

  // --- Form Handlers ---
  function setupFormHandlers() {
    // 1. Auth Form: Login
    $('form-login').addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = $('login-email').value.trim();
      const password = $('login-password').value;

      LMS_STATE.setLoading(true);
      try {
        let res;
        let role = 'user';
        if (email.toLowerCase() === 'admin@lms.com') {
          res = await LMS_API.adminLogin(email, password);
          role = 'admin';
        } else {
          res = await LMS_API.userLogin(email, password);
        }

        const token = typeof res === 'string' ? res : res.token;
        if (res && res.isFirstLogin) {
          LMS_STATE.setState('activeView', 'change-password-force');
          LMS_STATE.showNotification('First-time login! Please set a new password.', 'warning');
        } else {
          LMS_STATE.setState('user', { email, role, token });
          LMS_STATE.setState('activeView', 'student-dashboard');
          LMS_STATE.showNotification('Logged in successfully!', 'success');
        }
      } catch (err) {
        LMS_STATE.showNotification(err.message, 'danger');

      } finally {
        LMS_STATE.setLoading(false);
      }
    });


    // 3. Auth Form: Force Password Change
    $('form-force-password').addEventListener('submit', async (e) => {
      e.preventDefault();
      const newPassword = $('force-new-password').value;
      const confirmPassword = $('force-confirm-password').value;

      if (newPassword !== confirmPassword) {
        LMS_STATE.showNotification('Passwords do not match!', 'danger');
        return;
      }

      LMS_STATE.setLoading(true);
      try {
        await LMS_API.userChangePassword(newPassword);
        LMS_STATE.showNotification('Password changed successfully! Please log in with your new password.', 'success');
        LMS_STATE.logout();
        LMS_STATE.setState('activeView', 'login');
      } catch (err) {
        LMS_STATE.showNotification(err.message, 'danger');
      } finally {
        LMS_STATE.setLoading(false);
      }
    });

    // 4. Modal Form: Change Password
    $('form-change-password-user').addEventListener('submit', async (e) => {
      e.preventDefault();
      const newPass = $('user-new-password').value;
      const confirmPass = $('user-confirm-password').value;

      if (newPass !== confirmPass) {
        LMS_STATE.showNotification('Passwords do not match!', 'danger');
        return;
      }

      LMS_STATE.setLoading(true);
      try {
        await LMS_API.userChangePassword(newPass);
        LMS_STATE.showNotification('Password updated successfully!', 'success');
        $('modal-change-password-user').style.display = 'none';
        $('form-change-password-user').reset();
      } catch (err) {
        LMS_STATE.showNotification(err.message, 'danger');
      } finally {
        LMS_STATE.setLoading(false);
      }
    });
  }

  // --- General UI Clicks Helper ---
  function setupUIEventHandlers() {
    // Notification close
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('notification-close')) {
        const id = parseInt(e.target.getAttribute('data-id'), 10);
        LMS_STATE.notifications = LMS_STATE.notifications.filter(n => n.id !== id);
        LMS_STATE.publish('notifications', LMS_STATE.notifications);
      }
    });

    // Back button inside player
    $('btn-player-back').addEventListener('click', () => {
      LMS_STATE.setState('activeView', 'user-courses');
    });

    // Dashboard links redirection
    $('link-dash-browse').addEventListener('click', (e) => {
      e.preventDefault();
      LMS_STATE.setState('activeView', 'user-courses');
    });

    // Setup API Env Select
    const envSelect = $('dev-api-env-select');
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const savedEnv = localStorage.getItem('lms_api_env') || (isLocalhost ? 'local' : 'live');
    envSelect.value = savedEnv;
    envSelect.addEventListener('change', () => {
      const selected = envSelect.value;
      localStorage.setItem('lms_api_env', selected);
      if (selected === 'local') {
        localStorage.setItem('lms_api_url', 'http://localhost:5000/api/v1');
      } else {
        localStorage.setItem('lms_api_url', 'https://brillon-tasks-1.onrender.com/api/v1');
      }
      LMS_STATE.logout();
      window.location.reload();
    });

    // Playbook Guide Drawer toggles
    $('btn-guide-trigger').addEventListener('click', () => {
      $('guide-drawer').classList.add('open');
    });

    $('btn-guide-close').addEventListener('click', () => {
      $('guide-drawer').classList.remove('open');
    });

    // Guide Drawer tabs switcher
    document.querySelectorAll('.guide-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.guide-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const targetTab = tab.getAttribute('data-tab');
        document.querySelectorAll('.guide-tab-content').forEach(card => {
          if (card.id === `tab-content-${targetTab}`) {
            card.style.display = 'block';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });

    // Dev Tools: Create Student User
    $('btn-dev-create-user').addEventListener('click', async () => {
      const name = $('dev-create-name').value.trim();
      const email = $('dev-create-email').value.trim();
      const output = $('dev-create-output');
      
      if (!LMS_STATE.user || LMS_STATE.user.role !== 'admin') {
        LMS_STATE.showNotification('Please log in as Admin (admin@lms.com) first!', 'warning');
        output.innerHTML = '<span style="color:red;">Error: You must be logged in as Admin to create a user.</span>';
        return;
      }
      
      if (!name || !email) {
        LMS_STATE.showNotification('Name and email are required!', 'warning');
        return;
      }

      LMS_STATE.setLoading(true);
      output.textContent = 'Creating user...';
      try {
        const res = await LMS_API.adminCreateUser(name, email);
        LMS_STATE.showNotification('User created successfully!', 'success');
        output.innerHTML = `<strong>Success!</strong>\nID: ${res.data._id}\nEmail: ${res.data.email}\nHashed PW: ${res.data.password.substring(0, 15)}...\nVerification Token:\n${res.data.verificationToken}`;
        $('dev-verify-token').value = res.data.verificationToken;
      } catch (err) {
        LMS_STATE.showNotification(err.message, 'danger');
        output.innerHTML = `<span style="color:red;">Error: ${err.message}</span>`;
      } finally {
        LMS_STATE.setLoading(false);
      }
    });

    // Dev Tools: Verify Student Email
    $('btn-dev-verify-user').addEventListener('click', async () => {
      const token = $('dev-verify-token').value.trim();
      const output = $('dev-verify-output');
      
      if (!token) {
        LMS_STATE.showNotification('Verification token is required!', 'warning');
        return;
      }

      LMS_STATE.setLoading(true);
      output.textContent = 'Verifying email...';
      try {
        const res = await LMS_API.userVerifyEmail(token);
        LMS_STATE.showNotification('Email verified successfully!', 'success');
        output.innerHTML = '<span style="color:green; font-weight:700;">Success: Email verified successfully! You can now log in.</span>';
      } catch (err) {
        LMS_STATE.showNotification(err.message, 'danger');
        output.innerHTML = `<span style="color:red;">Error: ${err.message}</span>`;
      } finally {
        LMS_STATE.setLoading(false);
      }
    });
  }

  // ==========================================
  // ============= USER WORKSPACE =============
  // ==========================================

  // --- Load Student Dashboard ---
  async function loadUserDashboard() {
    try {
      const enrollments = await LMS_API.getMyEnrollments();
      const events = await LMS_API.userGetMyEvents();
      
      // Update metrics
      $('user-metric-enrolled').textContent = enrollments.length;
      $('user-metric-completed').textContent = enrollments.filter(e => e.progress === 100).length;
      $('user-metric-events').textContent = events.length;

      // Render Enrollments Table
      const enrollList = $('user-enrollment-list');
      if (enrollments.length === 0) {
        enrollList.innerHTML = `<p style="padding: 20px; text-align: center; color: var(--text-muted);">You haven't enrolled in any courses yet. <a href="#" id="link-dash-browse2" style="color: var(--primary-purple); text-decoration:none;">Browse library</a></p>`;
        const browseLink = $('link-dash-browse2');
        if (browseLink) {
          browseLink.addEventListener('click', (e) => {
            e.preventDefault();
            LMS_STATE.setState('activeView', 'user-courses');
          });
        }
      } else {
        let html = `
          <table class="lms-table">
            <thead>
              <tr>
                <th>Course Name</th>
                <th>Instructor</th>
                <th>Progress</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
        `;

        enrollments.forEach(en => {
          const course = en.courseId || {};
          const isComplete = en.progress === 100;
          html += `
            <tr>
              <td style="font-weight:600;">${course.name || 'Unknown Course'}</td>
              <td>${course.instructor || 'N/A'}</td>
              <td>
                <div class="progress-section" style="margin:0; width:140px;">
                  <div class="progress-track"><div class="progress-bar" style="width: ${en.progress}%"></div></div>
                  <span class="progress-percentage">${en.progress}%</span>
                </div>
              </td>
              <td><span class="badge badge-${isComplete ? 'success' : 'primary'}">${isComplete ? 'Completed' : 'Learning'}</span></td>
              <td>
                <button class="btn btn-secondary btn-sm btn-play-course" data-id="${course._id}" data-enroll-id="${en._id}">
                  <i class="fa-solid fa-play"></i> ${isComplete ? 'Review' : 'Resume'}
                </button>
              </td>
            </tr>
          `;
        });
        html += `</tbody></table>`;
        enrollList.innerHTML = html;

        // Bind Play buttons
        document.querySelectorAll('.btn-play-course').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const courseId = btn.getAttribute('data-id');
            const enrollId = btn.getAttribute('data-enroll-id');
            LMS_STATE.selectedCourse = { _id: courseId };
            LMS_STATE.selectedEnrollment = { _id: enrollId };
            LMS_STATE.setState('activeView', 'course-player');
          });
        });
      }

      // Render dashboard registered events card
      const dashEvents = $('user-dash-events-list');
      if (events.length === 0) {
        dashEvents.innerHTML = `<p style="color: var(--text-muted); font-size: 13px;">No upcoming registered events.</p>`;
      } else {
        dashEvents.innerHTML = events.slice(0, 3).map(ev => `
          <div style="background: rgba(124,58,237,0.03); padding: 10px 14px; border-radius: var(--border-radius-sm); border:1px solid var(--border-gray);">
            <div style="font-weight: 600; font-size:14px; color:var(--text-dark);">${ev.title}</div>
            <div style="font-size:11px; color: var(--text-muted); display:flex; justify-content:space-between; margin-top:4px;">
              <span><i class="fa-solid fa-clock"></i> ${ev.date ? ev.date.split('T')[0] : 'TBD'}</span>
              <span><i class="fa-solid fa-location-dot"></i> ${ev.location}</span>
            </div>
          </div>
        `).join('');
      }

      // Render dashboard latest cert
      const dashCert = $('user-dash-cert-display');
      try {
        const certs = await LMS_API.getMyCertificates();
        if (certs.length === 0) {
          dashCert.innerHTML = `<p style="color: var(--text-muted); font-size: 13px;">Finish courses at 100% to generate certificates.</p>`;
        } else {
          const lastCert = certs[certs.length - 1];
          const course = lastCert.courseId || {};
          dashCert.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:10px;">
              <div style="font-weight: 600; font-size:14px; color:var(--primary-purple);">
                <i class="fa-solid fa-certificate"></i> ${course.name || 'Course Certificate'}
              </div>
              <button class="btn btn-primary btn-sm" id="btn-dash-view-certs" style="width:100%;">
                View All Certificates
              </button>
            </div>
          `;
          $('btn-dash-view-certs').addEventListener('click', () => {
            LMS_STATE.setState('activeView', 'certificates');
          });
        }
      } catch (err) {
        dashCert.innerHTML = `<p style="color: var(--text-muted); font-size: 13px;">Error fetching certificates.</p>`;
      }

    } catch (err) {
      console.error(err);
      LMS_STATE.showNotification('Error loading dashboard: ' + err.message, 'danger');
    }
  }

  // --- Load Hierarchy Tree (User Browsing Catalog) ---
  const levelStack = []; // stack tracks node history for breadcrumbs

  async function loadHierarchyRoot() {
    levelStack.length = 0; // reset
    levelStack.push({ level: 'groups', name: 'Categories', id: null });
    updateUserHierarchyCrumbs();
    
    const grid = $('hierarchy-items-grid');
    grid.innerHTML = `
      <div class="card node-card user-node-btn category-card-tech" data-id="technical" data-name="Technical" data-type="group" style="cursor:pointer;">
        <div class="card-img" style="background: linear-gradient(135deg, #1e1b4b 0%, #312e81 100%); height: 120px; display: flex; align-items: center; justify-content: center; color: white; font-size: 2.5rem;"><i class="fa-solid fa-laptop-code"></i></div>
        <div class="card-content" style="padding:16px; text-align:left;">
          <div class="card-type" style="color: #a78bfa !important;">Category Group</div>
          <h3 style="margin-bottom:8px; color:white;">Technical</h3>
          <p class="card-desc" style="display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; text-overflow: ellipsis; font-size:13px; color:#d1d5db;">
            Software engineering, web development, algorithms, system architecture, and core computer science curricula.
          </p>
        </div>
      </div>
      <div class="card node-card user-node-btn category-card-nontech" data-id="non-technical" data-name="Non-Technical" data-type="group" style="cursor:pointer;">
        <div class="card-img" style="background: linear-gradient(135deg, #311042 0%, #581c87 100%); height: 120px; display: flex; align-items: center; justify-content: center; color: white; font-size: 2.5rem;"><i class="fa-solid fa-compass-drafting"></i></div>
        <div class="card-content" style="padding:16px; text-align:left;">
          <div class="card-type" style="color: #f472b6 !important;">Category Group</div>
          <h3 style="margin-bottom:8px; color:white;">Non-Technical</h3>
          <p class="card-desc" style="display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; text-overflow: ellipsis; font-size:13px; color:#d1d5db;">
            Creative design systems, UI/UX user research, visual prototyping, product management, and creative paths.
          </p>
        </div>
      </div>
    `;

    grid.querySelectorAll('.user-node-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const name = btn.getAttribute('data-name');
        navigateUserHierarchy(id, 'department', name);
      });
    });
  }

  function updateUserHierarchyCrumbs() {
    const crumbs = $('hierarchy-crumbs');
    crumbs.innerHTML = levelStack.map((crumb, idx) => {
      const isLast = idx === levelStack.length - 1;
      return `<span class="crumb-item" data-index="${idx}" style="${isLast ? 'color: var(--text-dark); font-weight:700; pointer-events:none;' : ''}">${crumb.name}</span>`;
    }).join('<span class="crumb-separator">/</span>');

    // Attach crumb click listeners
    crumbs.querySelectorAll('.crumb-item').forEach(item => {
      item.addEventListener('click', () => {
        const index = parseInt(item.getAttribute('data-index'), 10);
        levelStack.splice(index + 1);
        const activeCrumb = levelStack[levelStack.length - 1];
        
        if (activeCrumb.level === 'groups') {
          loadHierarchyRoot();
        } else if (activeCrumb.level === 'departments') {
          navigateUserHierarchy(activeCrumb.id, 'department', activeCrumb.name);
        } else if (activeCrumb.level === 'categories') {
          navigateUserHierarchy(activeCrumb.id, 'category', activeCrumb.name);
        } else if (activeCrumb.level === 'domains') {
          navigateUserHierarchy(activeCrumb.id, 'domain', activeCrumb.name);
        } else if (activeCrumb.level === 'tracks') {
          navigateUserHierarchy(activeCrumb.id, 'track', activeCrumb.name);
        }
      });
    });
  }

  async function navigateUserHierarchy(parentId, targetType, parentName) {
    $('hierarchy-loader').style.display = 'block';
    $('hierarchy-items-grid').innerHTML = '';
    
    const lastStackItem = levelStack[levelStack.length - 1];
    if (lastStackItem.id !== parentId) {
      let pluralLevel = '';
      if (targetType === 'department') pluralLevel = 'departments';
      else if (targetType === 'category') pluralLevel = 'categories';
      else if (targetType === 'domain') pluralLevel = 'domains';
      else if (targetType === 'track') pluralLevel = 'tracks';
      else if (targetType === 'course') pluralLevel = 'courses';

      levelStack.push({ level: pluralLevel, name: parentName, id: parentId });
    }
    updateUserHierarchyCrumbs();

    try {
      if (targetType === 'department') {
        const depts = await LMS_API.getDepartments();
        const filtered = depts.filter(d => classifyDepartment(d) === parentId);
        renderUserHierarchyCards(filtered, 'department');
      } else if (targetType === 'category') {
        const cats = await LMS_API.getCategories(parentId);
        renderUserHierarchyCards(cats, 'category');
      } else if (targetType === 'domain') {
        const doms = await LMS_API.getDomains(parentId);
        renderUserHierarchyCards(doms, 'domain');
      } else if (targetType === 'track') {
        const tracks = await LMS_API.getTracks(parentId);
        renderUserHierarchyCards(tracks, 'track');
      } else if (targetType === 'course') {
        const courses = await LMS_API.getCourses(parentId);
        renderUserHierarchyCourses(courses);
      }
    } catch (err) {
      LMS_STATE.showNotification('Error loading elements: ' + err.message, 'danger');
    } finally {
      $('hierarchy-loader').style.display = 'none';
    }
  }

  function renderUserHierarchyCards(items, type) {
    const grid = $('hierarchy-items-grid');
    if (items.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding: 40px; color: var(--text-muted);">No ${type}s found in this branch.</div>`;
      return;
    }

    grid.innerHTML = items.map(it => `
      <div class="card node-card user-node-btn" data-id="${it._id}" data-name="${it.name}" data-type="${type}">
        ${getCardImage(type, it.name)}
        <div class="card-content">
          <div class="card-type">${type}</div>
          <h3 style="margin-bottom:8px;">${it.name}</h3>
          <p class="card-desc" style="display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; text-overflow: ellipsis; font-size:13px;">
            ${it.description || 'No description provided.'}
          </p>
        </div>
      </div>
    `).join('');

    // Bind clicks
    grid.querySelectorAll('.user-node-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const name = btn.getAttribute('data-name');
        const currentType = btn.getAttribute('data-type');
        
        let nextType = 'category';
        if (currentType === 'category') nextType = 'domain';
        else if (currentType === 'domain') nextType = 'track';
        else if (currentType === 'track') nextType = 'course';

        navigateUserHierarchy(id, nextType, name);
      });
    });
  }

  async function renderUserHierarchyCourses(courses) {
    const grid = $('hierarchy-items-grid');
    if (courses.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding: 40px; color: var(--text-muted);">No courses found in this track.</div>`;
      return;
    }

    // Load active enrollments to show matching buttons
    let enrollMap = {};
    try {
      const enrollments = await LMS_API.getMyEnrollments();
      enrollments.forEach(en => {
        const cid = typeof en.courseId === 'string' ? en.courseId : en.courseId._id;
        enrollMap[cid] = en;
      });
    } catch(e) {}

    grid.innerHTML = courses.map(c => {
      const enrollment = enrollMap[c._id];
      let btnHtml = '';
      if (enrollment) {
        btnHtml = `
          <button class="btn btn-secondary btn-sm user-btn-open-player" data-id="${c._id}" data-enroll-id="${enrollment._id}" style="width:100%;">
            <i class="fa-solid fa-play"></i> Open Player (${enrollment.progress}%)
          </button>
        `;
      } else {
        btnHtml = `
          <button class="btn btn-primary btn-sm user-btn-enroll" data-id="${c._id}" style="width:100%;">
            <i class="fa-solid fa-plus"></i> Enroll in Course
          </button>
        `;
      }

      return `
        <div class="card" style="display:flex; flex-direction:column; justify-content:space-between; min-height: 240px;">
          ${getCardImage('course', c.name)}
          <div class="card-content" style="flex-grow:1; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div class="card-type">Course</div>
              <h3 style="margin-bottom:8px; line-height: 1.3;">${c.name}</h3>
              <p class="card-desc" style="display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; text-overflow: ellipsis; font-size:13px; margin-bottom:12px;">
                ${c.description}
              </p>
              <div style="font-size:12px; color: var(--text-muted); display:flex; flex-direction:column; gap:4px; margin-bottom:18px;">
                <span><i class="fa-solid fa-user-tie"></i> Instructor: <strong>${c.instructor || 'Staff'}</strong></span>
                <span><i class="fa-solid fa-clock"></i> Duration: <strong>${c.duration || 'Flexible'}</strong></span>
              </div>
            </div>
            <div>
              ${btnHtml}
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Bind enroll click
    grid.querySelectorAll('.user-btn-enroll').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        LMS_STATE.setLoading(true);
        try {
          await LMS_API.enrollInCourse(id);
          LMS_STATE.showNotification('Enrolled successfully!', 'success');
          renderUserHierarchyCourses(courses);
        } catch(err) {
          LMS_STATE.showNotification('Enrollment failed: ' + err.message, 'danger');
        } finally {
          LMS_STATE.setLoading(false);
        }
      });
    });

    // Bind open player click
    grid.querySelectorAll('.user-btn-open-player').forEach(btn => {
      btn.addEventListener('click', () => {
        const courseId = btn.getAttribute('data-id');
        const enrollId = btn.getAttribute('data-enroll-id');
        LMS_STATE.selectedCourse = { _id: courseId };
        LMS_STATE.selectedEnrollment = { _id: enrollId };
        LMS_STATE.setState('activeView', 'course-player');
      });
    });
  }

  // --- Course Player Logic ---
  let currentActiveSyllabusItem = null;

  async function loadCoursePlayer() {
    const courseId = LMS_STATE.selectedCourse._id;
    const enrollId = LMS_STATE.selectedEnrollment._id;

    $('player-course-name').textContent = "Loading Course...";
    $('player-syllabus-list').innerHTML = '';
    
    $('player-content-viewer').innerHTML = `
      <div class="video-placeholder">
        <div class="video-placeholder-icon"><i class="fa-solid fa-circle-notch fa-spin"></i></div>
        <h3>Loading Syllabus...</h3>
      </div>
    `;

    try {
      const modules = await LMS_API.getModules(courseId);
      const enrollments = await LMS_API.getMyEnrollments();
      const activeEnrollment = enrollments.find(e => e._id === enrollId);
      
      if (!activeEnrollment) {
        LMS_STATE.showNotification("Enrollment data not found.", "danger");
        LMS_STATE.setState('activeView', 'user-courses');
        return;
      }
      
      LMS_STATE.selectedEnrollment = activeEnrollment;
      const progress = activeEnrollment.progress || 0;
      $('player-course-progressbar').style.width = `${progress}%`;
      $('player-course-progress-text').textContent = `${progress}%`;
      
      if (modules.length > 0 && modules[0].courseId) {
        $('player-course-name').textContent = modules[0].courseId.name || 'Course Player';
      }

      const actionsDiv = $('player-action-btns');
      actionsDiv.innerHTML = '';
      
      const cancelBtn = document.createElement('button');
      cancelBtn.className = 'btn btn-secondary btn-sm';
      cancelBtn.innerHTML = '<i class="fa-solid fa-ban"></i> Cancel Course';
      cancelBtn.addEventListener('click', async () => {
        if(confirm("Are you sure you want to cancel this course enrollment? Your progress will be lost.")) {
          try {
            await LMS_API.cancelEnrollment(enrollId);
            LMS_STATE.showNotification('Enrollment cancelled.', 'info');
            LMS_STATE.setState('activeView', 'student-dashboard');
          } catch(e) {
            LMS_STATE.showNotification(e.message, 'danger');
          }
        }
      });
      actionsDiv.appendChild(cancelBtn);

      if (progress === 100) {
        const certBtn = document.createElement('button');
        certBtn.className = 'btn btn-primary btn-sm';
        certBtn.innerHTML = '<i class="fa-solid fa-graduation-cap"></i> Earn Certificate';
        certBtn.addEventListener('click', async () => {
          LMS_STATE.setLoading(true);
          try {
            await LMS_API.generateCertificate(courseId);
            LMS_STATE.showNotification('Certificate generated successfully!', 'success');
            LMS_STATE.setState('activeView', 'certificates');
          } catch (e) {
            LMS_STATE.showNotification(e.message, 'danger');
          } finally {
            LMS_STATE.setLoading(false);
          }
        });
        actionsDiv.appendChild(certBtn);
      }

      const syllabusList = $('player-syllabus-list');
      if (modules.length === 0) {
        syllabusList.innerHTML = `<p style="color:var(--text-muted); text-align:center; padding: 20px;">No modules loaded yet.</p>`;
        return;
      }

      modules.sort((a,b) => (a.order || 0) - (b.order || 0));

      for (let i = 0; i < modules.length; i++) {
        const m = modules[i];
        const section = document.createElement('div');
        section.className = 'module-section';
        
        const mHeader = document.createElement('div');
        mHeader.className = 'module-header';
        mHeader.innerHTML = `
          <span>${m.name}</span>
          <i class="fa-solid fa-chevron-down" style="font-size: 11px;"></i>
        `;
        section.appendChild(mHeader);

        const smListDiv = document.createElement('div');
        smListDiv.className = 'submodule-list';
        section.appendChild(smListDiv);
        syllabusList.appendChild(section);

        try {
          const subModules = await LMS_API.getSubModules(m._id);
          subModules.sort((a,b) => (a.order || 0) - (b.order || 0));

          if (subModules.length === 0) {
            smListDiv.innerHTML = `<div style="font-size:11px; color:var(--text-muted); padding:6px;">No items inside.</div>`;
          } else {
            subModules.forEach(sm => {
              const isCompleted = activeEnrollment.completedSubModules && activeEnrollment.completedSubModules.includes(sm._id);
              const item = document.createElement('div');
              item.className = 'submodule-item';
              item.setAttribute('data-id', sm._id);
              item.innerHTML = `
                <span>${sm.name}</span>
                <i class="${isCompleted ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'}" style="color: ${isCompleted ? '#10b981' : 'var(--text-muted)'}"></i>
              `;
              
              item.addEventListener('click', () => {
                document.querySelectorAll('.submodule-item').forEach(el => el.classList.remove('active'));
                item.classList.add('active');
                loadSyllabusItemContent(sm, isCompleted);
              });
              smListDiv.appendChild(item);
            });
          }
        } catch(e) {
          smListDiv.innerHTML = `<div style="font-size:11px; color:var(--color-danger); padding:6px;">Failed loading submodules.</div>`;
        }

        mHeader.addEventListener('click', () => {
          const isCollapsed = smListDiv.style.display === 'none';
          smListDiv.style.display = isCollapsed ? 'flex' : 'none';
          mHeader.querySelector('i').className = isCollapsed ? 'fa-solid fa-chevron-down' : 'fa-solid fa-chevron-right';
        });
      }

    } catch (err) {
      LMS_STATE.showNotification('Error initializing player: ' + err.message, 'danger');
    }
  }

  async function loadSyllabusItemContent(submodule, isCompleted) {
    currentActiveSyllabusItem = submodule;
    const viewDiv = $('player-content-viewer');

    $('player-content-title').textContent = submodule.name;
    $('player-content-subtitle').textContent = `Sub-module item`;
    $('player-content-desc').textContent = `Select completion toggle below when you complete this unit. Check video and complete assignments inside.`;

    const toggleDiv = $('player-completion-toggle-container');
    toggleDiv.innerHTML = '';

    const compBtn = document.createElement('button');
    compBtn.className = `btn btn-sm ${isCompleted ? 'btn-secondary' : 'btn-primary'}`;
    compBtn.innerHTML = isCompleted ? '<i class="fa-solid fa-circle-check" style="color:#10b981;"></i> Completed' : '<i class="fa-regular fa-circle"></i> Mark Completed';
    
    if (isCompleted) {
      compBtn.style.opacity = '0.7';
      compBtn.style.cursor = 'default';
    } else {
      compBtn.addEventListener('click', async () => {
        LMS_STATE.setLoading(true);
        try {
          await LMS_API.updateEnrollmentProgress(LMS_STATE.selectedEnrollment._id, submodule._id);
          LMS_STATE.showNotification('Progress saved!', 'success');
          await loadCoursePlayer();
          loadSyllabusItemContent(submodule, true);
        } catch(err) {
          LMS_STATE.showNotification('Failed updating progress: ' + err.message, 'danger');
        } finally {
          LMS_STATE.setLoading(false);
        }
      });
    }
    toggleDiv.appendChild(compBtn);

    viewDiv.innerHTML = `
      <div class="video-placeholder">
        <i class="fa-solid fa-circle-notch fa-spin fa-2x" style="color:var(--primary-purple);"></i>
        <p>Loading course content...</p>
      </div>
    `;

    try {
      const videos = await LMS_API.getVideos(submodule._id);
      if (videos.length > 0) {
        const activeVideo = videos[0];
        let videoUrl = activeVideo.videoUrl;
        if (videoUrl.includes('youtube.com/watch?v=')) {
          const videoId = videoUrl.split('v=')[1].split('&')[0];
          videoUrl = `https://www.youtube.com/embed/${videoId}`;
        } else if (videoUrl.includes('youtu.be/')) {
          const videoId = videoUrl.split('youtu.be/')[1].split('?')[0];
          videoUrl = `https://www.youtube.com/embed/${videoId}`;
        }

        viewDiv.innerHTML = `
          <iframe class="video-player-frame" src="${videoUrl}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        `;
        $('player-content-subtitle').innerHTML = `<i class="fa-solid fa-video" style="color:var(--primary-purple);"></i> Video: <strong>${activeVideo.title}</strong> (${activeVideo.duration || 'N/A'})`;
      } else {
        viewDiv.innerHTML = `
          <div class="video-placeholder">
            <div class="video-placeholder-icon"><i class="fa-solid fa-file-lines"></i></div>
            <h3>Reading Module: ${submodule.name}</h3>
            <p>Read the details and complete assignments below to complete this submodule.</p>
          </div>
        `;
      }
    } catch(e) {
      viewDiv.innerHTML = `
        <div class="video-placeholder">
          <div class="video-placeholder-icon"><i class="fa-solid fa-circle-exclamation" style="color:red;"></i></div>
          <h3>Failed loading media</h3>
          <p>${e.message}</p>
        </div>
      `;
    }

    const assDiv = $('player-assignments-panel');
    const assList = $('player-assignments-list');
    assDiv.style.display = 'none';
    assList.innerHTML = '';

    try {
      const assignments = await LMS_API.getAssignments(submodule.moduleId);
      if (assignments.length > 0) {
        assDiv.style.display = 'block';
        assList.innerHTML = assignments.map(as => `
          <div class="assignment-submission-card">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <h5 style="margin:0; font-size:14px; font-weight:700; color:var(--text-dark);">${as.title}</h5>
              <span class="badge badge-primary">Max Marks: ${as.maxMarks || 100}</span>
            </div>
            <p style="font-size:13px; color: var(--text-muted); margin: 6px 0 12px;">${as.description}</p>
            <div style="display:flex; gap:12px;">
              <input type="text" class="input-control" placeholder="Paste your assignment solution link..." style="font-size:12px; padding:6px 12px;">
              <button class="btn btn-secondary btn-sm btn-submit-assignment">Submit</button>
            </div>
          </div>
        `).join('');

        assList.querySelectorAll('.btn-submit-assignment').forEach(btn => {
          btn.addEventListener('click', () => {
            const input = btn.previousElementSibling;
            if(!input.value.trim()) {
              LMS_STATE.showNotification('Please enter a submission link.', 'warning');
              return;
            }
            LMS_STATE.showNotification('Assignment submitted successfully! (Simulated)', 'success');
            input.value = '';
          });
        });
      }
    } catch(err) {
      console.warn("Could not retrieve assignments:", err);
    }
  }

  // --- Load User Events Portal ---
  // --- Load User Events Portal ---
  async function loadUserEvents() {
    $('user-events-available-list').innerHTML = `<p style="color:var(--text-muted); text-align:center;">Fetching events...</p>`;
    $('user-events-registered-list').innerHTML = `<p style="color:var(--text-muted); text-align:center;">Loading registered events...</p>`;

    try {
      const allEvents = await LMS_API.userGetEvents();
      let myEvents = [];
      if (LMS_STATE.user) {
        try {
          myEvents = await LMS_API.userGetMyEvents();
        } catch (e) {
          console.warn("Could not load registered events:", e);
        }
      }
      const myIds = new Set(myEvents.map(e => e._id));

      const registeredDiv = $('user-events-registered-list');
      if (!LMS_STATE.user) {
        registeredDiv.innerHTML = `<p style="color:var(--text-muted); font-size:13px; text-align:center; padding:20px;">Please <a href="#" id="link-events-login" style="color:var(--primary-purple); font-weight:700; text-decoration:none;">log in</a> to view your registered events.</p>`;
        const loginLink = $('link-events-login');
        if (loginLink) {
          loginLink.addEventListener('click', (e) => {
            e.preventDefault();
            LMS_STATE.setState('activeView', 'login');
          });
        }
      } else if (myEvents.length === 0) {
        registeredDiv.innerHTML = `<p style="color:var(--text-muted); font-size:13px; text-align:center; padding:20px;">You are not registered for any events.</p>`;
      } else {
        registeredDiv.innerHTML = myEvents.map(ev => `
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 14px; border-radius: var(--border-radius-md);">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <h4 style="margin:0; font-size:14px; font-weight:700; color:#166534;">${ev.title}</h4>
              <span class="badge badge-success">Registered</span>
            </div>
            <p style="font-size:13px; color:#15803d; margin-bottom:8px;">${ev.description || ''}</p>
            <div style="font-size:11px; color: #15803d; display:flex; justify-content:space-between;">
              <span><i class="fa-solid fa-calendar"></i> ${ev.date ? ev.date.split('T')[0] : 'N/A'}</span>
              <span><i class="fa-solid fa-location-dot"></i> ${ev.location}</span>
            </div>
          </div>
        `).join('');
      }

      const availableDiv = $('user-events-available-list');
      if (allEvents.length === 0) {
        availableDiv.innerHTML = `<p style="color:var(--text-muted); font-size:13px; text-align:center; padding:20px;">No public events available.</p>`;
      } else {
        availableDiv.innerHTML = allEvents.map(ev => {
          const isRegistered = myIds.has(ev._id);
          let btnHtml = '';
          if (!LMS_STATE.user) {
            btnHtml = `<button class="btn btn-primary btn-sm btn-login-reg-event"><i class="fa-solid fa-right-to-bracket"></i> Login to Register</button>`;
          } else if (isRegistered) {
            btnHtml = `<button class="btn btn-secondary btn-sm" style="opacity:0.7; pointer-events:none;"><i class="fa-solid fa-check" style="color:#10b981;"></i> Registered</button>`;
          } else {
            btnHtml = `<button class="btn btn-primary btn-sm btn-reg-event" data-id="${ev._id}"><i class="fa-solid fa-ticket"></i> Register</button>`;
          }

          return `
            <div class="card" style="display:flex; justify-content:space-between; align-items:center; flex-direction:row; padding:16px 24px;">
              <div style="text-align:left;">
                <h4 style="margin-bottom:4px; font-size:15px;">${ev.title}</h4>
                <p style="font-size:13px; color:var(--text-muted); margin-bottom:8px; max-width:500px;">${ev.description || ''}</p>
                <div style="font-size:11px; color: var(--text-muted); display:flex; gap:16px;">
                  <span><i class="fa-solid fa-calendar"></i> Date: <strong>${ev.date ? ev.date.split('T')[0] : 'N/A'}</strong></span>
                  <span><i class="fa-solid fa-location-dot"></i> Location: <strong>${ev.location}</strong></span>
                </div>
              </div>
              <div>
                ${btnHtml}
              </div>
            </div>
          `;
        }).join('');

        availableDiv.querySelectorAll('.btn-login-reg-event').forEach(btn => {
          btn.addEventListener('click', () => {
            LMS_STATE.setState('activeView', 'login');
          });
        });

        availableDiv.querySelectorAll('.btn-reg-event').forEach(btn => {
          btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const id = btn.getAttribute('data-id');
            LMS_STATE.setLoading(true);
            try {
              await LMS_API.userRegisterEvent(id);
              LMS_STATE.showNotification('Registered for event successfully!', 'success');
              loadUserEvents();
            } catch(err) {
              LMS_STATE.showNotification('Registration failed: ' + err.message, 'danger');
            } finally {
              LMS_STATE.setLoading(false);
            }
          });
        });
      }
    } catch (err) {
      console.error('Failed to load events list:', err);
      $('user-events-available-list').innerHTML = `<p style="color:var(--text-muted); text-align:center; padding:20px;">Please log in to view events.</p>`;
    }
  }

  // --- Load User Certificates Portal ---
  async function loadUserCertificates() {
    const listWrapper = $('user-certificates-list');
    listWrapper.innerHTML = `<p style="color:var(--text-muted); text-align:center; padding:20px;">Loading certificates...</p>`;
    $('certificate-viewer-render').innerHTML = `
      <div style="border: 2px dashed var(--border-gray); padding: 40px; text-align: center; border-radius: var(--border-radius-md); color: var(--text-muted);">
        <i class="fa-solid fa-award fa-3x" style="margin-bottom: 12px; color:var(--primary-purple);"></i>
        <p>Select a certificate from the list to preview it</p>
      </div>
    `;

    try {
      const certs = await LMS_API.getMyCertificates();
      if (certs.length === 0) {
        listWrapper.innerHTML = `<p style="color:var(--text-muted); font-size:13px; text-align:center; padding:20px;">You haven't earned any certificates yet. Complete a course to 100% to generate one!</p>`;
      } else {
        let html = `
          <table class="lms-table">
            <thead>
              <tr>
                <th>Course Name</th>
                <th>Issued Date</th>
                <th>Certificate ID</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
        `;

        certs.forEach((cert, idx) => {
          const course = cert.courseId || {};
          const date = cert.createdAt ? cert.createdAt.split('T')[0] : 'N/A';
          html += `
            <tr>
              <td style="font-weight:600;">${course.name || 'LMS Course'}</td>
              <td>${date}</td>
              <td style="font-family:monospace; font-size:12px; color:var(--text-muted);">${cert._id}</td>
              <td>
                <button class="btn btn-secondary btn-sm btn-view-cert" data-idx="${idx}">
                  <i class="fa-solid fa-eye"></i> View
                </button>
              </td>
            </tr>
          `;
        });
        html += `</tbody></table>`;
        listWrapper.innerHTML = html;

        listWrapper.querySelectorAll('.btn-view-cert').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-idx'), 10);
            renderCertificatePreview(certs[idx]);
          });
        });
      }
    } catch(err) {
      listWrapper.innerHTML = `<p style="color:var(--color-danger); text-align:center; padding:20px;">Failed to fetch certificates: ${err.message}</p>`;
    }
  }

  function renderCertificatePreview(cert) {
    const course = cert.courseId || {};
    const recipient = LMS_STATE.user.email.split('@')[0].toUpperCase();
    const date = cert.createdAt ? cert.createdAt.split('T')[0] : new Date().toLocaleDateString();
    
    $('certificate-viewer-render').innerHTML = `
      <div class="certificate-preview-card" id="printable-certificate">
        <div class="cert-subtitle">Certificate of Achievement</div>
        <div class="cert-title">VORTEX LEARNING LMS</div>
        <div>is proudly presented to</div>
        <div class="cert-recipient">${recipient}</div>
        <div>for successfully completing the course</div>
        <div class="cert-course">${course.name || 'Course Name'}</div>
        <div style="font-size:13px; color:#718096; max-width:400px; text-align:center; margin-top:8px;">
          Demonstrating proficiency in curriculum topics, modules review, and practical assessments.
        </div>
        
        <div class="cert-footer">
          <div class="cert-meta">
            <div>DATE: <strong>${date}</strong></div>
            <div>VERIFICATION ID: <span style="font-family:monospace;">${cert._id}</span></div>
          </div>
          <div class="cert-signature">
            <span>Vortex Admin</span>
            <div class="cert-sig-line"></div>
          </div>
        </div>
      </div>
      <div style="text-align: center; margin-top: 16px;">
        <button class="btn btn-primary btn-sm" id="btn-print-cert">
          <i class="fa-solid fa-print"></i> Print / Save PDF
        </button>
      </div>
    `;

    $('btn-print-cert').addEventListener('click', () => {
      const printContents = $('printable-certificate').outerHTML;
      const printWindow = window.open('', '', 'height=600,width=800');
      printWindow.document.write('<html><head><title>Print Certificate</title>');
      printWindow.document.write('<style>');
      printWindow.document.write(`
        body { font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background-color:#fff;}
        .certificate-preview-card {
          width: 750px; aspect-ratio: 1.414 / 1; background: #fff; color: #1a1a1a;
          border: 15px solid #7c3aed; padding: 40px; text-align: center; box-sizing: border-box;
          display: flex; flex-direction: column; align-items: center; justify-content: space-between;
        }
        .cert-title { font-size: 32px; font-weight: 800; text-transform: uppercase; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; width: 80%; margin:0 auto; color: #7c3aed;}
        .cert-subtitle { font-size: 14px; color: #6b7280; text-transform: uppercase; margin-bottom:10px;}
        .cert-recipient { font-size: 26px; font-weight: 700; color: #1f2937; margin: 15px 0; font-style: italic; }
        .cert-course { font-size: 22px; font-weight: 600; color: #7c3aed; margin-bottom:15px; }
        .cert-footer { width: 100%; display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid #e5e7eb; padding-top: 20px; text-align:left;}
        .cert-meta { font-size: 11px; color: #6b7280; }
        .cert-signature { text-align: right; font-size: 12px; font-weight: 600; color: #1f2937; }
        .cert-sig-line { border-top: 1px solid #6b7280; width: 120px; margin-top: 5px; }
      `);
      printWindow.document.write('</style></head><body>');
      printWindow.document.write(printContents);
      printWindow.document.write('</body></html>');
      printWindow.document.close();
      printWindow.print();
    });
  }

  // =======================================================
  // ============= SKILLSPHERE CATALOGUE LOADERS ============
  // =======================================================

  function getIcon(type, title) {
    const t = title.toLowerCase();
    if (t.includes('html') || t.includes('css')) return 'fa-html5';
    if (t.includes('react')) return 'fa-react';
    if (t.includes('python')) return 'fa-terminal';
    if (t.includes('java')) return 'fa-mug-hot';
    if (t.includes('data')) return 'fa-chart-simple';
    if (t.includes('machine') || t.includes('neural') || t.includes('ai') || t.includes('artificial')) return 'fa-brain';
    if (t.includes('cloud') || t.includes('aws') || t.includes('docker')) return 'fa-cloud';
    if (t.includes('figma') || t.includes('design') || t.includes('ui') || t.includes('ux')) return 'fa-compass-drafting';
    if (t.includes('cyber') || t.includes('security') || t.includes('hack')) return 'fa-shield-halved';
    if (t.includes('mobile') || t.includes('ios') || t.includes('android')) return 'fa-mobile-screen-button';
    return 'fa-book';
  }

  function getCardImage(type, title) {
    const gradients = [
      'linear-gradient(135deg, #7c3aed 0%, #3b82f6 100%)',
      'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
      'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)'
    ];
    let sum = 0;
    for (let i = 0; i < title.length; i++) sum += title.charCodeAt(i);
    const grad = gradients[sum % gradients.length];
    const icon = getIcon(type, title);
    const prefix = icon === 'fa-react' || icon === 'fa-html5' ? 'fa-brands' : 'fa-solid';
    return `<div class="card-img" style="background: ${grad}; height: 200px; display: flex; align-items: center; justify-content: center; color: white; font-size: 3.5rem; text-shadow: 0 4px 10px rgba(0,0,0,0.15);"><i class="${prefix} ${icon}"></i></div>`;
  }

  async function loadHomeCatalog() {
    try {
      const homeCats = $('home-categories-grid');
      homeCats.innerHTML = `
        <div class="card category-card-preview category-card-tech btn-category-click" data-id="technical">
          <div class="card-img" style="background: linear-gradient(135deg, #1e1b4b 0%, #312e81 100%); height: 200px; display: flex; align-items: center; justify-content: center; color: white; font-size: 3.5rem; text-shadow: 0 4px 10px rgba(0,0,0,0.15);"><i class="fa-solid fa-laptop-code"></i></div>
          <div class="card-content" style="text-align:left;">
            <h3 class="card-title">Technical</h3>
            <p class="card-desc" style="font-size:13px; min-height:60px;">Software engineering, web development, algorithms, system architecture, and core computer science curricula.</p>
            <span class="category-preview-link">Explore Category →</span>
          </div>
        </div>
        <div class="card category-card-preview category-card-nontech btn-category-click" data-id="non-technical">
          <div class="card-img" style="background: linear-gradient(135deg, #311042 0%, #581c87 100%); height: 200px; display: flex; align-items: center; justify-content: center; color: white; font-size: 3.5rem; text-shadow: 0 4px 10px rgba(0,0,0,0.15);"><i class="fa-solid fa-compass-drafting"></i></div>
          <div class="card-content" style="text-align:left;">
            <h3 class="card-title">Non-Technical</h3>
            <p class="card-desc" style="font-size:13px; min-height:60px;">Creative design systems, UI/UX user research, visual prototyping, product management, and creative paths.</p>
            <span class="category-preview-link">Explore Category →</span>
          </div>
        </div>
      `;

      homeCats.querySelectorAll('.btn-category-click').forEach(btn => {
        btn.addEventListener('click', () => {
          LMS_STATE.selectedCategory = { _id: btn.getAttribute('data-id'), name: btn.querySelector('.card-title').textContent };
          LMS_STATE.setState('activeView', 'category-details');
        });
      });

      const courses = await LMS_API.getCourses();
      const homeCourses = $('home-courses-grid');
      homeCourses.innerHTML = courses.map(c => `
        <div class="card btn-course-click" data-id="${c._id}" style="cursor:pointer; text-align:left;">
          ${getCardImage('course', c.name)}
          <div class="card-content" style="display:flex; flex-direction:column; justify-content:space-between; flex-grow:1;">
            <div>
              <h3 class="card-title">${c.name}</h3>
              <p class="card-desc" style="font-size:13px; min-height:60px;">${c.description || 'No description provided.'}</p>
            </div>
            <button class="btn btn-outline card-btn">Learn More</button>
          </div>
        </div>
      `).join('');

      homeCourses.querySelectorAll('.btn-course-click').forEach(btn => {
        btn.addEventListener('click', () => {
          LMS_STATE.selectedCourse = { _id: btn.getAttribute('data-id') };
          LMS_STATE.setState('activeView', 'course-details');
        });
      });

      const events = await LMS_API.userGetEvents();
      const homeEvents = $('home-events-grid');
      if (events.length === 0) {
        homeEvents.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding:20px;">No upcoming events scheduled.</div>`;
      } else {
        homeEvents.innerHTML = events.map(ev => `
          <div class="card btn-event-click" data-id="${ev._id}" style="cursor:pointer; text-align:left;">
            ${getCardImage('event', ev.title)}
            <div class="card-content" style="display:flex; flex-direction:column; justify-content:space-between; flex-grow:1;">
              <div>
                <h3 class="card-title">${ev.title}</h3>
                <div class="event-date">📅 ${ev.date ? ev.date.split('T')[0] : 'N/A'}</div>
                <p class="card-desc" style="font-size:13px;">${ev.description || 'No description provided.'}</p>
              </div>
              <button class="btn btn-primary card-btn">Register Now</button>
            </div>
          </div>
        `).join('');

        homeEvents.querySelectorAll('.btn-event-click').forEach(btn => {
          btn.addEventListener('click', () => {
            LMS_STATE.selectedEvent = { _id: btn.getAttribute('data-id') };
            LMS_STATE.setState('activeView', 'event-details');
          });
        });
      }
    } catch(err) {
      console.error(err);
    }
  }

  async function loadAllCoursesCatalog() {
    try {
      const courses = await LMS_API.getCourses();
      const grid = $('courses-catalog-grid');
      grid.innerHTML = courses.map(c => `
        <div class="card btn-course-click" data-id="${c._id}" style="cursor:pointer; text-align:left;">
          ${getCardImage('course', c.name)}
          <div class="card-content" style="display:flex; flex-direction:column; justify-content:space-between; flex-grow:1;">
            <div>
              <h3 class="card-title">${c.name}</h3>
              <p class="card-desc" style="font-size:13px; min-height:60px;">${c.description || 'No description.'}</p>
            </div>
            <button class="btn btn-outline card-btn">Learn More</button>
          </div>
        </div>
      `).join('');

      grid.querySelectorAll('.btn-course-click').forEach(btn => {
        btn.addEventListener('click', () => {
          LMS_STATE.selectedCourse = { _id: btn.getAttribute('data-id') };
          LMS_STATE.setState('activeView', 'course-details');
        });
      });
    } catch (err) {
      LMS_STATE.showNotification('Failed to fetch courses: ' + err.message, 'danger');
    }
  }

  async function loadAllCategoriesCatalog() {
    try {
      const grid = $('categories-catalog-grid');
      grid.innerHTML = `
        <div class="card category-card category-card-tech btn-category-click" data-id="technical" style="cursor:pointer; text-align:left;">
          <div class="card-img" style="background: linear-gradient(135deg, #1e1b4b 0%, #312e81 100%); height: 200px; display: flex; align-items: center; justify-content: center; color: white; font-size: 3.5rem; text-shadow: 0 4px 10px rgba(0,0,0,0.15);"><i class="fa-solid fa-laptop-code"></i></div>
          <div class="card-content">
            <h3 class="card-title">Technical</h3>
            <p class="card-desc" style="font-size:13px; min-height:60px;">Software engineering, web development, algorithms, system architecture, and core computer science curricula.</p>
            <span class="category-link">View Details →</span>
          </div>
        </div>
        <div class="card category-card category-card-nontech btn-category-click" data-id="non-technical" style="cursor:pointer; text-align:left;">
          <div class="card-img" style="background: linear-gradient(135deg, #311042 0%, #581c87 100%); height: 200px; display: flex; align-items: center; justify-content: center; color: white; font-size: 3.5rem; text-shadow: 0 4px 10px rgba(0,0,0,0.15);"><i class="fa-solid fa-compass-drafting"></i></div>
          <div class="card-content">
            <h3 class="card-title">Non-Technical</h3>
            <p class="card-desc" style="font-size:13px; min-height:60px;">Creative design systems, UI/UX user research, visual prototyping, product management, and creative paths.</p>
            <span class="category-link">View Details →</span>
          </div>
        </div>
      `;

      grid.querySelectorAll('.btn-category-click').forEach(btn => {
        btn.addEventListener('click', () => {
          LMS_STATE.selectedCategory = { _id: btn.getAttribute('data-id'), name: btn.querySelector('.card-title').textContent };
          LMS_STATE.setState('activeView', 'category-details');
        });
      });
    } catch (err) {
      LMS_STATE.showNotification('Failed to fetch categories: ' + err.message, 'danger');
    }
  }

  async function loadCourseDetailsView() {
    const courseId = LMS_STATE.selectedCourse._id;
    $('course-details-title').textContent = "Loading Course Details...";
    $('course-details-instructor').textContent = "";
    $('course-details-desc-short').textContent = "";
    $('course-details-action-card').innerHTML = "";

    try {
      const courses = await LMS_API.getCourses();
      const course = courses.find(c => c._id === courseId);
      
      if (!course) {
        $('course-details-title').textContent = "Course Not Found";
        return;
      }

      $('course-details-title').textContent = course.name;
      $('course-details-instructor').textContent = `Instructed by ${course.instructor || 'Staff'}`;
      $('course-details-desc-short').textContent = course.description;
      
      $('course-details-spec-duration').textContent = course.duration || 'Flexible';
      $('course-details-spec-instructor').textContent = course.instructor || 'Staff';
      $('course-details-spec-status').textContent = course.status || 'Active';

      $('course-details-graphic').innerHTML = getCardImage('course', course.name);

      let enrollments = [];
      if (LMS_STATE.user) {
        try {
          enrollments = await LMS_API.getMyEnrollments();
        } catch(e) {}
      }

      const activeEnrollment = enrollments.find(e => {
        const cid = typeof e.courseId === 'string' ? e.courseId : e.courseId._id;
        return cid === courseId;
      });

      const actionCard = $('course-details-action-card');
      if (!LMS_STATE.user) {
        actionCard.innerHTML = `
          <p style="font-size:13px; color:var(--text-muted); margin-bottom:12px; text-align:left;">Please log in to enroll in this course.</p>
          <button class="btn btn-primary enroll-btn-new" id="btn-details-go-login">Log In to Enroll</button>
        `;
        $('btn-details-go-login').addEventListener('click', () => {
          LMS_STATE.setState('activeView', 'login');
        });
      } else if (activeEnrollment) {
        actionCard.innerHTML = `
          <div class="enrollment-success">
            <span class="success-icon">🎉</span>
            <div class="success-text-wrapper">
              <h4>You are enrolled!</h4>
              <p>Active progress: <strong>${activeEnrollment.progress}%</strong>. Click below to continue learning.</p>
            </div>
          </div>
          <button class="btn btn-primary enroll-btn-new" id="btn-details-open-player" style="margin-top:16px;">Open Course Player</button>
        `;
        $('btn-details-open-player').addEventListener('click', () => {
          LMS_STATE.selectedCourse = course;
          LMS_STATE.selectedEnrollment = activeEnrollment;
          LMS_STATE.setState('activeView', 'course-player');
        });
      } else {
        actionCard.innerHTML = `
          <button class="btn btn-primary enroll-btn-new" id="btn-details-enroll">Enroll Now</button>
        `;
        $('btn-details-enroll').addEventListener('click', async () => {
          LMS_STATE.setLoading(true);
          try {
            await LMS_API.enrollInCourse(courseId);
            LMS_STATE.showNotification('Enrolled in course successfully!', 'success');
            loadCourseDetailsView();
          } catch (err) {
            LMS_STATE.showNotification(err.message, 'danger');
          } finally {
            LMS_STATE.setLoading(false);
          }
        });
      }
    } catch(err) {
      LMS_STATE.showNotification('Error loading course details: ' + err.message, 'danger');
    }
  }

  async function loadCategoryDetailsView() {
    const catId = LMS_STATE.selectedCategory._id;
    $('category-details-title').textContent = LMS_STATE.selectedCategory.name || "Category Details";
    $('category-details-desc').textContent = "";
    
    const tracksList = $('category-details-tracks-list');
    tracksList.innerHTML = "<p style='color:var(--text-muted);'>Loading branches...</p>";

    try {
      if (catId === 'technical' || catId === 'non-technical') {
        $('category-details-desc').textContent = catId === 'technical'
          ? "Explore software engineering, web development, algorithms, system architecture, and core computer science curricula."
          : "Explore creative design, UI/UX user research, visual prototyping, product management, and creative paths.";
        
        const depts = await LMS_API.getDepartments();
        const filteredDepts = depts.filter(dept => classifyDepartment(dept) === catId);

        if (filteredDepts.length === 0) {
          tracksList.innerHTML = "<div style='color:var(--text-muted); font-size:14px; text-align:left;'>No sub-branches registered under this group yet.</div>";
        } else {
          let html = `<div style="display:flex; flex-direction:column; gap:16px; width:100%;">`;
          for (let i = 0; i < filteredDepts.length; i++) {
            const deptObj = filteredDepts[i];
            let categoryCount = 0;
            try {
              const cats = await LMS_API.getCategories(deptObj._id);
              categoryCount = cats.length;
            } catch(e) {}

            html += `
              <div class="glass-card btn-dept-group-click" data-id="${deptObj._id}" style="cursor:pointer; display:flex; justify-content:space-between; align-items:center; width:100%;">
                <div style="text-align:left;">
                  <h4 style="font-size:15px; margin-bottom:4px;">${deptObj.name}</h4>
                  <p style="font-size:13px; color:var(--text-muted); margin:0;">${deptObj.description || 'No description.'}</p>
                </div>
                <span class="badge badge-primary">${categoryCount} Categories</span>
              </div>
            `;
          }
          html += `</div>`;
          tracksList.innerHTML = html;

          tracksList.querySelectorAll('.btn-dept-group-click').forEach(btn => {
            btn.addEventListener('click', () => {
              LMS_STATE.selectedCategory = { _id: btn.getAttribute('data-id'), name: btn.querySelector('h4').textContent };
              loadCategoryDetailsView();
            });
          });
        }
      } else {
        const depts = await LMS_API.getDepartments();
        const catObj = depts.find(d => d._id === catId);
        if (catObj) {
          $('category-details-desc').textContent = catObj.description || 'Explore courses and branches in this educational domain.';
        }

        const cats = await LMS_API.getCategories(catId);
        if (cats.length === 0) {
          tracksList.innerHTML = "<div style='color:var(--text-muted); font-size:14px; text-align:left;'>No sub-branches registered in this category yet.</div>";
        } else {
          let html = `<div style="display:flex; flex-direction:column; gap:16px; width:100%;">`;
          for (let i = 0; i < cats.length; i++) {
            const subCat = cats[i];
            let domainCount = 0;
            try {
              const domains = await LMS_API.getDomains(subCat._id);
              domainCount = domains.length;
            } catch(e) {}

            html += `
              <div class="glass-card btn-subcat-click" data-id="${subCat._id}" style="cursor:pointer; display:flex; justify-content:space-between; align-items:center; width:100%;">
                <div style="text-align:left;">
                  <h4 style="font-size:15px; margin-bottom:4px;">${subCat.name}</h4>
                  <p style="font-size:13px; color:var(--text-muted); margin:0;">${subCat.description || 'No description.'}</p>
                </div>
                <span class="badge badge-primary">${domainCount} Domains</span>
              </div>
            `;
          }
          html += `</div>`;
          tracksList.innerHTML = html;

          tracksList.querySelectorAll('.btn-subcat-click').forEach(btn => {
            btn.addEventListener('click', () => {
              LMS_STATE.setState('activeView', 'user-courses');
              levelStack.length = 0;
              levelStack.push({ level: 'groups', name: 'Categories', id: null });
              const parentGroup = classifyDepartment(catObj) === 'technical' ? 'Technical' : 'Non-Technical';
              levelStack.push({ level: 'departments', name: parentGroup, id: classifyDepartment(catObj) });
              levelStack.push({ level: 'categories', name: LMS_STATE.selectedCategory.name, id: catId });
              navigateUserHierarchy(btn.getAttribute('data-id'), 'domain', btn.querySelector('h4').textContent);
            });
          });
        }
      }
    } catch(err) {
      tracksList.innerHTML = `<p style="color:var(--color-danger);">Failed to load branch detail: ${err.message}</p>`;
    }
  }

  async function loadEventDetailsView() {
    const evId = LMS_STATE.selectedEvent._id;
    $('event-details-title').textContent = "Loading Event...";
    $('event-details-date-time').textContent = "";
    $('event-details-action-card').innerHTML = "";

    try {
      const allEvents = await LMS_API.userGetEvents();
      const event = allEvents.find(e => e._id === evId);
      
      if (!event) {
        $('event-details-title').textContent = "Event Not Found";
        return;
      }

      $('event-details-title').textContent = event.title;
      $('event-details-date-time').textContent = `📅 ${event.date ? event.date.split('T')[0] : 'N/A'} | 📍 Location: ${event.location}`;
      $('event-details-desc-short').textContent = event.description;

      let myEvents = [];
      if (LMS_STATE.user) {
        try {
          myEvents = await LMS_API.userGetMyEvents();
        } catch(e) {}
      }
      const isRegistered = myEvents.some(me => me._id === evId);
      const actionCard = $('event-details-action-card');

      if (!LMS_STATE.user) {
        actionCard.innerHTML = `
          <p style="font-size:13px; color:var(--text-muted); margin-bottom:12px; text-align:left;">Sign in to register for this event.</p>
          <button class="btn btn-primary" id="btn-event-go-login" style="width:100%;">Sign In to Register</button>
        `;
        $('btn-event-go-login').addEventListener('click', () => {
          LMS_STATE.setState('activeView', 'login');
        });
      } else if (isRegistered) {
        actionCard.innerHTML = `
          <div class="registration-success-card" style="text-align:center;">
            <div class="success-icon" style="color:#10b981; font-size:3rem; margin-bottom:12px;"><i class="fa-solid fa-circle-check"></i></div>
            <h3 style="font-size:16px;">Registration Confirmed</h3>
            <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">You are successfully registered for this event. We have reserved your seat.</p>
            <button class="btn btn-outline card-btn" id="btn-event-back-events" style="margin-top:16px;">Back to Events Hub</button>
          </div>
        `;
        $('btn-event-back-events').addEventListener('click', () => {
          LMS_STATE.setState('activeView', 'events');
        });
      } else {
        actionCard.innerHTML = `
          <h3 class="sidebar-title" style="margin-bottom:16px; font-size:15px; text-align:left;">Confirm Attendance</h3>
          <p style="font-size:13px; color:var(--text-muted); margin-bottom:16px; text-align:left;">Register to secure your ticket and calendar invite.</p>
          <button class="btn btn-primary" id="btn-event-register" style="width:100%;">Register for Event</button>
        `;
        $('btn-event-register').addEventListener('click', async () => {
          LMS_STATE.setLoading(true);
          try {
            await LMS_API.userRegisterEvent(evId);
            LMS_STATE.showNotification('Registered for event successfully!', 'success');
            loadEventDetailsView();
          } catch(e) {
            LMS_STATE.showNotification(e.message, 'danger');
          } finally {
            LMS_STATE.setLoading(false);
          }
        });
      }
    } catch(err) {
      LMS_STATE.showNotification('Error loading event details: ' + err.message, 'danger');
    }
  }

  // --- Run Initialization ---
  init();
});
