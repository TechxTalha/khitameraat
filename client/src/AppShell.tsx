import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AiAdvisorWidget } from './components/AiAdvisorWidget';
import { ArchitecturalIntroCurtain } from './components/ArchitecturalIntroCurtain';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { trackPageView } from './lib/analytics';
import { ContactPage } from './pages/ContactPage';
import { ConsultationPage } from './pages/ConsultationPage';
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
    trackPageView(pathname);
  }, [pathname]);
  return null;
}

export function AppShell() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <>
      <ArchitecturalIntroCurtain />
      <ScrollToTop />
      <div className="flex min-h-screen flex-col bg-brand-50 text-stone-900 selection:bg-brand-100 selection:text-brand-900">
        {!isAdminRoute && <Navbar />}
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route path="/about" element={<TeamPage />} />
            <Route path="/team" element={<Navigate to="/about" replace />} />
            <Route path="/testimonials" element={<TestimonialsPage />} />
            <Route path="/consultation" element={<ConsultationPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route
              path="/admin"
              element={
                <Suspense
                  fallback={
                    <div className="flex min-h-screen items-center justify-center bg-brand-50 px-4 text-xs font-semibold uppercase tracking-[0.22em] text-stone-500">
                      Loading Studio CMS...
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
        {!isAdminRoute && <Footer />}
        {!isAdminRoute && (
          <div className="fixed right-3 bottom-3 z-40 flex items-center gap-2.5 sm:right-5 sm:bottom-5">
            <AiAdvisorWidget />
            <WhatsAppWidget />
          </div>
        )}
      </div>
    </>
  );
}
