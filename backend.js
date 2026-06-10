/**
 * Vortex LMS Local Mock Backend Server
 * Built with pure Node.js (Zero Dependencies)
 * Runs on http://localhost:5000
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

// Safe load of nodemailer package
let nodemailer;
try {
  nodemailer = require('nodemailer');
} catch (e) {
  console.log('⚠ nodemailer is not installed. Real email functionality will be disabled.');
}

// Load environment variables from .env file manually
function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    const lines = content.split(/\r?\n/);
    lines.forEach(line => {
      // Ignore comments and empty lines
      if (line.trim().startsWith('#') || !line.trim()) return;
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let val = match[2] || '';
        // Strip quotes
        if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
        else if (val.startsWith("'") && val.endsWith("'")) val = val.slice(1, -1);
        process.env[key] = val.trim();
      }
    });
    console.log('✔ Loaded environment variables from .env');
  }
}
loadEnv();

// Send real email using nodemailer if configured
async function sendRealEmail(to, tempPassword, verificationToken) {
  const hasEmailConfig = process.env.EMAIL_USER && process.env.EMAIL_PASS;
  if (!nodemailer || !hasEmailConfig) {
    return;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '465', 10),
    secure: process.env.EMAIL_SECURE !== 'false', // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const verificationLink = `http://localhost:3005/user/verify-email/${verificationToken}`;
  
  const mailOptions = {
    from: process.env.EMAIL_FROM || `"SkillSphere LMS" <${process.env.EMAIL_USER}>`,
    to: to,
    subject: 'SkillSphere LMS Account Activation',
    text: `Welcome to SkillSphere LMS!\n\nYour account has been created.\n\nTemporary Password: ${tempPassword}\nVerification Link: ${verificationLink}\n\nPlease verify your account and setup a new password on your first login.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #7c3aed; text-align: center;">Welcome to SkillSphere LMS!</h2>
        <p>Your student account has been created by the system administrator.</p>
        
        <div style="background-color: #f7fafc; padding: 15px; border-radius: 6px; margin: 20px 0; border: 1px solid #edf2f7;">
          <h4 style="margin-top: 0; color: #4a5568;">Your Temporary Credentials:</h4>
          <p style="margin: 5px 0;"><strong>Email:</strong> ${to}</p>
          <p style="margin: 5px 0;"><strong>Temporary Password:</strong> <code style="font-size: 14px; background: #e2e8f0; padding: 2px 6px; border-radius: 4px;">${tempPassword}</code></p>
        </div>
        
        <p>To activate your account, click the button below to verify your email address:</p>
        <div style="text-align: center; margin: 25px 0;">
          <a href="${verificationLink}" style="background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Activate Account & Verify Email</a>
        </div>
        
        <p style="font-size: 12px; color: #718096; margin-top: 30px; border-top: 1px solid #edf2f7; padding-top: 15px;">
          If the button above does not work, copy and paste this URL into your browser:<br>
          <a href="${verificationLink}" style="color: #7c3aed;">${verificationLink}</a>
        </p>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`✉ Email successfully sent to ${to}: ${info.messageId}`);
  } catch (error) {
    console.error('❌ Failed to send email via nodemailer:', error);
  }
}

const PORT = 5000;
const DB_FILE = path.join(__dirname, 'db.json');

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substring(2, 9);

// Initial database structure
const DEFAULT_DB = {
  users: [
    {
      _id: "admin-id",
      name: "System Admin",
      email: "admin@lms.com",
      password: "adminpassword123",
      role: "admin",
      isVerified: true,
      isFirstLogin: false,
      createdAt: new Date().toISOString()
    },
    {
      _id: "user-id",
      name: "John Doe",
      email: "user@lms.com",
      password: "userpassword123",
      role: "user",
      isVerified: true,
      isFirstLogin: false,
      createdAt: new Date().toISOString()
    }
  ],
  departments: [
    { _id: "dept-eng", name: "Engineering", description: "Software development and engineering catalog." },
    { _id: "dept-des", name: "Design", description: "UI/UX and creative design courses." }
  ],
  categories: [
    { _id: "cat-fe", departmentId: "dept-eng", name: "Frontend Development", description: "Web building technologies." },
    { _id: "cat-ui", departmentId: "dept-des", name: "UI/UX Design", description: "User interfaces and research." }
  ],
  domains: [
    { _id: "dom-js", categoryId: "cat-fe", name: "JavaScript Ecosystem", description: "Modern JS core and frameworks." },
    { _id: "dom-fig", categoryId: "cat-ui", name: "Figma Mastery", description: "Digital design tool workflows." }
  ],
  tracks: [
    { _id: "track-react", domainId: "dom-js", name: "React Framework", description: "Build scalable SPAs with React." },
    { _id: "track-layouts", domainId: "dom-fig", name: "Advanced Figma", description: "Components, variables, and layouts." }
  ],
  courses: [
    { _id: "course-react-101", trackId: "track-react", name: "Introduction to React.jsx", description: "Master props, state, hooks, and component hierarchy.", duration: "10 hours", instructor: "Sarah Connor", status: "Active" },
    { _id: "course-figma-autolayout", trackId: "track-layouts", name: "Figma Auto-Layout Essentials", description: "Create fully responsive cards, menus, and landing pages.", duration: "6 hours", instructor: "Alex Mercer", status: "Active" }
  ],
  modules: [
    { _id: "mod-r1", courseId: "course-react-101", name: "Module 1: React Fundamentals", order: 1 },
    { _id: "mod-f1", courseId: "course-figma-autolayout", name: "Module 1: Auto-Layout Core", order: 1 }
  ],
  submodules: [
    { _id: "sub-r11", moduleId: "mod-r1", name: "1.1 Welcome & JSX Syntax", order: 1 },
    { _id: "sub-r12", moduleId: "mod-r1", name: "1.2 Props & Dynamic Rendering", order: 2 },
    { _id: "sub-f11", moduleId: "mod-f1", name: "1.1 Constraints vs Auto-Layout", order: 1 }
  ],
  videos: [
    { _id: "vid-r11", subModuleId: "sub-r11", title: "React Intro Video Tutorial", videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", duration: "12 mins" },
    { _id: "vid-r12", subModuleId: "sub-r12", title: "Props and State Deep Dive", videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", duration: "18 mins" },
    { _id: "vid-f11", subModuleId: "sub-f11", title: "Mastering Figma Layout Constraints", videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", duration: "15 mins" }
  ],
  assignments: [
    { _id: "assign-r1", moduleId: "mod-r1", title: "React Component Coding Challenge", description: "Build a responsive profile card component with props.", maxMarks: 100 }
  ],
  enrollments: [],
  certificates: [],
  events: [
    { _id: "event-js-summit", title: "JavaScript Summit 2026", description: "A virtual conference highlighting ESNext, framework trends, and web assembly.", date: "2026-07-15", location: "Online (GatherTown)" },
    { _id: "event-figma-workshop", title: "Figma Design System Hands-on", description: "A workshop on component variables, library publishing, and styles.", date: "2026-08-20", location: "Design Room 4B" }
  ],
  registrations: []
};

// Database state
let db = { ...DEFAULT_DB };

// Load database from file
function loadDatabase() {
  if (fs.existsSync(DB_FILE)) {
    try {
      db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      console.log('✔ Loaded mock database from:', DB_FILE);
    } catch (e) {
      console.error('✘ Error parsing db.json, resetting to defaults.', e);
      db = { ...DEFAULT_DB };
    }
  } else {
    saveDatabase();
    console.log('✔ Created new default mock database at:', DB_FILE);
  }
}

// Save database to file
function saveDatabase() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  } catch (e) {
    console.error('✘ Error saving database:', e);
  }
}

// Load it initially
loadDatabase();

// CORS Headers helper
const setCorsHeaders = (res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
};

// JSON response helper
const sendJSON = (res, statusCode, data) => {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
};

// Error response helper
const sendError = (res, statusCode, message) => {
  sendJSON(res, statusCode, { success: false, error: message });
};

// Request body parser helper
const parseBody = (req) => {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        resolve({});
      }
    });
  });
};

// Auth helper: Extracts user from Authorization header
const authenticate = (req) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.substring(7);
  return db.users.find(u => u._id === token || `token-${u._id}` === token);
};

// Server core request listener
const server = http.createServer(async (req, res) => {
  setCorsHeaders(res);

  // Handle preflight OPTIONS requests
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  const pathname = urlObj.pathname;
  const searchParams = urlObj.searchParams;

  console.log(`[Backend Request] ${req.method} ${pathname}`);

  try {
    // --- 1. ADMIN LOGIN ---
    if (req.method === 'POST' && pathname === '/api/v1/admin/login') {
      const { email, password } = await parseBody(req);
      const user = db.users.find(u => u.email === email && u.role === 'admin');
      
      if (!user || user.password !== password) {
        return sendError(res, 401, 'Invalid admin credentials');
      }

      return sendJSON(res, 200, {
        success: true,
        token: `token-${user._id}`,
        role: 'admin'
      });
    }

    // --- 2. USER LOGIN ---
    if (req.method === 'POST' && pathname === '/api/v1/user/login') {
      const { email, password } = await parseBody(req);
      const user = db.users.find(u => u.email === email && u.role === 'user');
      
      if (!user || user.password !== password) {
        return sendError(res, 401, 'Invalid credentials');
      }

      if (!user.isVerified) {
        return sendError(res, 400, 'Please verify your email address to log in.');
      }

      return sendJSON(res, 200, {
        success: true,
        token: `token-${user._id}`,
        role: 'user',
        isFirstLogin: user.isFirstLogin
      });
    }

    // --- 3. CREATE USER (Admin Only) ---
    if (req.method === 'POST' && pathname === '/api/v1/admin/create-user') {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') {
        return sendError(res, 403, 'Admin authorization required');
      }

      const { name, email } = await parseBody(req);
      if (!name || !email) {
        return sendError(res, 400, 'Name and email are required');
      }

      const existing = db.users.find(u => u.email === email);
      if (existing) {
        return sendError(res, 400, 'User with this email already exists');
      }

      // Generate credentials
      const tempPassword = 'temp_' + Math.floor(Math.random() * 900000 + 100000);
      const verificationToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

      const hasEmailConfig = process.env.EMAIL_USER && process.env.EMAIL_PASS;

      const newUser = {
        _id: generateId(),
        name,
        email,
        password: tempPassword,
        role: 'user',
        isVerified: hasEmailConfig ? false : true, // Auto-verify if no email config is provided
        isFirstLogin: true,
        createdBy: admin._id,
        verificationToken: verificationToken,
        verificationTokenExpire: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      db.users.push(newUser);
      saveDatabase();

      // Send real email if SMTP is configured
      sendRealEmail(email, tempPassword, verificationToken);

      // Print nice console logs simulating sent mail
      console.log(`\n==================================================`);
      console.log(`📧  [MOCK EMAIL SENT TO ${email}]`);
      console.log(`   👉 Verification Link: http://localhost:3005/user/verify-email/${verificationToken}`);
      console.log(`   👉 Temporary Password: ${tempPassword}`);
      console.log(`==================================================\n`);

      // Return user data envelope with token and password
      return sendJSON(res, 201, {
        success: true,
        data: {
          ...newUser,
          password: tempPassword // Provide raw temporary password back so admin can read it directly
        }
      });
    }

    // --- 4. GET ALL USERS (Admin Only) ---
    if (req.method === 'GET' && pathname === '/api/v1/admin/users') {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') {
        return sendError(res, 403, 'Admin authorization required');
      }
      return sendJSON(res, 200, { success: true, data: db.users });
    }

    // --- 5. VERIFY EMAIL ---
    if (req.method === 'GET' && pathname.startsWith('/api/v1/user/verify-email/')) {
      const token = pathname.split('/').pop();
      const user = db.users.find(u => u.verificationToken === token);
      
      if (!user) {
        return sendError(res, 400, 'Invalid or expired token');
      }

      user.isVerified = true;
      user.verificationToken = undefined; // clear token
      user.verificationTokenExpire = undefined;
      user.updatedAt = new Date().toISOString();
      saveDatabase();

      console.log(`✔ User ${user.email} verified successfully!`);
      return sendJSON(res, 200, { success: true, message: 'Email verified successfully! You can now log in.' });
    }

    // --- 6. CHANGE PASSWORD ---
    if (req.method === 'PUT' && pathname === '/api/v1/user/change-password') {
      const user = authenticate(req);
      if (!user) {
        return sendError(res, 401, 'Unauthorized');
      }

      const { newPassword } = await parseBody(req);
      if (!newPassword || newPassword.length < 6) {
        return sendError(res, 400, 'Password must be at least 6 characters long');
      }

      user.password = newPassword;
      user.isFirstLogin = false;
      user.updatedAt = new Date().toISOString();
      saveDatabase();

      console.log(`✔ User ${user.email} changed their password successfully.`);
      return sendJSON(res, 200, { success: true, message: 'Password updated successfully' });
    }

    // --- 7. COURSE HIERARCHY (GET DEPARTMENTS) ---
    if (req.method === 'GET' && pathname === '/api/v1/hierarchy/departments') {
      return sendJSON(res, 200, { success: true, data: db.departments });
    }

    // --- 8. CREATE DEPARTMENT (Admin Only) ---
    if (req.method === 'POST' && pathname === '/api/v1/hierarchy/departments') {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const { name, description } = await parseBody(req);
      const newDept = { _id: 'dept-' + generateId(), name, description };
      db.departments.push(newDept);
      saveDatabase();
      return sendJSON(res, 201, { success: true, data: newDept });
    }

    // --- UPDATE DEPARTMENT (Admin Only) ---
    if (req.method === 'PUT' && pathname.startsWith('/api/v1/hierarchy/departments/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const id = pathname.split('/').pop();
      const dept = db.departments.find(d => d._id === id);
      if (!dept) return sendError(res, 404, 'Department not found');

      const { name, description } = await parseBody(req);
      dept.name = name || dept.name;
      dept.description = description || dept.description;
      saveDatabase();
      return sendJSON(res, 200, { success: true, data: dept });
    }

    // --- DELETE DEPARTMENT (Admin Only) ---
    if (req.method === 'DELETE' && pathname.startsWith('/api/v1/hierarchy/departments/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const id = pathname.split('/').pop();
      const index = db.departments.findIndex(d => d._id === id);
      if (index === -1) return sendError(res, 404, 'Department not found');

      db.departments.splice(index, 1);

      // Cascade Categories
      const catsToDelete = db.categories.filter(c => c.departmentId === id).map(c => c._id);
      db.categories = db.categories.filter(c => c.departmentId !== id);

      // Cascade Domains
      const domsToDelete = db.domains.filter(d => catsToDelete.includes(d.categoryId)).map(d => d._id);
      db.domains = db.domains.filter(d => !catsToDelete.includes(d.categoryId));

      // Cascade Tracks
      const tracksToDelete = db.tracks.filter(t => domsToDelete.includes(t.domainId)).map(t => t._id);
      db.tracks = db.tracks.filter(t => !domsToDelete.includes(t.domainId));

      // Cascade Courses
      const coursesToDelete = db.courses.filter(c => tracksToDelete.includes(c.trackId)).map(c => c._id);
      db.courses = db.courses.filter(c => !tracksToDelete.includes(c.trackId));

      // Cascade Modules
      const modsToDelete = db.modules.filter(m => coursesToDelete.includes(m.courseId)).map(m => m._id);
      db.modules = db.modules.filter(m => !coursesToDelete.includes(m.courseId));

      // Cascade Submodules
      const subsToDelete = db.submodules.filter(s => modsToDelete.includes(s.moduleId)).map(s => s._id);
      db.submodules = db.submodules.filter(s => !modsToDelete.includes(s.moduleId));

      // Cascade Videos
      db.videos = db.videos.filter(v => !subsToDelete.includes(v.subModuleId));

      // Cascade Assignments
      db.assignments = db.assignments.filter(a => !modsToDelete.includes(a.moduleId));

      // Cascade Enrollments & Certificates
      db.enrollments = db.enrollments.filter(e => !coursesToDelete.includes(e.courseId));
      db.certificates = db.certificates.filter(c => !coursesToDelete.includes(c.courseId));

      saveDatabase();
      return sendJSON(res, 200, { success: true, message: 'Department and all sub-hierarchy items deleted' });
    }

    // --- 9. GET CATEGORIES ---
    if (req.method === 'GET' && pathname === '/api/v1/hierarchy/categories') {
      const deptId = searchParams.get('departmentId');
      const filtered = db.categories.filter(c => c.departmentId === deptId);
      return sendJSON(res, 200, { success: true, data: filtered });
    }

    // --- 10. CREATE CATEGORY (Admin Only) ---
    if (req.method === 'POST' && pathname === '/api/v1/hierarchy/categories') {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const { departmentId, name, description } = await parseBody(req);
      const newCat = { _id: 'cat-' + generateId(), departmentId, name, description };
      db.categories.push(newCat);
      saveDatabase();
      return sendJSON(res, 201, { success: true, data: newCat });
    }

    // --- UPDATE CATEGORY (Admin Only) ---
    if (req.method === 'PUT' && pathname.startsWith('/api/v1/hierarchy/categories/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const id = pathname.split('/').pop();
      const cat = db.categories.find(c => c._id === id);
      if (!cat) return sendError(res, 404, 'Category not found');

      const { departmentId, name, description } = await parseBody(req);
      cat.departmentId = departmentId || cat.departmentId;
      cat.name = name || cat.name;
      cat.description = description || cat.description;
      saveDatabase();
      return sendJSON(res, 200, { success: true, data: cat });
    }

    // --- DELETE CATEGORY (Admin Only) ---
    if (req.method === 'DELETE' && pathname.startsWith('/api/v1/hierarchy/categories/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const id = pathname.split('/').pop();
      const index = db.categories.findIndex(c => c._id === id);
      if (index === -1) return sendError(res, 404, 'Category not found');

      db.categories.splice(index, 1);

      // Cascade Domains
      const domsToDelete = db.domains.filter(d => d.categoryId === id).map(d => d._id);
      db.domains = db.domains.filter(d => d.categoryId !== id);

      // Cascade Tracks
      const tracksToDelete = db.tracks.filter(t => domsToDelete.includes(t.domainId)).map(t => t._id);
      db.tracks = db.tracks.filter(t => !domsToDelete.includes(t.domainId));

      // Cascade Courses
      const coursesToDelete = db.courses.filter(c => tracksToDelete.includes(c.trackId)).map(c => c._id);
      db.courses = db.courses.filter(c => !tracksToDelete.includes(c.trackId));

      // Cascade Modules
      const modsToDelete = db.modules.filter(m => coursesToDelete.includes(m.courseId)).map(m => m._id);
      db.modules = db.modules.filter(m => !coursesToDelete.includes(m.courseId));

      // Cascade Submodules
      const subsToDelete = db.submodules.filter(s => modsToDelete.includes(s.moduleId)).map(s => s._id);
      db.submodules = db.submodules.filter(s => !modsToDelete.includes(s.moduleId));

      // Cascade Videos
      db.videos = db.videos.filter(v => !subsToDelete.includes(v.subModuleId));

      // Cascade Assignments
      db.assignments = db.assignments.filter(a => !modsToDelete.includes(a.moduleId));

      // Cascade Enrollments & Certificates
      db.enrollments = db.enrollments.filter(e => !coursesToDelete.includes(e.courseId));
      db.certificates = db.certificates.filter(c => !coursesToDelete.includes(c.courseId));

      saveDatabase();
      return sendJSON(res, 200, { success: true, message: 'Category and all sub-hierarchy items deleted' });
    }

    // --- 11. GET DOMAINS ---
    if (req.method === 'GET' && pathname === '/api/v1/hierarchy/domains') {
      const catId = searchParams.get('categoryId');
      const filtered = db.domains.filter(d => d.categoryId === catId);
      return sendJSON(res, 200, { success: true, data: filtered });
    }

    // --- 12. CREATE DOMAIN (Admin Only) ---
    if (req.method === 'POST' && pathname === '/api/v1/hierarchy/domains') {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const { categoryId, name, description } = await parseBody(req);
      const newDom = { _id: 'dom-' + generateId(), categoryId, name, description };
      db.domains.push(newDom);
      saveDatabase();
      return sendJSON(res, 201, { success: true, data: newDom });
    }

    // --- UPDATE DOMAIN (Admin Only) ---
    if (req.method === 'PUT' && pathname.startsWith('/api/v1/hierarchy/domains/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const id = pathname.split('/').pop();
      const dom = db.domains.find(d => d._id === id);
      if (!dom) return sendError(res, 404, 'Domain not found');

      const { categoryId, name, description } = await parseBody(req);
      dom.categoryId = categoryId || dom.categoryId;
      dom.name = name || dom.name;
      dom.description = description || dom.description;
      saveDatabase();
      return sendJSON(res, 200, { success: true, data: dom });
    }

    // --- DELETE DOMAIN (Admin Only) ---
    if (req.method === 'DELETE' && pathname.startsWith('/api/v1/hierarchy/domains/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const id = pathname.split('/').pop();
      const index = db.domains.findIndex(d => d._id === id);
      if (index === -1) return sendError(res, 404, 'Domain not found');

      db.domains.splice(index, 1);

      // Cascade Tracks
      const tracksToDelete = db.tracks.filter(t => t.domainId === id).map(t => t._id);
      db.tracks = db.tracks.filter(t => t.domainId !== id);

      // Cascade Courses
      const coursesToDelete = db.courses.filter(c => tracksToDelete.includes(c.trackId)).map(c => c._id);
      db.courses = db.courses.filter(c => !tracksToDelete.includes(c.trackId));

      // Cascade Modules
      const modsToDelete = db.modules.filter(m => coursesToDelete.includes(m.courseId)).map(m => m._id);
      db.modules = db.modules.filter(m => !coursesToDelete.includes(m.courseId));

      // Cascade Submodules
      const subsToDelete = db.submodules.filter(s => modsToDelete.includes(s.moduleId)).map(s => s._id);
      db.submodules = db.submodules.filter(s => !modsToDelete.includes(s.moduleId));

      // Cascade Videos
      db.videos = db.videos.filter(v => !subsToDelete.includes(v.subModuleId));

      // Cascade Assignments
      db.assignments = db.assignments.filter(a => !modsToDelete.includes(a.moduleId));

      // Cascade Enrollments & Certificates
      db.enrollments = db.enrollments.filter(e => !coursesToDelete.includes(e.courseId));
      db.certificates = db.certificates.filter(c => !coursesToDelete.includes(c.courseId));

      saveDatabase();
      return sendJSON(res, 200, { success: true, message: 'Domain and all sub-hierarchy items deleted' });
    }

    // --- 13. GET TRACKS ---
    if (req.method === 'GET' && pathname === '/api/v1/hierarchy/tracks') {
      const domId = searchParams.get('domainId');
      const filtered = db.tracks.filter(t => t.domainId === domId);
      return sendJSON(res, 200, { success: true, data: filtered });
    }

    // --- 14. CREATE TRACK (Admin Only) ---
    if (req.method === 'POST' && pathname === '/api/v1/hierarchy/tracks') {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const { domainId, name, description } = await parseBody(req);
      const newTrack = { _id: 'track-' + generateId(), domainId, name, description };
      db.tracks.push(newTrack);
      saveDatabase();
      return sendJSON(res, 201, { success: true, data: newTrack });
    }

    // --- UPDATE TRACK (Admin Only) ---
    if (req.method === 'PUT' && pathname.startsWith('/api/v1/hierarchy/tracks/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const id = pathname.split('/').pop();
      const track = db.tracks.find(t => t._id === id);
      if (!track) return sendError(res, 404, 'Track not found');

      const { domainId, name, description } = await parseBody(req);
      track.domainId = domainId || track.domainId;
      track.name = name || track.name;
      track.description = description || track.description;
      saveDatabase();
      return sendJSON(res, 200, { success: true, data: track });
    }

    // --- DELETE TRACK (Admin Only) ---
    if (req.method === 'DELETE' && pathname.startsWith('/api/v1/hierarchy/tracks/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const id = pathname.split('/').pop();
      const index = db.tracks.findIndex(t => t._id === id);
      if (index === -1) return sendError(res, 404, 'Track not found');

      db.tracks.splice(index, 1);

      // Cascade Courses
      const coursesToDelete = db.courses.filter(c => c.trackId === id).map(c => c._id);
      db.courses = db.courses.filter(c => c.trackId !== id);

      // Cascade Modules
      const modsToDelete = db.modules.filter(m => coursesToDelete.includes(m.courseId)).map(m => m._id);
      db.modules = db.modules.filter(m => !coursesToDelete.includes(m.courseId));

      // Cascade Submodules
      const subsToDelete = db.submodules.filter(s => modsToDelete.includes(s.moduleId)).map(s => s._id);
      db.submodules = db.submodules.filter(s => !modsToDelete.includes(s.moduleId));

      // Cascade Videos
      db.videos = db.videos.filter(v => !subsToDelete.includes(v.subModuleId));

      // Cascade Assignments
      db.assignments = db.assignments.filter(a => !modsToDelete.includes(a.moduleId));

      // Cascade Enrollments & Certificates
      db.enrollments = db.enrollments.filter(e => !coursesToDelete.includes(e.courseId));
      db.certificates = db.certificates.filter(c => !coursesToDelete.includes(c.courseId));

      saveDatabase();
      return sendJSON(res, 200, { success: true, message: 'Track and all cascading courses deleted' });
    }

    // --- 15. GET COURSES ---
    if (req.method === 'GET' && pathname === '/api/v1/content/courses') {
      const trackId = searchParams.get('trackId');
      const filtered = trackId ? db.courses.filter(c => c.trackId === trackId) : db.courses;
      return sendJSON(res, 200, { success: true, data: filtered });
    }

    // --- 16. CREATE COURSE (Admin Only) ---
    if (req.method === 'POST' && pathname === '/api/v1/content/courses') {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const { trackId, name, description, duration, instructor } = await parseBody(req);
      const newCourse = { _id: 'course-' + generateId(), trackId, name, description, duration, instructor, status: 'Active' };
      db.courses.push(newCourse);
      saveDatabase();
      return sendJSON(res, 201, { success: true, data: newCourse });
    }

    // --- UPDATE COURSE (Admin Only) ---
    if (req.method === 'PUT' && pathname.startsWith('/api/v1/content/courses/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const id = pathname.split('/').pop();
      const course = db.courses.find(c => c._id === id);
      if (!course) return sendError(res, 404, 'Course not found');

      const { trackId, name, description, duration, instructor, status } = await parseBody(req);
      course.trackId = trackId || course.trackId;
      course.name = name || course.name;
      course.description = description || course.description;
      course.duration = duration || course.duration;
      course.instructor = instructor || course.instructor;
      course.status = status || course.status;
      saveDatabase();
      return sendJSON(res, 200, { success: true, data: course });
    }

    // --- DELETE COURSE (Admin Only) ---
    if (req.method === 'DELETE' && pathname.startsWith('/api/v1/content/courses/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const id = pathname.split('/').pop();
      const index = db.courses.findIndex(c => c._id === id);
      if (index === -1) return sendError(res, 404, 'Course not found');

      db.courses.splice(index, 1);

      // Cascade Modules
      const modsToDelete = db.modules.filter(m => m.courseId === id).map(m => m._id);
      db.modules = db.modules.filter(m => m.courseId !== id);

      // Cascade Submodules
      const subsToDelete = db.submodules.filter(s => modsToDelete.includes(s.moduleId)).map(s => s._id);
      db.submodules = db.submodules.filter(s => !modsToDelete.includes(s.moduleId));

      // Cascade Videos
      db.videos = db.videos.filter(v => !subsToDelete.includes(v.subModuleId));

      // Cascade Assignments
      db.assignments = db.assignments.filter(a => !modsToDelete.includes(a.moduleId));

      // Cascade Enrollments & Certificates
      db.enrollments = db.enrollments.filter(e => e.courseId !== id);
      db.certificates = db.certificates.filter(c => c.courseId !== id);

      saveDatabase();
      return sendJSON(res, 200, { success: true, message: 'Course and all cascading contents deleted' });
    }

    // --- 17. GET MODULES ---
    if (req.method === 'GET' && pathname === '/api/v1/content/modules') {
      const courseId = searchParams.get('courseId');
      const filtered = db.modules.filter(m => m.courseId === courseId).sort((a,b) => a.order - b.order);
      return sendJSON(res, 200, { success: true, data: filtered });
    }

    // --- 18. CREATE MODULE (Admin Only) ---
    if (req.method === 'POST' && pathname === '/api/v1/content/modules') {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const { courseId, name, order } = await parseBody(req);
      const newMod = { _id: 'mod-' + generateId(), courseId, name, order: parseInt(order) || 1 };
      db.modules.push(newMod);
      saveDatabase();
      return sendJSON(res, 201, { success: true, data: newMod });
    }

    // --- UPDATE MODULE (Admin Only) ---
    if (req.method === 'PUT' && pathname.startsWith('/api/v1/content/modules/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const id = pathname.split('/').pop();
      const mod = db.modules.find(m => m._id === id);
      if (!mod) return sendError(res, 404, 'Module not found');

      const { courseId, name, order } = await parseBody(req);
      mod.courseId = courseId || mod.courseId;
      mod.name = name || mod.name;
      mod.order = parseInt(order) || mod.order;
      saveDatabase();
      return sendJSON(res, 200, { success: true, data: mod });
    }

    // --- DELETE MODULE (Admin Only) ---
    if (req.method === 'DELETE' && pathname.startsWith('/api/v1/content/modules/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const id = pathname.split('/').pop();
      const index = db.modules.findIndex(m => m._id === id);
      if (index === -1) return sendError(res, 404, 'Module not found');

      db.modules.splice(index, 1);

      // Cascade Submodules
      const subsToDelete = db.submodules.filter(s => s.moduleId === id).map(s => s._id);
      db.submodules = db.submodules.filter(s => s.moduleId !== id);

      // Cascade Videos
      db.videos = db.videos.filter(v => !subsToDelete.includes(v.subModuleId));

      // Cascade Assignments
      db.assignments = db.assignments.filter(a => a.moduleId !== id);

      saveDatabase();
      return sendJSON(res, 200, { success: true, message: 'Module and all cascading contents deleted' });
    }

    // --- 19. GET SUBMODULES ---
    if (req.method === 'GET' && pathname === '/api/v1/content/sub-modules') {
      const moduleId = searchParams.get('moduleId');
      const filtered = db.submodules.filter(sm => sm.moduleId === moduleId).sort((a,b) => a.order - b.order);
      return sendJSON(res, 200, { success: true, data: filtered });
    }

    // --- 20. CREATE SUBMODULE (Admin Only) ---
    if (req.method === 'POST' && pathname === '/api/v1/content/sub-modules') {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const { moduleId, name, order } = await parseBody(req);
      const newSub = { _id: 'sub-' + generateId(), moduleId, name, order: parseInt(order) || 1 };
      db.submodules.push(newSub);
      saveDatabase();
      return sendJSON(res, 201, { success: true, data: newSub });
    }

    // --- UPDATE SUBMODULE (Admin Only) ---
    if (req.method === 'PUT' && pathname.startsWith('/api/v1/content/sub-modules/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const id = pathname.split('/').pop();
      const sub = db.submodules.find(s => s._id === id);
      if (!sub) return sendError(res, 404, 'Sub-module not found');

      const { moduleId, name, order } = await parseBody(req);
      sub.moduleId = moduleId || sub.moduleId;
      sub.name = name || sub.name;
      sub.order = parseInt(order) || sub.order;
      saveDatabase();
      return sendJSON(res, 200, { success: true, data: sub });
    }

    // --- DELETE SUBMODULE (Admin Only) ---
    if (req.method === 'DELETE' && pathname.startsWith('/api/v1/content/sub-modules/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const id = pathname.split('/').pop();
      const index = db.submodules.findIndex(s => s._id === id);
      if (index === -1) return sendError(res, 404, 'Sub-module not found');

      db.submodules.splice(index, 1);

      // Cascade Videos
      db.videos = db.videos.filter(v => v.subModuleId !== id);

      saveDatabase();
      return sendJSON(res, 200, { success: true, message: 'Sub-module and video content deleted' });
    }

    // --- 21. GET VIDEOS ---
    if (req.method === 'GET' && pathname === '/api/v1/content/videos') {
      const subModuleId = searchParams.get('subModuleId');
      const filtered = db.videos.filter(v => v.subModuleId === subModuleId);
      return sendJSON(res, 200, { success: true, data: filtered });
    }

    // --- 22. CREATE VIDEO (Admin Only) ---
    if (req.method === 'POST' && pathname === '/api/v1/content/videos') {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const { subModuleId, title, videoUrl, duration } = await parseBody(req);
      const newVid = { _id: 'vid-' + generateId(), subModuleId, title, videoUrl, duration };
      db.videos.push(newVid);
      saveDatabase();
      return sendJSON(res, 201, { success: true, data: newVid });
    }

    // --- UPDATE VIDEO (Admin Only) ---
    if (req.method === 'PUT' && pathname.startsWith('/api/v1/content/videos/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const id = pathname.split('/').pop();
      const vid = db.videos.find(v => v._id === id);
      if (!vid) return sendError(res, 404, 'Video not found');

      const { subModuleId, title, videoUrl, duration } = await parseBody(req);
      vid.subModuleId = subModuleId || vid.subModuleId;
      vid.title = title || vid.title;
      vid.videoUrl = videoUrl || vid.videoUrl;
      vid.duration = duration || vid.duration;
      saveDatabase();
      return sendJSON(res, 200, { success: true, data: vid });
    }

    // --- DELETE VIDEO (Admin Only) ---
    if (req.method === 'DELETE' && pathname.startsWith('/api/v1/content/videos/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const id = pathname.split('/').pop();
      const index = db.videos.findIndex(v => v._id === id);
      if (index === -1) return sendError(res, 404, 'Video not found');

      db.videos.splice(index, 1);
      saveDatabase();
      return sendJSON(res, 200, { success: true, message: 'Video deleted' });
    }

    // --- 23. GET MODULE ASSIGNMENTS ---
    if (req.method === 'GET' && pathname === '/api/v1/content/assignments') {
      const moduleId = searchParams.get('moduleId');
      const filtered = db.assignments.filter(a => a.moduleId === moduleId);
      return sendJSON(res, 200, { success: true, data: filtered });
    }

    // --- 24. GET FINAL ASSIGNMENTS (Mock empty list) ---
    if (req.method === 'GET' && pathname === '/api/v1/content/final-assignments') {
      return sendJSON(res, 200, { success: true, data: [] });
    }

    // --- 25. CREATE ASSIGNMENT (Admin Only) ---
    if (req.method === 'POST' && pathname === '/api/v1/content/assignments') {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const { moduleId, title, description, maxMarks } = await parseBody(req);
      const newAssign = { _id: 'assign-' + generateId(), moduleId, title, description, maxMarks: parseInt(maxMarks) || 100 };
      db.assignments.push(newAssign);
      saveDatabase();
      return sendJSON(res, 201, { success: true, data: newAssign });
    }

    // --- UPDATE ASSIGNMENT (Admin Only) ---
    if (req.method === 'PUT' && pathname.startsWith('/api/v1/content/assignments/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const id = pathname.split('/').pop();
      const asg = db.assignments.find(a => a._id === id);
      if (!asg) return sendError(res, 404, 'Assignment not found');

      const { moduleId, title, description, maxMarks } = await parseBody(req);
      asg.moduleId = moduleId || asg.moduleId;
      asg.title = title || asg.title;
      asg.description = description || asg.description;
      asg.maxMarks = parseInt(maxMarks) || asg.maxMarks;
      saveDatabase();
      return sendJSON(res, 200, { success: true, data: asg });
    }

    // --- DELETE ASSIGNMENT (Admin Only) ---
    if (req.method === 'DELETE' && pathname.startsWith('/api/v1/content/assignments/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const id = pathname.split('/').pop();
      const index = db.assignments.findIndex(a => a._id === id);
      if (index === -1) return sendError(res, 404, 'Assignment not found');

      db.assignments.splice(index, 1);
      saveDatabase();
      return sendJSON(res, 200, { success: true, message: 'Assignment deleted' });
    }

    // --- 26. ENROLL IN COURSE ---
    if (req.method === 'POST' && pathname === '/api/v1/enrollments') {
      const user = authenticate(req);
      if (!user) return sendError(res, 401, 'Unauthorized');

      const { courseId } = await parseBody(req);
      const course = db.courses.find(c => c._id === courseId);
      if (!course) return sendError(res, 404, 'Course not found');

      const existing = db.enrollments.find(e => e.userId === user._id && e.courseId === courseId);
      if (existing) return sendJSON(res, 200, { success: true, data: existing });

      const newEnroll = {
        _id: 'enroll-' + generateId(),
        userId: user._id,
        courseId: courseId,
        courseName: course.name,
        progress: 0,
        completedSubModules: [],
        createdAt: new Date().toISOString()
      };

      db.enrollments.push(newEnroll);
      saveDatabase();
      return sendJSON(res, 201, { success: true, data: newEnroll });
    }

    // --- 27. GET MY ENROLLMENTS ---
    if (req.method === 'GET' && pathname === '/api/v1/enrollments/me') {
      const user = authenticate(req);
      if (!user) return sendError(res, 401, 'Unauthorized');

      const list = db.enrollments.filter(e => e.userId === user._id);
      return sendJSON(res, 200, { success: true, data: list });
    }

    // --- 28. UPDATE ENROLLMENT PROGRESS ---
    if (req.method === 'PUT' && pathname.startsWith('/api/v1/enrollments/') && pathname.endsWith('/progress')) {
      const user = authenticate(req);
      if (!user) return sendError(res, 401, 'Unauthorized');

      const parts = pathname.split('/');
      const enrollId = parts[3];

      const enroll = db.enrollments.find(e => e._id === enrollId && e.userId === user._id);
      if (!enroll) return sendError(res, 404, 'Enrollment not found');

      const { subModuleId } = await parseBody(req);
      if (!subModuleId) return sendError(res, 400, 'subModuleId is required');

      if (!enroll.completedSubModules.includes(subModuleId)) {
        enroll.completedSubModules.push(subModuleId);
      }

      // Calculate progress percentage
      // Find all submodules for this course
      const course = db.courses.find(c => c._id === enroll.courseId);
      const modulesForCourse = db.modules.filter(m => m.courseId === course._id).map(m => m._id);
      const totalSubmodules = db.submodules.filter(sm => modulesForCourse.includes(sm.moduleId)).length;

      if (totalSubmodules > 0) {
        enroll.progress = Math.min(100, Math.round((enroll.completedSubModules.length / totalSubmodules) * 100));
      } else {
        enroll.progress = 100;
      }

      saveDatabase();
      return sendJSON(res, 200, { success: true, data: enroll });
    }

    // --- 29. CANCEL ENROLLMENT ---
    if (req.method === 'PUT' && pathname.startsWith('/api/v1/enrollments/') && pathname.endsWith('/cancel')) {
      const user = authenticate(req);
      if (!user) return sendError(res, 401, 'Unauthorized');

      const parts = pathname.split('/');
      const enrollId = parts[3];

      const idx = db.enrollments.findIndex(e => e._id === enrollId && e.userId === user._id);
      if (idx === -1) return sendError(res, 404, 'Enrollment not found');

      db.enrollments.splice(idx, 1);
      saveDatabase();
      return sendJSON(res, 200, { success: true, message: 'Enrollment cancelled' });
    }

    // --- 30. ADMIN: GET COURSE ENROLLMENTS ---
    if (req.method === 'GET' && pathname.startsWith('/api/v1/enrollments/course/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const courseId = pathname.split('/').pop();
      const list = db.enrollments.filter(e => e.courseId === courseId).map(e => {
        const student = db.users.find(u => u._id === e.userId) || {};
        return {
          _id: e._id,
          userId: { _id: student._id, name: student.name, email: student.email },
          progress: e.progress,
          createdAt: e.createdAt
        };
      });

      return sendJSON(res, 200, { success: true, data: list });
    }

    // --- 31. GENERATE CERTIFICATE ---
    if (req.method === 'POST' && pathname === '/api/v1/certificates/generate') {
      const user = authenticate(req);
      if (!user) return sendError(res, 401, 'Unauthorized');

      const { courseId } = await parseBody(req);
      const course = db.courses.find(c => c._id === courseId);
      if (!course) return sendError(res, 404, 'Course not found');

      const enroll = db.enrollments.find(e => e.userId === user._id && e.courseId === courseId);
      if (!enroll || enroll.progress < 100) {
        return sendError(res, 400, 'You must complete the course at 100% to generate a certificate.');
      }

      const existingCert = db.certificates.find(c => c.userId === user._id && c.courseId === courseId);
      if (existingCert) return sendJSON(res, 200, { success: true, data: existingCert });

      const newCert = {
        _id: 'cert-' + generateId(),
        userId: user._id,
        userName: user.name,
        courseId: courseId,
        courseName: course.name,
        issuedAt: new Date().toISOString()
      };

      db.certificates.push(newCert);
      saveDatabase();
      return sendJSON(res, 201, { success: true, data: newCert });
    }

    // --- 32. GET MY CERTIFICATES ---
    if (req.method === 'GET' && pathname === '/api/v1/certificates/me') {
      const user = authenticate(req);
      if (!user) return sendError(res, 401, 'Unauthorized');

      const list = db.certificates.filter(c => c.userId === user._id);
      return sendJSON(res, 200, { success: true, data: list });
    }

    // --- 33. ADMIN: GET ALL REGISTRATIONS ---
    if (req.method === 'GET' && pathname === '/api/v1/admin/registrations') {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const list = db.registrations.map(r => {
        const student = db.users.find(u => u._id === r.userId) || {};
        const ev = db.events.find(e => e._id === r.eventId) || {};
        return {
          _id: r._id,
          userId: { _id: student._id, email: student.email },
          eventId: { _id: ev._id, title: ev.title },
          createdAt: r.createdAt
        };
      });

      return sendJSON(res, 200, { success: true, data: list });
    }

    // --- 34. ADMIN: CREATE EVENT ---
    if (req.method === 'POST' && pathname === '/api/v1/admin/events') {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const { title, description, date, location } = await parseBody(req);
      const newEvent = { _id: 'event-' + generateId(), title, description, date, location };
      db.events.push(newEvent);
      saveDatabase();
      return sendJSON(res, 201, { success: true, data: newEvent });
    }

    // --- 35. ADMIN: UPDATE EVENT ---
    if (req.method === 'PUT' && pathname.startsWith('/api/v1/admin/events/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const eventId = pathname.split('/').pop();
      const ev = db.events.find(e => e._id === eventId);
      if (!ev) return sendError(res, 404, 'Event not found');

      const { title, description, date, location } = await parseBody(req);
      ev.title = title || ev.title;
      ev.description = description || ev.description;
      ev.date = date || ev.date;
      ev.location = location || ev.location;

      saveDatabase();
      return sendJSON(res, 200, { success: true, data: ev });
    }

    // --- 36. ADMIN: DELETE EVENT ---
    if (req.method === 'DELETE' && pathname.startsWith('/api/v1/admin/events/')) {
      const admin = authenticate(req);
      if (!admin || admin.role !== 'admin') return sendError(res, 403, 'Admin only');

      const eventId = pathname.split('/').pop();
      const idx = db.events.findIndex(e => e._id === eventId);
      if (idx === -1) return sendError(res, 404, 'Event not found');

      db.events.splice(idx, 1);
      
      // Also clean up registrations for this event
      db.registrations = db.registrations.filter(r => r.eventId !== eventId);
      
      saveDatabase();
      return sendJSON(res, 200, { success: true, message: 'Event deleted successfully' });
    }

    // --- 37. GET AVAILABLE EVENTS ---
    if (req.method === 'GET' && pathname === '/api/v1/user/events') {
      const user = authenticate(req);
      if (!user) return sendError(res, 401, 'Unauthorized');
      return sendJSON(res, 200, { success: true, data: db.events });
    }

    // --- 38. REGISTER FOR EVENT ---
    if (req.method === 'POST' && pathname.startsWith('/api/v1/user/events/register/')) {
      const user = authenticate(req);
      if (!user) return sendError(res, 401, 'Unauthorized');

      const eventId = pathname.split('/').pop();
      const ev = db.events.find(e => e._id === eventId);
      if (!ev) return sendError(res, 404, 'Event not found');

      const existing = db.registrations.find(r => r.userId === user._id && r.eventId === eventId);
      if (existing) return sendJSON(res, 200, { success: true, data: existing });

      const newReg = {
        _id: 'reg-' + generateId(),
        userId: user._id,
        eventId: eventId,
        createdAt: new Date().toISOString()
      };

      db.registrations.push(newReg);
      saveDatabase();
      return sendJSON(res, 201, { success: true, data: newReg });
    }

    // --- 39. GET MY REGISTERED EVENTS ---
    if (req.method === 'GET' && pathname === '/api/v1/user/my-events') {
      const user = authenticate(req);
      if (!user) return sendError(res, 401, 'Unauthorized');

      const myRegIds = db.registrations.filter(r => r.userId === user._id).map(r => r.eventId);
      const list = db.events.filter(e => myRegIds.includes(e._id));
      return sendJSON(res, 200, { success: true, data: list });
    }

    // Fallback 404 for unknown endpoints
    return sendError(res, 404, `Route ${req.method} ${pathname} not found`);

  } catch (err) {
    console.error('Server Internal Error:', err);
    return sendError(res, 500, 'Server Internal Error: ' + err.message);
  }
});

server.listen(PORT, () => {
  console.log(`\n==================================================`);
  console.log(`🚀 Vortex LMS Mock Backend running at:`);
  console.log(`   👉 http://localhost:${PORT}`);
  console.log(`==================================================\n`);
});
