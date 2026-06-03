import { useState } from "react";
import { useCourses } from "../context/CoursesContext";
import PageHeader from "../components/ui/PageHeader";
import SearchBar from "../components/ui/SearchBar";
import CourseFormModal from "../components/ui/CourseFormModal";

const breadcrumbs = [
  { label: "Courses", to: "/courses" },
  { label: "Admin Portal", to: "/admin" },
];

export default function AdminDashboardPage() {
  const { courses, loading, error, addCourse, editCourse, removeCourse } = useCourses();
  const [search, setSearch] = useState("");
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [deleteConfirmCourse, setDeleteConfirmCourse] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null); // { type: 'success'|'error', text: '' }

  // Filter courses by search string
  const filteredCourses = courses.filter((course) =>
    course.name.toLowerCase().includes(search.toLowerCase()) ||
    course.category.toLowerCase().includes(search.toLowerCase()) ||
    course.level.toLowerCase().includes(search.toLowerCase())
  );

  // Compute metrics
  const totalCourses = courses.length;
  const totalStudents = courses.reduce((acc, c) => acc + (c.students || 0), 0);
  const avgRating = totalCourses > 0
    ? (courses.reduce((acc, c) => acc + (c.rating || 0), 0) / totalCourses).toFixed(1)
    : "0.0";

  const handleOpenAddModal = () => {
    setEditingCourse(null);
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (course) => {
    setEditingCourse(course);
    setFormModalOpen(true);
  };

  const handleFormSubmit = async (courseData) => {
    setFormModalOpen(false);
    let result;

    if (editingCourse) {
      // Edit mode
      result = await editCourse(editingCourse.id, courseData);
      if (result.success) {
        showStatus("success", `Successfully updated "${courseData.name}"`);
      } else {
        showStatus("error", `Failed to update course: ${result.error}`);
      }
    } else {
      // Create mode
      result = await addCourse(courseData);
      if (result.success) {
        showStatus("success", `Successfully added new course "${courseData.name}"`);
      } else {
        showStatus("error", `Failed to add course: ${result.error}`);
      }
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirmCourse) return;
    const { id, name } = deleteConfirmCourse;
    setDeleteConfirmCourse(null);

    const result = await removeCourse(id);
    if (result.success) {
      showStatus("success", `Successfully deleted course "${name}"`);
    } else {
      showStatus("error", `Failed to delete course: ${result.error}`);
    }
  };

  const showStatus = (type, text) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      {/* Banner */}
      <div
        className="relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #F7F1FF 0%, #EDD9FD 60%, #F0E8FF 100%)",
        }}
      >
        <div
          className="absolute -right-20 -top-20 w-64 h-64 rounded-full opacity-20 pointer-events-none"
          style={{ background: "radial-gradient(circle, #A435F0, transparent)" }}
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <PageHeader
            title="Admin Management Portal"
            subtitle="Manage course offerings, details, levels, and view enrollment stats."
            breadcrumbs={breadcrumbs}
            backTo="/courses"
          />
        </div>
      </div>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Status Message toast */}
        {statusMessage && (
          <div
            className={`mb-6 p-4 rounded-xl text-sm font-semibold border shadow-md flex items-center justify-between animate-slide-in ${
              statusMessage.type === "success"
                ? "bg-green-50 text-green-700 border-green-200"
                : "bg-red-50 text-red-700 border-red-200"
            }`}
            role="alert"
          >
            <div className="flex items-center gap-2">
              <span>{statusMessage.type === "success" ? "✓" : "⚠"}</span>
              <span>{statusMessage.text}</span>
            </div>
            <button
              onClick={() => setStatusMessage(null)}
              className="text-xs hover:opacity-75 font-normal underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Stats Row */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10" aria-label="Course Metrics">
          {[
            { label: "Total Courses Available", value: totalCourses, icon: "📚", color: "#A435F0" },
            { label: "Total Enrolled Students", value: totalStudents.toLocaleString(), icon: "👥", color: "#059669" },
            { label: "Average Rating Score", value: avgRating, icon: "⭐", color: "#D97706" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex items-center justify-between"
            >
              <div>
                <span className="text-xs text-[#6A6F73] font-medium block mb-1">
                  {stat.label}
                </span>
                <span className="text-2xl font-extrabold text-[#1C1D1F]">
                  {stat.value}
                </span>
              </div>
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-xl shadow-sm border"
                style={{
                  background: `${stat.color}0D`,
                  borderColor: `${stat.color}20`,
                }}
              >
                {stat.icon}
              </div>
            </div>
          ))}
        </section>

        {/* Toolbar */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="w-full md:w-96">
            <SearchBar
              id="admin-search"
              value={search}
              onChange={setSearch}
              placeholder="Search by name, category, difficulty..."
            />
          </div>

          <button
            onClick={handleOpenAddModal}
            className="w-full md:w-auto px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all duration-200 hover:scale-105 shadow-md shadow-purple-200 flex items-center justify-center gap-2"
            style={{ background: "linear-gradient(135deg, #A435F0 0%, #8710D8 100%)" }}
          >
            <span>+</span> Add New Course
          </button>
        </div>

        {/* Loading / Error States */}
        {loading && courses.length === 0 && (
          <div className="py-20 text-center text-[#6A6F73] animate-pulse">
            Loading course listings...
          </div>
        )}

        {error && (
          <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-center text-red-600 mb-8">
            <p className="font-semibold">Error Loading Courses</p>
            <p className="text-xs text-red-400 mt-1">{error}</p>
          </div>
        )}

        {/* Data Table */}
        {!loading && !error && (
          <div className="bg-white rounded-2xl border border-gray-150 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-150 text-xs font-bold text-[#6A6F73] uppercase tracking-wider">
                    <th className="px-6 py-4">Course Name</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Difficulty</th>
                    <th className="px-6 py-4">Duration</th>
                    <th className="px-6 py-4">Rating</th>
                    <th className="px-6 py-4">Enrolled Students</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm text-[#1C1D1F]">
                  {filteredCourses.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-10 text-center text-[#6A6F73]">
                        No courses found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredCourses.map((course) => {
                      const catConfig = {
                        technical: { label: "Technical", bg: "bg-[#F7F1FF] text-[#A435F0]" },
                        "non-technical": { label: "Non-Technical", bg: "bg-amber-50 text-amber-700" },
                        internship: { label: "Internship", bg: "bg-green-50 text-green-700" },
                      }[course.category] || { label: course.category, bg: "bg-gray-100 text-gray-700" };

                      return (
                        <tr key={course.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4 font-bold text-[#1C1D1F]">
                            {course.name}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${catConfig.bg}`}>
                              {catConfig.label}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-xs font-semibold text-[#6A6F73]">
                            {course.level}
                          </td>
                          <td className="px-6 py-4 text-xs font-medium text-[#6A6F73]">
                            {course.duration}
                          </td>
                          <td className="px-6 py-4 text-xs font-bold text-[#D97706]">
                            ⭐ {course.rating?.toFixed(1) || "N/A"}
                          </td>
                          <td className="px-6 py-4 text-xs font-semibold text-[#6A6F73]">
                            {course.students?.toLocaleString() || "0"}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => handleOpenEditModal(course)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#A435F0] bg-[#F7F1FF] hover:bg-[#A435F0] hover:text-white transition-all"
                                aria-label={`Edit ${course.name}`}
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => setDeleteConfirmCourse(course)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-600 hover:text-white transition-all"
                                aria-label={`Delete ${course.name}`}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Course Form Modal */}
      {formModalOpen && (
        <CourseFormModal
          course={editingCourse}
          onClose={() => setFormModalOpen(false)}
          onSubmit={handleFormSubmit}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setDeleteConfirmCourse(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-sm shadow-2xl border border-gray-100 text-center animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 bg-red-50 text-red-600 rounded-full flex items-center justify-center text-2xl mx-auto mb-4 border border-red-200">
              🗑
            </div>
            <h3 className="text-lg font-extrabold text-[#1C1D1F] mb-2">Delete Program?</h3>
            <p className="text-sm text-[#6A6F73] mb-6">
              Are you sure you want to permanently remove <span className="font-semibold text-[#1C1D1F]">"{deleteConfirmCourse.name}"</span>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirmCourse(null)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-[#1C1D1F] bg-gray-100 hover:bg-gray-250 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 transition-colors shadow-md shadow-red-100 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
