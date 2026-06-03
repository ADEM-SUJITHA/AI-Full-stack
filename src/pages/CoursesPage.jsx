import { Link } from "react-router-dom";
import CategoryCard from "../components/ui/CategoryCard";

// Icons for category cards
const TechnicalIcon = () => (
  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M12 14l-6 6 6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M28 14l6 6-6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M22 10l-4 20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
  </svg>
);

const NonTechnicalIcon = () => (
  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="20" cy="14" r="6" stroke="currentColor" strokeWidth="2.5"/>
    <path d="M8 34c0-6.627 5.373-12 12-12s12 5.373 12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
    <path d="M28 20l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const InternshipIcon = () => (
  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="6" y="16" width="28" height="18" rx="2" stroke="currentColor" strokeWidth="2.5"/>
    <path d="M14 16V12a6 6 0 0112 0v4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
    <path d="M6 24h28" stroke="currentColor" strokeWidth="2" strokeOpacity="0.4"/>
    <path d="M18 24v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    <path d="M22 24v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const categories = [
  {
    id: "technical",
    icon: <TechnicalIcon />,
    title: "Technical Programs",
    description: "Learn industry-ready technical skills and technologies.",
    to: "/courses/technical",
    accent: "#A435F0",
    count: "3 Courses",
  },
  {
    id: "non-technical",
    icon: <NonTechnicalIcon />,
    title: "Non-Technical Programs",
    description: "Develop communication and professional skills.",
    to: "/courses/non-technical",
    accent: "#D97706",
    count: "3 Courses",
  },
  {
    id: "internship",
    icon: <InternshipIcon />,
    title: "Internship Programs",
    description: "Gain practical industry experience.",
    to: "/courses/internships",
    accent: "#059669",
    count: "1 Program",
  },
];

const howItWorksSteps = [
  {
    number: "01",
    title: "Select Category",
    description: "Click on any category card on the Courses page.",
    icon: "🎯",
  },
  {
    number: "02",
    title: "Open Category Page",
    description: "Respective category page opens with related courses.",
    icon: "📚",
  },
  {
    number: "03",
    title: "Enroll & Learn",
    description: "Start learning with expert-guided programs.",
    icon: "🚀",
  },
];

// Animated decoration element
const FloatingOrb = ({ size, color, position, delay }) => (
  <div
    className="absolute rounded-full opacity-30 pointer-events-none"
    style={{
      width: size,
      height: size,
      background: color,
      filter: "blur(40px)",
      ...position,
      animation: `pulseSoft ${3 + delay}s ease-in-out ${delay}s infinite`,
    }}
    aria-hidden="true"
  />
);

export default function CoursesPage() {
  return (
    <div className="min-h-screen">
      {/* ── Hero Section ──────────────────────────────────────────────────────── */}
      <section
        className="relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #F7F1FF 0%, #EDD9FD 35%, #F0E8FF 60%, #FAF5FF 100%)",
        }}
        aria-labelledby="hero-heading"
      >
        {/* Decorative orbs */}
        <FloatingOrb size="400px" color="rgba(164,53,240,0.4)" position={{ top: "-100px", right: "-100px" }} delay={0} />
        <FloatingOrb size="300px" color="rgba(135,16,216,0.3)" position={{ bottom: "-80px", left: "-80px" }} delay={1} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
            {/* Hero Text */}
            <div className="flex-1 text-center lg:text-left max-w-2xl">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#A435F0] uppercase tracking-widest mb-4 animate-fade-in">
                <span className="w-8 h-px bg-[#A435F0]" aria-hidden="true" />
                Explore. Learn. Grow.
                <span className="w-8 h-px bg-[#A435F0]" aria-hidden="true" />
              </span>

              <h1
                id="hero-heading"
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#1C1D1F] leading-tight mb-6 animate-fade-up"
              >
                Learn Skills That{" "}
                <span className="gradient-text">Build Your Career</span>
              </h1>

              <p className="text-base sm:text-lg text-[#6A6F73] leading-relaxed mb-8 animate-fade-up-delay-1">
                Explore Technical, Non-Technical and Internship Programs
                designed for career growth.
              </p>

              <div className="flex flex-wrap gap-3 justify-center lg:justify-start animate-fade-up-delay-2">
                <Link
                  id="hero-explore-btn"
                  to="/courses/technical"
                  className="px-6 py-3 rounded-xl text-sm font-bold text-white transition-all duration-200 hover:scale-105 hover:shadow-xl hover:shadow-purple-300/50 focus:outline-none focus:ring-2 focus:ring-[#A435F0] focus:ring-offset-2"
                  style={{
                    background: "linear-gradient(135deg, #A435F0 0%, #8710D8 100%)",
                    boxShadow: "0 6px 20px rgba(164, 53, 240, 0.4)",
                  }}
                >
                  Explore Courses
                </Link>
                <a
                  id="hero-browse-btn"
                  href="#categories"
                  className="px-6 py-3 rounded-xl text-sm font-bold text-[#A435F0] bg-white border-2 border-[#A435F0] transition-all duration-200 hover:bg-[#A435F0] hover:text-white hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#A435F0] focus:ring-offset-2"
                >
                  Browse Categories
                </a>
              </div>

              {/* Stats Row */}
              <div className="flex flex-wrap gap-6 mt-10 justify-center lg:justify-start animate-fade-up-delay-3">
                {[
                  { label: "Courses", value: "7+" },
                  { label: "Students", value: "10K+" },
                  { label: "Instructors", value: "25+" },
                ].map((stat) => (
                  <div key={stat.label} className="text-center lg:text-left">
                    <div className="text-2xl font-extrabold gradient-text">{stat.value}</div>
                    <div className="text-xs text-[#6A6F73] font-medium">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Illustration */}
            <div className="flex-1 flex justify-center items-center animate-fade-in">
              <div className="relative w-full max-w-md">
                {/* Main illustration card */}
                <div className="glass-card rounded-3xl p-6 shadow-2xl shadow-purple-200/60">
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    {/* Mini course preview cards */}
                    {[
                      { label: "Full Stack Dev", icon: "💻", prog: 78, color: "#A435F0" },
                      { label: "Python", icon: "🐍", prog: 45, color: "#059669" },
                      { label: "Communication", icon: "🎤", prog: 60, color: "#D97706" },
                      { label: "Data Analytics", icon: "📊", prog: 30, color: "#3B82F6" },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="bg-white rounded-xl p-3 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-lg">{item.icon}</span>
                          <span className="text-xs font-semibold text-[#1C1D1F] line-clamp-1">{item.label}</span>
                        </div>
                        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-1000"
                            style={{ width: `${item.prog}%`, background: item.color }}
                          />
                        </div>
                        <span className="text-xs text-[#6A6F73] mt-1 block">{item.prog}% complete</span>
                      </div>
                    ))}
                  </div>

                  {/* CTA inside illustration */}
                  <div
                    className="rounded-xl p-4 flex items-center gap-3"
                    style={{ background: "linear-gradient(135deg, #A435F0, #8710D8)" }}
                  >
                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <span className="text-xl">🎓</span>
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">Start Learning Today</div>
                      <div className="text-xs text-white/70">Join 10,000+ learners</div>
                    </div>
                    <div className="ml-auto">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white/70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Floating badge decorations */}
                <div className="absolute -top-4 -right-4 bg-white rounded-2xl shadow-lg px-3 py-2 flex items-center gap-2 border border-purple-100">
                  <span className="text-lg">⭐</span>
                  <div>
                    <div className="text-xs font-bold text-[#1C1D1F]">4.9/5</div>
                    <div className="text-xs text-[#6A6F73]">Rating</div>
                  </div>
                </div>
                <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl shadow-lg px-3 py-2 flex items-center gap-2 border border-green-100">
                  <span className="text-lg">✅</span>
                  <div>
                    <div className="text-xs font-bold text-[#1C1D1F]">Certified</div>
                    <div className="text-xs text-[#6A6F73]">Programs</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wave separator */}
        <div className="absolute bottom-0 left-0 right-0" aria-hidden="true">
          <svg viewBox="0 0 1440 40" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
            <path d="M0 40L1440 40L1440 10C1200 35 960 0 720 20C480 40 240 5 0 10L0 40Z" fill="white"/>
          </svg>
        </div>
      </section>

      {/* ── Category Cards Section ────────────────────────────────────────────── */}
      <section
        id="categories"
        className="py-16 lg:py-24 bg-white"
        aria-labelledby="categories-heading"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section heading */}
          <div className="text-center mb-12">
            <span className="inline-block text-xs font-semibold text-[#A435F0] uppercase tracking-widest mb-3">
              Our Programs
            </span>
            <h2
              id="categories-heading"
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1C1D1F] mb-4"
            >
              Browse Courses by Category
            </h2>
            <p className="text-sm sm:text-base text-[#6A6F73] max-w-xl mx-auto">
              Choose a category to explore the best courses designed for your
              career goals.
            </p>
          </div>

          {/* 3 Category Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {categories.map((cat) => (
              <CategoryCard key={cat.id} {...cat} />
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works Section ──────────────────────────────────────────────── */}
      <section
        className="py-16 lg:py-24 purple-gradient-bg"
        aria-labelledby="how-it-works-heading"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="inline-block text-xs font-semibold text-[#A435F0] uppercase tracking-widest mb-3">
              How It Works
            </span>
            <h2
              id="how-it-works-heading"
              className="text-2xl sm:text-3xl font-extrabold text-[#1C1D1F] mb-4"
            >
              Your Learning Journey
            </h2>
            <p className="text-sm text-[#6A6F73] max-w-lg mx-auto">
              Three simple steps to start building skills that matter.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-10 relative">
            {/* Connector line (desktop only) */}
            <div
              className="hidden md:block absolute top-10 left-1/6 right-1/6 h-px"
              style={{ background: "linear-gradient(90deg, #A435F0, #8710D8)" }}
              aria-hidden="true"
            />

            {howItWorksSteps.map((step, idx) => (
              <div
                key={step.number}
                className="relative bg-white rounded-2xl p-6 lg:p-8 text-center shadow-md border border-purple-100 hover:shadow-lg hover:border-[#A435F0]/30 transition-all duration-300"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                {/* Step number badge */}
                <div
                  className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{ background: "linear-gradient(135deg, #A435F0, #8710D8)" }}
                  aria-label={`Step ${step.number}`}
                >
                  {idx + 1}
                </div>

                <div className="text-4xl mb-4 mt-2" aria-hidden="true">{step.icon}</div>
                <h3 className="text-base font-bold text-[#1C1D1F] mb-2">{step.title}</h3>
                <p className="text-sm text-[#6A6F73] leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ─────────────────────────────────────────────────────────── */}
      <section
        className="py-16 lg:py-20"
        style={{ background: "linear-gradient(135deg, #A435F0 0%, #8710D8 100%)" }}
        aria-labelledby="cta-heading"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2
            id="cta-heading"
            className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white mb-4"
          >
            Ready to Start Your Journey?
          </h2>
          <p className="text-base text-white/80 mb-8 max-w-xl mx-auto">
            Join thousands of students already learning on Brillon. Your future
            starts here.
          </p>
          <Link
            id="cta-register-btn"
            to="/courses/technical"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-sm font-bold text-[#A435F0] bg-white hover:bg-[#F7F1FF] transition-all duration-200 hover:scale-105 shadow-xl"
          >
            Get Started Free
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </section>
    </div>
  );
}
