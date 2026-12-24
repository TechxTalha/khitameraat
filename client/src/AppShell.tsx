import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { ArchitecturalIntroCurtain } from './components/ArchitecturalIntroCurtain';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ServicesPage } from './pages/ServicesPage';
import { TeamPage } from './pages/TeamPage';
import { TestimonialsPage } from './pages/TestimonialsPage';

const AdminPortalPage = lazy(() => import('./pages/AdminPortalPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export function AppShell() {
  return (
    <>
      <ArchitecturalIntroCurtain />
      <ScrollToTop />
      <div className="flex min-h-screen flex-col bg-brand-50 text-stone-900 selection:bg-brand-100 selection:text-brand-900">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/testimonials" element={<TestimonialsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route
              path="/admin"
              element={
                <Suspense
                  fallback={
                    <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-stone-500">
                      Loading Admin Portal...
                    </div>
                  }
                >
                  <AdminPortalPage />
                </Suspense>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
        <WhatsAppWidget />
      </div>
    </>
  );
}
