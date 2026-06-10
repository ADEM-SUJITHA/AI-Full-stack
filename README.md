# Vortex LMS - Premium Frontend Portal

A premium, interactive, and responsive web interface designed for the Vortex Learning Management System. Built using Vanilla HTML5, modern CSS3 (Glassmorphic dark design), and pure vanilla JavaScript.

## Tech Stack
- **Structure**: Semantic HTML5 with custom Layout elements (`<aside>`, `<main>`, `<header>`).
- **Styling**: Vanilla CSS3 featuring custom gradients, layout grids, keyframe animations, glassmorphic styles, and responsive screen-size support.
- **Logic**: Pure Vanilla JavaScript with modular script bindings (`api.js`, `state.js`, `app.js`).
- **Dev Server**: Pure Node.js server (`server.js`) requiring zero npm dependencies.

## Key Features
- **Admin Portal**: Manage users, build course curriculum hierarchy (departments, categories, domains, tracks, courses, modules, sub-modules), edit/schedule corporate events, and review student course enrollments.
- **Student Dashboard**: Browse available tracks, enroll in courses, play learning videos, complete assignments, register for events, track learning progress, and claim/print achievement certificates.
- **First Login flow**: Automatic prompt to set a new password upon first login.
- **Url Auto-Verification**: Email links that pass `?token=...` automatically launch the account verification interface.
- **Zero Configuration**: Simply double-click `index.html` or launch the built-in server.

## File Map
- [index.html](index.html): Primary single-page interface layout and dialog templates.
- [style.css](style.css): Custom Glassmorphic Slate & Nebula styles.
- [api.js](api.js): Full API wrapper mapping all REST backend requests.
- [state.jsx](state.jsx): Lightweight, reactive state manager.
- [app.jsx](app.jsx): App controller coordinating page routing and interactions.
- [server.js](server.js): Simple zero-dependency HTTP file server.

## How to Run
1. Ensure Node.js is installed.
2. In your terminal, navigate to this directory:
   ```bash
   cd "C:\Users\K Vijay  Swatha\.gemini\antigravity\scratch\lms-frontend"
   ```
3. Run the development server:
   ```bash
   node server.js
   ```
4. Open your web browser and go to:
   [http://localhost:3005](http://localhost:3005)

---

*Note: To change workspaces, configure this folder as your active workspace in Gemini.*
