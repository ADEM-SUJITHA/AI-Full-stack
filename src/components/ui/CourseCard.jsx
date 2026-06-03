import { useState } from "react";

// Category-specific color maps
const CATEGORY_COLORS = {
  technical: {
    badge: "#A435F0",
    badgeBg: "#F7F1FF",
    label: "Technical",
    imageBg: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  },
  "non-technical": {
    badge: "#D97706",
    badgeBg: "#FFFBEB",
    label: "Non-Technical",
    imageBg: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
  },
  internship: {
    badge: "#059669",
    badgeBg: "#ECFDF5",
    label: "Internship",
    imageBg: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
  },
};

// SVG illustrations for courses (inline, no external dependency)
const CourseIllustration = ({ category, name }) => {
  const color = CATEGORY_COLORS[category] || CATEGORY_COLORS.technical;

  const icons = {
    technical: (
      <svg viewBox="0 0 80 56" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        <rect width="80" height="56" rx="4" fill="url(#techGrad)" />
        <defs>
          <linearGradient id="techGrad" x1="0" y1="0" x2="80" y2="56" gradientUnits="userSpaceOnUse">
            <stop stopColor="#667eea" />
            <stop offset="1" stopColor="#764ba2" />
          </linearGradient>
        </defs>
        <rect x="10" y="10" width="60" height="36" rx="3" fill="rgba(255,255,255,0.1)" />
        <text x="15" y="26" fill="#A5F3FC" fontSize="8" fontFamily="monospace">&lt;/&gt;</text>
        <text x="15" y="36" fill="rgba(255,255,255,0.6)" fontSize="6" fontFamily="monospace">const dev = () ={'>'}</text>
        <text x="15" y="44" fill="rgba(255,255,255,0.4)" fontSize="6" fontFamily="monospace">  return skills;</text>
        <circle cx="62" cy="14" r="4" fill="#A435F0" fillOpacity="0.6" />
        <circle cx="54" cy="14" r="4" fill="#F59E0B" fillOpacity="0.6" />
        <circle cx="46" cy="14" r="4" fill="#10B981" fillOpacity="0.6" />
      </svg>
    ),
    "non-technical": (
      <svg viewBox="0 0 80 56" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        <rect width="80" height="56" rx="4" fill="url(#nonTechGrad)" />
        <defs>
          <linearGradient id="nonTechGrad" x1="0" y1="0" x2="80" y2="56" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f093fb" />
            <stop offset="1" stopColor="#f5576c" />
          </linearGradient>
        </defs>
        <circle cx="30" cy="24" r="10" fill="rgba(255,255,255,0.2)" />
        <path d="M26 24l3 3 6-6" stroke="white" strokeWidth="2" strokeLinecap="round" />
        <rect x="46" y="16" width="24" height="4" rx="2" fill="rgba(255,255,255,0.3)" />
        <rect x="46" y="23" width="18" height="3" rx="1.5" fill="rgba(255,255,255,0.2)" />
        <rect x="46" y="29" width="20" height="3" rx="1.5" fill="rgba(255,255,255,0.2)" />
        <path d="M10 42 Q40 36 70 42" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" fill="none" />
      </svg>
    ),
    internship: (
      <svg viewBox="0 0 80 56" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        <rect width="80" height="56" rx="4" fill="url(#internGrad)" />
        <defs>
          <linearGradient id="internGrad" x1="0" y1="0" x2="80" y2="56" gradientUnits="userSpaceOnUse">
            <stop stopColor="#4facfe" />
            <stop offset="1" stopColor="#00f2fe" />
          </linearGradient>
        </defs>
        <rect x="12" y="14" width="56" height="32" rx="3" fill="rgba(255,255,255,0.15)" />
        <path d="M20 38 L30 28 L38 33 L50 22 L60 28" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="50" cy="22" r="2.5" fill="#FCD34D" />
        <rect x="20" y="18" width="12" height="2" rx="1" fill="rgba(255,255,255,0.4)" />
        <rect x="20" y="22" width="8" height="2" rx="1" fill="rgba(255,255,255,0.3)" />
      </svg>
    ),
  };

  return icons[category] || icons.technical;
};

