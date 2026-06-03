/**
 * FilterBar
 *
 * Props:
 *   filters       – { level: string, sort: string }
 *   onFilterChange – callback (filterKey, value)
 *   showLevel     – whether to show level filter (default true)
 *   showSort      – whether to show sort select (default true)
 */

const LEVELS = ["All", "Beginner", "Intermediate", "Advanced"];
const SORTS = [
  { value: "latest", label: "Latest" },
  { value: "duration-asc", label: "Duration ↑" },
  { value: "duration-desc", label: "Duration ↓" },
  { value: "rating", label: "Top Rated" },
];

export default function FilterBar({
  filters = { level: "All", sort: "latest" },
  onFilterChange,
  showLevel = true,
  showSort = true,
}) {
  return (
    <div
      className="flex flex-wrap items-center gap-3"
      role="group"
      aria-label="Filter and sort options"
    >
      {/* Level Filter Pills */}
      {showLevel && (
        <div className="flex items-center gap-1.5 flex-wrap" role="radiogroup" aria-label="Filter by level">
          {LEVELS.map((level) => {
            const isActive = filters.level === level;
            return (
              <button
                key={level}
                id={`filter-level-${level.toLowerCase()}`}
                role="radio"
                aria-checked={isActive}
                onClick={() => onFilterChange("level", level)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 border focus:outline-none focus:ring-2 focus:ring-[#A435F0]/30 ${
                  isActive
                    ? "bg-[#A435F0] text-white border-[#A435F0] shadow-md shadow-purple-200"
                    : "bg-white text-[#6A6F73] border-gray-200 hover:border-[#A435F0] hover:text-[#A435F0]"
                }`}
              >
                {level}
              </button>
            );
          })}
        </div>
      )}

      {/* Spacer */}
      {showLevel && showSort && <div className="flex-1" aria-hidden="true" />}

      {/* Sort Dropdown */}
      {showSort && (
        <div className="flex items-center gap-2">
          <label
            htmlFor="filter-sort-select"
            className="text-xs font-medium text-[#6A6F73] whitespace-nowrap"
          >
            Sort by:
          </label>
          <select
            id="filter-sort-select"
            value={filters.sort}
            onChange={(e) => onFilterChange("sort", e.target.value)}
            className="text-xs font-medium text-[#1C1D1F] border border-gray-200 rounded-lg px-3 py-1.5 bg-white outline-none focus:border-[#A435F0] focus:ring-2 focus:ring-[#A435F0]/20 cursor-pointer hover:border-gray-300 transition-all duration-150"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
