import { ArrowRight, Building2, CheckCircle2, Compass, Hammer, Quote, ShieldCheck, Star } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { ProjectCard } from '../components/ProjectCard';
import { fetchProjects, fetchTestimonials } from '../lib/api';
import type { ProjectSummary, Testimonial } from '../lib/types';
import { useGsapReveal } from '../lib/useGsapReveal';

const HeroArchitectureCanvas = lazy(() => import('../components/HeroArchitectureCanvas'));

const PILLARS = [
  {
    icon: Building2,
    title: 'Construction',
    summary:
      'Complete grey structure and turnkey residential & commercial execution engineered for durability.',
    points: ['Residential Villas & Houses', 'Commercial Plazas', 'Turnkey Project Management'],
  },
  {
    icon: Hammer,
    title: 'Renovation',
    summary:
      'Structural retrofitting, contemporary facades, kitchen/bath upgrades, and workspace transformations.',
    points: ['Structural Repairs & Extensions', 'Modern Interior Remodels', 'Office Fit-Outs'],
  },
  {
    icon: Compass,
    title: 'Architectural Design',
    summary:
      'Space-optimized floor plans, realistic 3D elevations, and coordinated MEP & landscape layouts.',
    points: ['2D & Structural Drawings', '3D Visualization', 'Interior & Space Planning'],
  },
] as const;

const METRICS = [
  { value: '15+ Years', label: 'Field Engineering Experience' },
  { value: '100+', label: 'Projects Delivered' },
  { value: 'Turnkey', label: 'Design-to-Handover Execution' },
  { value: '5.0 / 5', label: 'Client Satisfaction Rating' },
] as const;

