import { useState, useEffect } from "react";

export default function CourseFormModal({ course, onClose, onSubmit }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("technical");
  const [level, setLevel] = useState("Beginner");
  const [duration, setDuration] = useState("4 Months");
  const [description, setDescription] = useState("");
  const [rating, setRating] = useState(4.8);
  const [students, setStudents] = useState(120);
  const [error, setError] = useState("");

  const isEditMode = !!course;

  // Initialize form fields when in edit mode
  useEffect(() => {
    if (course) {
      setName(course.name || "");
      setCategory(course.category || "technical");
      setLevel(course.level || "Beginner");
      setDuration(course.duration || "");
      setDescription(course.description || "");
      setRating(course.rating || 4.8);
      setStudents(course.students || 100);
    }
  }, [course]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    // Simple validation
    if (!name.trim()) return setError("Course Name is required");
    if (!duration.trim()) return setError("Duration is required (e.g. '4 Months')");
    if (!description.trim()) return setError("Description is required");
    if (rating < 0 || rating > 5) return setError("Rating must be between 0.0 and 5.0");
    if (students < 0) return setError("Students count cannot be negative");

    // Construct course data payload
    const courseData = {
      name: name.trim(),
      category,
      categoryLabel: category === "technical"
        ? "Technical"
        : category === "non-technical"
        ? "Non-Technical"
        : "Internship",
      level,
      duration: duration.trim(),
      description: description.trim(),
      rating: parseFloat(rating),
      students: parseInt(students, 10),
      badge: category === "technical"
        ? "#A435F0"
        : category === "non-technical"
        ? "#F59E0B"
        : "#10B981",
    };

    onSubmit(courseData);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="form-modal-title"
    >
      <div
        className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100 p-6 sm:p-8 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 id="form-modal-title" className="text-xl font-extrabold text-[#1C1D1F]">
            {isEditMode ? "Edit Program Details" : "Add New Learning Program"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
            aria-label="Close form modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-[#6A6F73]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Validation Error Alert */}
        {error && (
          <div className="mb-4 p-3.5 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fade-in" role="alert">
            <span>⚠</span>
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Course Name */}
          <div>
            <label htmlFor="course-name-field" className="block text-xs font-bold text-[#1C1D1F] uppercase tracking-wider mb-1.5">
              Course / Program Name *
            </label>
            <input
              id="course-name-field"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Advanced Machine Learning"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-[#A435F0] focus:ring-2 focus:ring-[#A435F0]/20 transition-all"
            />
          </div>

          {/* Grid Category + Level */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="course-category-field" className="block text-xs font-bold text-[#1C1D1F] uppercase tracking-wider mb-1.5">
                Category *
              </label>
              <select
                id="course-category-field"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none bg-white focus:border-[#A435F0] focus:ring-2 focus:ring-[#A435F0]/20 transition-all cursor-pointer"
              >
                <option value="technical">Technical</option>
                <option value="non-technical">Non-Technical</option>
                <option value="internship">Internship</option>
              </select>
            </div>

            <div>
              <label htmlFor="course-level-field" className="block text-xs font-bold text-[#1C1D1F] uppercase tracking-wider mb-1.5">
                Difficulty Level *
              </label>
              <select
                id="course-level-field"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none bg-white focus:border-[#A435F0] focus:ring-2 focus:ring-[#A435F0]/20 transition-all cursor-pointer"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          {/* Grid Duration + Rating + Students */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="course-duration-field" className="block text-xs font-bold text-[#1C1D1F] uppercase tracking-wider mb-1.5">
                Duration *
              </label>
              <input
                id="course-duration-field"
                type="text"
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g. 4 Months"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-[#A435F0] focus:ring-2 focus:ring-[#A435F0]/20 transition-all"
              />
            </div>

            <div>
              <label htmlFor="course-rating-field" className="block text-xs font-bold text-[#1C1D1F] uppercase tracking-wider mb-1.5">
                Rating (0.0 - 5.0)
              </label>
              <input
                id="course-rating-field"
                type="number"
                step="0.1"
                min="0"
                max="5"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-[#A435F0] focus:ring-2 focus:ring-[#A435F0]/20 transition-all"
              />
            </div>

            <div>
              <label htmlFor="course-students-field" className="block text-xs font-bold text-[#1C1D1F] uppercase tracking-wider mb-1.5">
                Enrolled Count
              </label>
              <input
                id="course-students-field"
                type="number"
                min="0"
                value={students}
                onChange={(e) => setStudents(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-[#A435F0] focus:ring-2 focus:ring-[#A435F0]/20 transition-all"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="course-description-field" className="block text-xs font-bold text-[#1C1D1F] uppercase tracking-wider mb-1.5">
              Program Description *
            </label>
            <textarea
              id="course-description-field"
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a detailed outline of what the course covers, outcomes, and prerequisite skills..."
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none resize-none focus:border-[#A435F0] focus:ring-2 focus:ring-[#A435F0]/20 transition-all"
            />
          </div>

          {/* Footer Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-[#1C1D1F] bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:scale-[1.02] active:scale-[0.98] shadow-md shadow-purple-200"
              style={{ background: "linear-gradient(135deg, #A435F0 0%, #8710D8 100%)" }}
            >
              {isEditMode ? "Save Changes" : "Create Course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
