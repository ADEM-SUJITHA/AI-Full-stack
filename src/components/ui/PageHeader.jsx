import { Link } from "react-router-dom";

/**
 * PageHeader
 *
 * Props:
 *   title        – main page heading
 *   subtitle     – subheading
 *   breadcrumbs  – array of { label, to } (last item = current page, no link)
 *   backTo       – optional "back" route string
 *   backLabel    – label for back button (default: "Back to Categories")
 */
export default function PageHeader({
  title,
  subtitle,
  breadcrumbs = [],
  backTo,
  backLabel = "Back to Categories",
}) {
  return (
    <div className="mb-8">
      {/* Breadcrumbs */}
      {breadcrumbs.length > 0 && (
        <nav
          className="flex items-center gap-1.5 text-xs text-[#6A6F73] mb-3 flex-wrap"
          aria-label="Breadcrumb"
        >
          {breadcrumbs.map((crumb, idx) => (
            <span key={crumb.label} className="flex items-center gap-1.5">
              {idx < breadcrumbs.length - 1 ? (
                <>
                  <Link
                    to={crumb.to}
                    className="hover:text-[#A435F0] transition-colors duration-150"
                  >
                    {crumb.label}
                  </Link>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-3 h-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </>
              ) : (
                <span className="text-[#1C1D1F] font-medium">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
      )}

      {/* Back link */}
      {backTo && (
        <Link
          to={backTo}
          id="page-header-back-btn"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A435F0] hover:text-[#8710D8] transition-colors duration-150 mb-4 group"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          {backLabel}
        </Link>
      )}

      {/* Title + Subtitle */}
      <div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1C1D1F] leading-tight mb-2">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm sm:text-base text-[#6A6F73] max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
