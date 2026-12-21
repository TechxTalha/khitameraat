import { ArrowRight, Building2, Compass, Hammer } from 'lucide-react';
import { Link } from 'react-router-dom';

const PILLARS = [
  {
    icon: Building2,
    title: 'Construction',
    summary: 'Turnkey residential and commercial execution from foundation to handover.',
  },
  {
    icon: Hammer,
    title: 'Renovation',
    summary: 'Structural upgrades, interior remodeling, and modern workspace transformations.',
  },
  {
    icon: Compass,
    title: 'Architectural Design',
    summary: '2D planning, 3D elevation modeling, and interior spatial optimization.',
  },
] as const;

export function HomePage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-brand-950 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <span className="inline-flex rounded-full border border-brand-300/30 bg-brand-900/70 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-brand-300">
              Construction &amp; Design Excellence
            </span>
            <h1 className="mt-6 font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Building Modern Landmarks Across Pakistan
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-300 sm:text-lg">
              KHI Tameraat (PVT) LTD delivers engineered residential homes, commercial structures,
              and bespoke renovations backed by 15+ years of field expertise.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 rounded-full bg-brand-300 px-6 py-3 text-sm font-semibold text-brand-950 transition hover:bg-white"
              >
                Explore Projects
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center rounded-full border border-stone-500 px-6 py-3 text-sm font-semibold text-white transition hover:border-brand-300 hover:text-brand-300"
              >
                Discuss Your Build
              </Link>
            </div>
          </div>

          <div className="flex min-h-72 items-center justify-center rounded-2xl border border-brand-700/60 bg-gradient-to-br from-brand-900 to-brand-950 p-8 text-center">
            <div>
              <p className="font-display text-sm font-semibold uppercase tracking-widest text-brand-300">
                3D Viewport Slot
              </p>
              <p className="mt-2 max-w-sm text-sm text-stone-300">
                Dedicated container ready for interactive Three.js architectural scene integration.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, summary }) => (
            <article
              key={title}
              className="rounded-2xl border border-stone-200 bg-white p-7 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="inline-flex rounded-xl bg-brand-100 p-3 text-brand-800">
                <Icon className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-xl font-semibold text-stone-900">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{summary}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
