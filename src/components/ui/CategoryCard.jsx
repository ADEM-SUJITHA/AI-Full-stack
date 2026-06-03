import { Link } from "react-router-dom";

/**
 * CategoryCard
 *
 * Props:
 *   icon       – React node (SVG icon)
 *   title      – card title string
 *   description – short description string
 *   to         – React Router route to navigate on button click
 *   accent     – hex color for icon background accent (default: #A435F0)
 *   count      – optional course count string
 */
export default function CategoryCard({
  icon,
  title,
  description,
  to,
  accent = "#A435F0",
  count,
}) {
  return (
    <div className="group relative bg-white rounded-2xl p-6 lg:p-8 border border-gray-100 hover:border-[#A435F0]/30 transition-all duration-300 hover:shadow-xl hover:shadow-purple-100/60 hover:-translate-y-1 flex flex-col items-center text-center">
      {/* Gradient top accent bar */}
      <div
        className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `linear-gradient(90deg, ${accent}, #C570F5)` }}
        aria-hidden="true"
      />

      {/* Icon Container */}
      <div
        className="w-16 h-16 lg:w-20 lg:h-20 rounded-2xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110"
        style={{ background: `linear-gradient(135deg, ${accent}1A, ${accent}33)` }}
        aria-hidden="true"
      >
        <div style={{ color: accent }} className="w-8 h-8 lg:w-10 lg:h-10">
          {icon}
        </div>
      </div>

      {/* Count badge */}
      {count && (
        <span
          className="inline-block text-xs font-semibold px-3 py-1 rounded-full mb-3"
          style={{ background: `${accent}1A`, color: accent }}
        >
          {count}
        </span>
      )}

      {/* Title */}
      <h3 className="text-lg lg:text-xl font-bold text-[#1C1D1F] mb-2 leading-tight">
        {title}
      </h3>

      {/* Description */}
      <p className="text-sm text-[#6A6F73] leading-relaxed mb-6 max-w-[220px]">
        {description}
      </p>

      {/* CTA Button */}
      <Link
        to={to}
        id={`category-card-btn-${title.toLowerCase().replace(/\s+/g, "-")}`}
        className="mt-auto w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 text-center focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#A435F0]"
        style={{
          background: `linear-gradient(135deg, ${accent}, #8710D8)`,
          boxShadow: `0 4px 14px ${accent}40`,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = `0 6px 20px ${accent}60`;
          e.currentTarget.style.transform = "scale(1.02)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = `0 4px 14px ${accent}40`;
          e.currentTarget.style.transform = "scale(1)";
        }}
      >
        View Courses
      </Link>
    </div>
  );
}