export function HomePage() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const [featuredProjects, setFeaturedProjects] = useState<ProjectSummary[]>([]);
  const [featuredReviews, setFeaturedReviews] = useState<Testimonial[]>([]);

  useGsapReveal(pageRef);

  useEffect(() => {
    const controller = new AbortController();

    fetchProjects({ featured: true, size: 3 }, controller.signal)
      .then((res) => setFeaturedProjects(res.content))
      .catch(() => {
        // Gracefully keep section hidden when offline or empty
      });

    fetchTestimonials(true, controller.signal)
      .then((list) => setFeaturedReviews(list.slice(0, 3)))
      .catch(() => {
        // Gracefully keep section hidden when offline or empty
      });

    return () => controller.abort();
  }, []);

  return (
    <div ref={pageRef}>
      <PageMeta
        title="KHI Tameraat — Construction, Renovation & Design Excellence"
        description="KHI Tameraat (PVT) LTD delivers turnkey residential & commercial construction, renovation, and 3D architectural design in Rawalpindi, Islamabad, and across Pakistan."
        canonicalPath="/"
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-brand-950 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-24 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl"
        />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-6">
            <span
              data-hero-stagger
              className="inline-flex items-center gap-2 rounded-full border border-brand-300/30 bg-brand-900/80 px-3.5 py-1 text-xs font-semibold tracking-widest text-brand-300 uppercase"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              KHI Tameraat (PVT) LTD
            </span>
            <h1
              data-hero-stagger
              className="mt-6 font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-[3.25rem]"
            >
              Engineering Modern Landmarks Across Pakistan
            </h1>
            <p
              data-hero-stagger
              className="mt-5 max-w-xl text-base leading-relaxed text-stone-300 sm:text-lg"
            >
              From architectural 3D concepts to grey structure and turnkey handover, we build
              high-integrity homes, plazas, and bespoke renovations with transparent milestones.
            </p>
            <div data-hero-stagger className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 rounded-full bg-brand-300 px-6 py-3.5 text-sm font-semibold text-brand-950 transition hover:bg-white"
              >
                Explore Portfolio
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center rounded-full border border-stone-500 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-brand-300 hover:text-brand-300"
              >
                Request a Quote
              </Link>
            </div>
          </div>

          <div data-hero-stagger className="lg:col-span-6">
            <Suspense
              fallback={
                <div className="flex h-[360px] items-center justify-center rounded-2xl border border-brand-700/60 bg-brand-900/60 text-xs font-medium tracking-widest text-brand-300 uppercase sm:h-[430px]">
                  Loading 3D Architectural Model...
                </div>
              }
            >
              <HeroArchitectureCanvas />
            </Suspense>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
          {METRICS.map((item) => (
            <div key={item.label} data-reveal className="text-center lg:text-left">
              <p className="font-display text-2xl font-bold text-brand-900 sm:text-3xl">
                {item.value}
              </p>
              <p className="mt-1 text-xs font-medium text-stone-600 sm:text-sm">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Services */}
      <section className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:px-8">
        <div data-reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-display text-xs font-semibold tracking-widest text-brand-700 uppercase">
              What We Do
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-stone-900 sm:text-4xl">
              End-to-End Building Solutions
            </h2>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-800 hover:text-brand-950"
          >
            View all services &amp; workflow
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, summary, points }) => (
            <article
              key={title}
              data-reveal
              className="flex flex-col rounded-2xl border border-stone-200 bg-white p-7 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="inline-flex w-fit rounded-xl bg-brand-100 p-3 text-brand-800">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold text-stone-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{summary}</p>
              <ul className="mt-5 space-y-2 border-t border-stone-100 pt-4 text-xs font-medium text-stone-700">
                {points.map((pt) => (
                  <li key={pt} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-700" />
                    {pt}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Featured Projects (when published projects exist) */}
      {featuredProjects.length > 0 && (
        <section className="border-t border-stone-200 bg-stone-100/70 py-18">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-display text-xs font-semibold tracking-widest text-brand-700 uppercase">
                  Portfolio Highlights
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold text-stone-900 sm:text-4xl">
                  Featured Projects
                </h2>
              </div>
              <Link
                to="/projects"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-800 hover:text-brand-950"
              >
                Browse full portfolio
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Testimonials (when published reviews exist) */}
      {featuredReviews.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-display text-xs font-semibold tracking-widest text-brand-700 uppercase">
                Client Trust
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-stone-900 sm:text-4xl">
                What Clients Say
              </h2>
            </div>
            <Link
              to="/testimonials"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-800 hover:text-brand-950"
            >
              Read all reviews
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {featuredReviews.map((item) => (
              <blockquote
                key={item.id}
                className="flex flex-col rounded-2xl border border-stone-200 bg-white p-7 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <Quote className="h-5 w-5 text-brand-700" />
                  <div className="flex items-center gap-0.5 text-amber-500" aria-label={`${item.rating} out of 5 stars`}>
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-stone-700">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <footer className="mt-5 border-t border-stone-100 pt-4">
                  <p className="font-display text-sm font-semibold text-stone-900">
                    {item.clientName}
                  </p>
                  {item.projectLabel && (
                    <p className="text-xs text-stone-500">{item.projectLabel}</p>
                  )}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {/* High-contrast CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-18 sm:px-6 lg:px-8">
        <div
          data-reveal
          className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-gradient-to-r from-brand-950 via-brand-900 to-brand-800 p-8 text-white shadow-xl sm:p-12 lg:flex-row lg:items-center"
        >
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Planning a New Build or Renovation?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-200 sm:text-base">
              Speak directly with our Rawalpindi engineering desk for plot assessment, BOQ
              estimates, and 3D architectural planning.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/contact"
              className="rounded-full bg-brand-300 px-6 py-3 text-sm font-semibold text-brand-950 transition hover:bg-white"
            >
              Get a Free Consultation
            </Link>
            <a
              href="tel:+923121955286"
              className="rounded-full border border-brand-300/50 px-6 py-3 text-sm font-semibold text-white transition hover:border-brand-300 hover:bg-brand-800"
            >
              Call +92 312 1955286
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
