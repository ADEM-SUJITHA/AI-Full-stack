import { Routes, Route, Navigate } from "react-router-dom";
import { CoursesProvider } from "./context/CoursesContext";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import CoursesPage from "./pages/CoursesPage";
import TechnicalPage from "./pages/TechnicalPage";
import NonTechnicalPage from "./pages/NonTechnicalPage";
import InternshipsPage from "./pages/InternshipsPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";

// Minimal placeholder for non-course routes
function PlaceholderPage({ title }) {
  return (
    <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-2xl bg-[#F7F1FF] flex items-center justify-center mx-auto mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-[#A435F0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-[#1C1D1F] mb-2">{title}</h1>
        <p className="text-sm text-[#6A6F73] mb-6">This page is under construction. Check back soon!</p>
        <a href="/courses" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#A435F0] hover:bg-[#8710D8] transition-colors">
          Back to Courses
        </a>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <CoursesProvider>
      <div className="flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-1">
          <Routes>
            {/* Redirect root to /courses */}
            <Route path="/" element={<Navigate to="/courses" replace />} />

            {/* Courses Module */}
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/courses/technical" element={<TechnicalPage />} />
            <Route path="/courses/non-technical" element={<NonTechnicalPage />} />
            <Route path="/courses/internships" element={<InternshipsPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />

            {/* Placeholder routes */}
            <Route path="/events" element={<PlaceholderPage title="Events" />} />
            <Route path="/careers" element={<PlaceholderPage title="Careers" />} />
            <Route path="/about" element={<PlaceholderPage title="About Us" />} />

            {/* 404 */}
            <Route
              path="*"
              element={
                <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center px-4">
                  <div className="text-center">
                    <div className="text-8xl font-extrabold gradient-text mb-4">404</div>
                    <h1 className="text-2xl font-bold text-[#1C1D1F] mb-2">Page Not Found</h1>
                    <p className="text-sm text-[#6A6F73] mb-6">The page you're looking for doesn't exist.</p>
                    <a
                      href="/courses"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#A435F0] hover:bg-[#8710D8] transition-colors"
                    >
                      Go to Courses
                    </a>
                  </div>
                </div>
              }
            />
          </Routes>
        </main>

        <Footer />
      </div>
    </CoursesProvider>
  );
}
