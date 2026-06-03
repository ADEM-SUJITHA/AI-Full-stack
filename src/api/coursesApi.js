/**
 * Brillon Courses API Layer
 *
 * Toggle USE_MOCK to switch between mock data and real backend.
 * When USE_MOCK = false, all functions will call the real REST API at API_BASE_URL.
 *
 * REST API Contract:
 *   GET    /courses          – fetch all courses (optionally filtered by ?category=)
 *   GET    /courses/:id      – fetch a single course
 *   POST   /courses          – create a new course
 *   PUT    /courses/:id      – update an existing course
 *   DELETE /courses/:id      – delete a course
 */

import { mockCourses } from "../data/mockCourses";

// ── Config ────────────────────────────────────────────────────────────────────
const USE_MOCK = true; // Set to false to use real API
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// In-memory mock store (simulates server state during a session)
let mockStore = [...mockCourses];

// ── Helpers ───────────────────────────────────────────────────────────────────
const generateId = () => `course-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const delay = (ms = 200) => new Promise((res) => setTimeout(res, ms));

async function apiFetch(endpoint, options = {}) {
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || "API request failed");
  }
  return res.json();
}

// ── API Functions ─────────────────────────────────────────────────────────────

/**
 * GET /courses  (or ?category=technical|non-technical|internship)
 * Returns full list or filtered by category.
 */
export async function getCourses(category = null) {
  if (USE_MOCK) {
    await delay();
    if (category) {
      return mockStore.filter((c) => c.category === category);
    }
    return [...mockStore];
  }
  const query = category ? `?category=${category}` : "";
  return apiFetch(`/courses${query}`);
}

/**
 * GET /courses/:id
 */
export async function getCourseById(id) {
  if (USE_MOCK) {
    await delay();
    const course = mockStore.find((c) => c.id === id);
    if (!course) throw new Error(`Course ${id} not found`);
    return { ...course };
  }
  return apiFetch(`/courses/${id}`);
}

/**
 * POST /courses
 * Returns the newly created course (with server-assigned id).
 */
export async function createCourse(data) {
  if (USE_MOCK) {
    await delay();
    const newCourse = { ...data, id: generateId() };
    mockStore = [newCourse, ...mockStore];
    return { ...newCourse };
  }
  return apiFetch("/courses", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/**
 * PUT /courses/:id
 * Returns the updated course.
 */
export async function updateCourse(id, data) {
  if (USE_MOCK) {
    await delay();
    mockStore = mockStore.map((c) => (c.id === id ? { ...c, ...data, id } : c));
    const updated = mockStore.find((c) => c.id === id);
    if (!updated) throw new Error(`Course ${id} not found`);
    return { ...updated };
  }
  return apiFetch(`/courses/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

/**
 * DELETE /courses/:id
 * Returns { success: true, id }
 */
export async function deleteCourse(id) {
  if (USE_MOCK) {
    await delay();
    const exists = mockStore.some((c) => c.id === id);
    if (!exists) throw new Error(`Course ${id} not found`);
    mockStore = mockStore.filter((c) => c.id !== id);
    return { success: true, id };
  }
  return apiFetch(`/courses/${id}`, { method: "DELETE" });
}
