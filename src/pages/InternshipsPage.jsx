import { useState } from "react";
import { useCourses } from "../context/CoursesContext";
import { useCourseFilters } from "../hooks/useCourseFilters";
import PageHeader from "../components/ui/PageHeader";
import SearchBar from "../components/ui/SearchBar";
import CourseCard from "../components/ui/CourseCard";
import CourseDetailsModal from "../components/ui/CourseDetailsModal";

const breadcrumbs = [
  { label: "Courses", to: "/courses" },
  { label: "Internship Programs", to: "/courses/internships" },
];

export default function InternshipsPage() {
  const { getCoursesByCategory, loading, error } = useCourses();
  const internships = getCoursesByCategory("internship");
  const { search, setSearch, filtered } = useCourseFilters(internships);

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
            "linear-gradient(135deg, #ECFDF5 0%, #A7F3D044 50%, #F0FDF4 100%)",
        }}
      >
        <div
          className="absolute -right-16 -top-16 w-52 h-52 rounded-full opacity-20 pointer-events-none"
          style={{ background: "radial-gradient(circle, #059669, transparent)" }}
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <PageHeader
            title="Internship Programs"
            subtitle="Gain practical industry experience through real-world projects and mentorship."
            breadcrumbs={breadcrumbs}
            backTo="/courses"
          />
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Search Toolbar */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-8">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <SearchBar
                id="internships-search"
                value={search}
                onChange={setSearch}
                placeholder="Search internship programs..."
              />
            </div>
            <div className="flex items-center text-sm text-[#6A6F73] whitespace-nowrap">
              <span className="font-semibold text-[#1C1D1F]">{filtered.length}</span>
              &nbsp;program{filtered.length !== 1 ? "s" : ""} found
            </div>
          </div>
        </div>

        {/* Info Banner */}
        <div
          className="rounded-2xl p-5 mb-8 flex flex-col sm:flex-row items-start sm:items-center gap-4"
          style={{
            background: "linear-gradient(135deg, #ECFDF5, #D1FAE5)",
            border: "1px solid #A7F3D0",
          }}
        >
          <div className="w-10 h-10 rounded-xl bg-[#059669]/10 flex items-center justify-center flex-shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-[#059669]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#059669] mb-0.5">Hands-on Industry Experience</h3>
            <p className="text-xs text-[#6A6F73] leading-relaxed">
              Our internship programs include real project work, expert mentoring, and certification upon completion.
            </p>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-live="polite">
            {[1].map((i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse" aria-hidden="true">
                <div className="h-44 bg-gray-200" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                  <div className="h-3 bg-gray-100 rounded w-full" />
                  <div className="h-10 bg-gray-200 rounded-xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center" role="alert">
            <p className="text-sm font-semibold text-red-600">Failed to load internships</p>
            <p className="text-xs text-red-400 mt-1">{error}</p>
          </div>
        )}

        {/* Internship Cards */}
        {!loading && !error && (
          <>
            {filtered.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-5xl mb-4">🔍</div>
                <h3 className="text-lg font-semibold text-[#1C1D1F] mb-2">No internships found</h3>
                <p className="text-sm text-[#6A6F73]">Try adjusting your search.</p>
              </div>
            ) : (
              <>
                {/* Internship cards in a responsive layout */}
                {/* For a single card: left-aligned on desktop, centered on mobile */}
                <div
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                  aria-label="Internship programs list"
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

                {/* "More coming soon" notice if only 1 internship */}
                {filtered.length < 3 && (
                  <div className="mt-10 text-center py-10 rounded-2xl border border-dashed border-gray-200 bg-white">
                    <div className="text-3xl mb-3">🚀</div>
                    <h3 className="text-sm font-semibold text-[#1C1D1F] mb-1">
                      More Programs Coming Soon
                    </h3>
                    <p className="text-xs text-[#6A6F73]">
                      New internship opportunities are being added regularly.
                    </p>
                  </div>
                )}
              </>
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
