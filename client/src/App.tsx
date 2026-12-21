import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SectionPage } from './pages/SectionPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/services"
              element={
                <SectionPage
                  title="Services"
                  description="Residential & commercial construction, renovation, and architectural design workflows."
                />
              }
            />
            <Route
              path="/projects"
              element={
                <SectionPage
                  title="Projects"
                  description="Dynamic portfolio showcase powered by optimized WebP galleries from the Spring Boot backend."
                />
              }
            />
            <Route
              path="/team"
              element={
                <SectionPage
                  title="Our Team"
                  description="Leadership, engineering, and site management specialists."
                />
              }
            />
            <Route
              path="/testimonials"
              element={
                <SectionPage
                  title="Client Testimonials"
                  description="Verified feedback from residential and commercial clients across Pakistan."
                />
              }
            />
            <Route
              path="/contact"
              element={
                <SectionPage
                  title="Contact Us"
                  description="Reach our Rawalpindi office or submit a project inquiry."
                />
              }
            />
            <Route
              path="/admin"
              element={
                <SectionPage
                  title="Admin Portal"
                  description="Manage projects, WebP media uploads, team members, testimonials, and incoming leads."
                />
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
