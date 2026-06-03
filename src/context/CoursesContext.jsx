/**
 * CoursesContext
 *
 * Global state manager for all courses using React Context + useReducer.
 * Provides instant UI updates after CRUD without page refresh.
 * Fetches data fresh from API on every mount (supports refresh).
 */

import { createContext, useContext, useReducer, useEffect, useCallback } from "react";
import {
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} from "../api/coursesApi";

// ── Action Types ──────────────────────────────────────────────────────────────
const ACTIONS = {
  SET_LOADING: "SET_LOADING",
  SET_ERROR: "SET_ERROR",
  SET_COURSES: "SET_COURSES",
  ADD_COURSE: "ADD_COURSE",
  UPDATE_COURSE: "UPDATE_COURSE",
  DELETE_COURSE: "DELETE_COURSE",
  CLEAR_ERROR: "CLEAR_ERROR",
};

// ── Initial State ─────────────────────────────────────────────────────────────
const initialState = {
  courses: [],
  loading: false,
  error: null,
};

// ── Reducer ───────────────────────────────────────────────────────────────────
function coursesReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload, error: null };

    case ACTIONS.SET_ERROR:
      return { ...state, loading: false, error: action.payload };

    case ACTIONS.SET_COURSES:
      return { ...state, loading: false, error: null, courses: action.payload };

    case ACTIONS.ADD_COURSE:
      return {
        ...state,
        loading: false,
        courses: [action.payload, ...state.courses],
      };

    case ACTIONS.UPDATE_COURSE:
      return {
        ...state,
        loading: false,
        courses: state.courses.map((c) =>
          c.id === action.payload.id ? action.payload : c
        ),
      };

    case ACTIONS.DELETE_COURSE:
      return {
        ...state,
        loading: false,
        courses: state.courses.filter((c) => c.id !== action.payload),
      };

    case ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };

    default:
      return state;
  }
}

// ── Context ───────────────────────────────────────────────────────────────────
const CoursesContext = createContext(null);

// ── Provider ──────────────────────────────────────────────────────────────────
export function CoursesProvider({ children }) {
  const [state, dispatch] = useReducer(coursesReducer, initialState);

  // Fetch all courses on mount (and on browser refresh)
  const fetchCourses = useCallback(async () => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: true });
    try {
      const data = await getCourses();
      dispatch({ type: ACTIONS.SET_COURSES, payload: data });
    } catch (err) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: err.message });
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  // ── CRUD Handlers ─────────────────────────────────────────────────────────
  const addCourse = useCallback(async (courseData) => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: true });
    try {
      const newCourse = await createCourse(courseData);
      dispatch({ type: ACTIONS.ADD_COURSE, payload: newCourse });
      return { success: true, course: newCourse };
    } catch (err) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: err.message });
      return { success: false, error: err.message };
    }
  }, []);

  const editCourse = useCallback(async (id, courseData) => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: true });
    try {
      const updated = await updateCourse(id, courseData);
      dispatch({ type: ACTIONS.UPDATE_COURSE, payload: updated });
      return { success: true, course: updated };
    } catch (err) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: err.message });
      return { success: false, error: err.message };
    }
  }, []);

  const removeCourse = useCallback(async (id) => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: true });
    try {
      await deleteCourse(id);
      dispatch({ type: ACTIONS.DELETE_COURSE, payload: id });
      return { success: true };
    } catch (err) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: err.message });
      return { success: false, error: err.message };
    }
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: ACTIONS.CLEAR_ERROR });
  }, []);

  // Selector: filter courses by category
  const getCoursesByCategory = useCallback(
    (category) => state.courses.filter((c) => c.category === category),
    [state.courses]
  );

  const value = {
    courses: state.courses,
    loading: state.loading,
    error: state.error,
    fetchCourses,
    addCourse,
    editCourse,
    removeCourse,
    clearError,
    getCoursesByCategory,
  };

  return (
    <CoursesContext.Provider value={value}>
      {children}
    </CoursesContext.Provider>
  );
}

// ── Hook ──────────────────────────────────────────────────────────────────────
export function useCourses() {
  const ctx = useContext(CoursesContext);
  if (!ctx) {
    throw new Error("useCourses must be used inside <CoursesProvider>");
  }
  return ctx;
}

export default CoursesContext;
