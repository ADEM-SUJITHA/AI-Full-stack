import { useRef, useEffect } from "react";

/**
 * SearchBar
 *
 * Props:
 *   value        – controlled input value
 *   onChange     – change handler (receives string value)
 *   placeholder  – input placeholder text
 *   debounceMs   – debounce delay in ms (default: 300)
 *   id           – unique id for the input element
 */
export default function SearchBar({
  value,
  onChange,
  placeholder = "Search courses...",
  id = "course-search",
}) {
  const handleClear = () => onChange("");

  return (
    <div className="relative flex items-center group" role="search">
      {/* Search icon */}
      <span className="absolute left-3.5 text-[#6A6F73] group-focus-within:text-[#A435F0] transition-colors duration-200 pointer-events-none" aria-hidden="true">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
          />
        </svg>
      </span>

      {/* Input */}
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-[#1C1D1F] placeholder:text-[#6A6F73] outline-none transition-all duration-200 focus:border-[#A435F0] focus:ring-2 focus:ring-[#A435F0]/20 hover:border-gray-300"
        aria-label={placeholder}
      />

      {/* Clear button */}
      {value && (
        <button
          onClick={handleClear}
          className="absolute right-3 text-[#6A6F73] hover:text-[#1C1D1F] transition-colors duration-150"
          aria-label="Clear search"
          type="button"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