// Star rating display
const StarRating = ({ rating }) => (
  <div className="flex items-center gap-1" aria-label={`Rating: ${rating} out of 5`}>
    {[1, 2, 3, 4, 5].map((star) => (
      <svg
        key={star}
        xmlns="http://www.w3.org/2000/svg"
        className={`w-3 h-3 ${star <= Math.round(rating) ? "text-yellow-400" : "text-gray-200"}`}
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ))}
    <span className="text-xs font-semibold text-[#6A6F73] ml-0.5">{rating}</span>
  </div>
);

/**
 * CourseCard
 *
 * Props:
 *   course – course object from context/API
 *   onViewDetails – optional callback (defaults to navigating)
 */
export default function CourseCard({ course, onViewDetails }) {
  const [imgError, setImgError] = useState(false);
  const colors = CATEGORY_COLORS[course.category] || CATEGORY_COLORS.technical;

  const handleViewDetails = () => {
    if (onViewDetails) {
      onViewDetails(course);
    }
  };

  const levelColors = {
    Beginner: { text: "#059669", bg: "#ECFDF5" },
    Intermediate: { text: "#D97706", bg: "#FFFBEB" },
    Advanced: { text: "#DC2626", bg: "#FEF2F2" },
  };
  const lvlColor = levelColors[course.level] || levelColors.Beginner;

  return (
    <article
      className="course-card bg-white rounded-2xl overflow-hidden border border-gray-100 flex flex-col h-full"
      aria-labelledby={`course-title-${course.id}`}
    >
      {/* Course Image / Illustration */}
      <div className="relative overflow-hidden h-44 flex-shrink-0">
        {course.image && !imgError ? (
          <img
            src={course.image}
            alt={course.imageAlt || course.name}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center p-4"
            aria-hidden="true"
          >
            <CourseIllustration category={course.category} name={course.name} />
          </div>
        )}

        {/* Category Badge overlaid on image */}
        <span
          className="absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm"
          style={{
            background: `${colors.badge}E6`,
            color: "white",
          }}
        >
          {colors.label}
        </span>
      </div>

      {/* Card Body */}
      <div className="p-5 flex flex-col flex-1 gap-3">
        {/* Course Name */}
        <h3
          id={`course-title-${course.id}`}
          className="text-base font-bold text-[#1C1D1F] leading-snug line-clamp-2"
        >
          {course.name}
        </h3>

        {/* Meta Info Row */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Duration */}
          <span className="flex items-center gap-1 text-xs text-[#6A6F73]">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {course.duration}
          </span>

          {/* Divider dot */}
          {course.level && <span className="w-1 h-1 rounded-full bg-gray-300" aria-hidden="true" />}

          {/* Level Badge */}
          {course.level && (
            <span
              className="text-xs font-medium px-2 py-0.5 rounded-full"
              style={{ color: lvlColor.text, background: lvlColor.bg }}
            >
              {course.level}
            </span>
          )}
        </div>

        {/* Star Rating + Students */}
        {course.rating && (
          <div className="flex items-center gap-2">
            <StarRating rating={course.rating} />
            {course.students && (
              <span className="text-xs text-[#6A6F73]">
                ({course.students.toLocaleString()} students)
              </span>
            )}
          </div>
        )}

        {/* Description */}
        <p className="text-sm text-[#6A6F73] leading-relaxed line-clamp-3 flex-1">
          {course.description}
        </p>

        {/* CTA Button */}
        <button
          id={`view-details-btn-${course.id}`}
          onClick={handleViewDetails}
          className="mt-2 w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#A435F0] hover:scale-[1.02] active:scale-[0.98]"
          style={{
            background: "linear-gradient(135deg, #A435F0 0%, #8710D8 100%)",
            boxShadow: "0 4px 14px rgba(164, 53, 240, 0.35)",
          }}
        >
          View Details
        </button>
      </div>
    </article>
  );
}
