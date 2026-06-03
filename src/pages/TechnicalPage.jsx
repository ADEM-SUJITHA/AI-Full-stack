import { useState } from "react";
import { useCourses } from "../context/CoursesContext";
import { useCourseFilters } from "../hooks/useCourseFilters";
import PageHeader from "../components/ui/PageHeader";
import SearchBar from "../components/ui/SearchBar";
import FilterBar from "../components/ui/FilterBar";
import CourseCard from "../components/ui/CourseCard";
import CourseDetailsModal from "../components/ui/CourseDetailsModal";

const breadcrumbs = [
  { label: "Courses", to: "/courses" },
  { label: "Technical Programs", to: "/courses/technical" },
];

export default function TechnicalPage() {
  const { getCoursesByCategory, loading, error } = useCourses();
  const technicalCourses = getCoursesByCategory("technical");
  const { search, setSearch, filters, handleFilterChange, filtered } =
    useCourseFilters(technicalCourses);
  const [viewedCourse, setViewedCourse] = useState(null);

  const handleViewDetails = (course) => {
    setViewedCourse(course);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      {/* Page Banner */}
      <div
        className="relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, #F7F1FF 0%, #EDD9FD 60%, #F0E8FF 100%)",
        }}
        aria-hidden="false"
      >
        {/* Decorative background circle */}
        <div
          className="absolute -right-20 -top-20 w-64 h-64 rounded-full opacity-20 pointer-events-none"
          style={{ background: "radial-gradient(circle, #A435F0, transparent)" }}
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <PageHeader
            title="Technical Programs"
            subtitle="Learn industry-ready technical skills and modern technologies."
            breadcrumbs={breadcrumbs}
            backTo="/courses"
          />
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Search + Filter Toolbar */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="flex-1">
              <SearchBar
                id="technical-search"
                value={search}
                onChange={setSearch}
                placeholder="Search technical courses..."
              />
            </div>

            {/* Result count */}
            <div className="flex items-center text-sm text-[#6A6F73] whitespace-nowrap">
              <span className="font-semibold text-[#1C1D1F]">{filtered.length}</span>
              &nbsp;course{filtered.length !== 1 ? "s" : ""} found
            </div>
          </div>

          {/* Filters */}
          <FilterBar
            filters={filters}
            onFilterChange={handleFilterChange}
          />
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-live="polite" aria-label="Loading courses">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse"
                aria-hidden="true"
              >
                <div className="h-44 bg-gray-200" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                  <div className="h-3 bg-gray-100 rounded w-full" />
                  <div className="h-3 bg-gray-100 rounded w-5/6" />
                  <div className="h-10 bg-gray-200 rounded-xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div
            className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center"
            role="alert"
          >
            <p className="text-sm font-semibold text-red-600">Failed to load courses</p>
            <p className="text-xs text-red-400 mt-1">{error}</p>
          </div>
        )}

        {/* Course Grid */}
        {!loading && !error && (
          <>
            {filtered.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-5xl mb-4">🔍</div>
                <h3 className="text-lg font-semibold text-[#1C1D1F] mb-2">
                  No courses found
                </h3>
                <p className="text-sm text-[#6A6F73]">
                  Try adjusting your search or filters.
                </p>
              </div>
            ) : (
              <div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                aria-label="Technical courses list"
              >
                {filtered.map((course, idx) => (
                  <div
                    key={course.id}
                    className="animate-fade-up"
                    style={{ animationDelay: `${idx * 0.08}s` }}
                  >
                    <CourseCard course={course} onViewDetails={handleViewDetails} />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {viewedCourse && (
        <CourseDetailsModal
          course={viewedCourse}
          onClose={() => setViewedCourse(null)}
        />
      )}
    </div>
  );
}
