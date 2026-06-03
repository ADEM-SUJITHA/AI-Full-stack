import { useState, useMemo, useCallback } from "react";

/**
 * useCourseFilters
 *
 * Returns filtered + sorted courses based on search and filter state.
 *
 * @param {Array}  courses   – array of course objects
 * @returns { search, setSearch, filters, handleFilterChange, filtered }
 */
export function useCourseFilters(courses = []) {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ level: "All", sort: "latest" });

  const handleFilterChange = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const filtered = useMemo(() => {
    let result = [...courses];

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.categoryLabel?.toLowerCase().includes(q)
      );
    }

    // Level filter
    if (filters.level && filters.level !== "All") {
      result = result.filter((c) => c.level === filters.level);
    }

    // Sort
    switch (filters.sort) {
      case "duration-asc":
        result = result.sort(
          (a, b) => parseInt(a.duration) - parseInt(b.duration)
        );
        break;
      case "duration-desc":
        result = result.sort(
          (a, b) => parseInt(b.duration) - parseInt(a.duration)
        );
        break;
      case "rating":
        result = result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case "latest":
      default:
        // Keep original order (or sort by id insertion order)
        break;
    }

    return result;
  }, [courses, search, filters]);

  return { search, setSearch, filters, handleFilterChange, filtered };
}
