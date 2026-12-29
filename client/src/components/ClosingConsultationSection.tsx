import { ArrowUpRight, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { trackSiteEvent } from '../lib/analytics';

/** Open architectural consultation invitation bookending the homepage with the pitched-gable motif. */
export function ClosingConsultationSection() {
  return (
    <section className="bg-brand-50 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          data-reveal
          className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16"
        >
          {/* Left Stage: Open Editorial Invitation & Practice Coordinates */}
          <div className="lg:col-span-7">
            <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-brand-700">
              Commission Inquiries &middot; Satellite Town Studio
            </span>

            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.4rem] leading-[1.06]">
              Ready to Shape Your Next{' '}
              <span className="italic font-normal text-brand-700">
                Architectural Landmark?
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600">
              Meet our senior architects and civil engineers for on-site plot
              feasibility, spatial 3D studies, grey-structure schedules, and
              itemized turnkey proposals tailored to your family or institution.
            </p>

            {/* Hairline Coordinates Ledger */}
            <div className="mt-10 grid divide-y divide-sand-border border-y border-sand-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="py-5 sm:pr-4 xl:pr-6">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-stone-400">
                  Rawalpindi Atelier
                </span>
                <p className="mt-1.5 text-sm leading-snug font-medium text-stone-800">
                  Office # 431, Block D, Satellite Town, Rawalpindi
                </p>
              </div>

              <div className="py-5 sm:px-4 xl:px-6">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-stone-400">
                  Direct Engineering Desk
                </span>
                <a
                  href="tel:+923121955286"
                  onClick={() =>
                    trackSiteEvent('CALL_CLICK', { targetLabel: 'Home Phone (+92 312 1955286)' })
                  }
                  className="mt-1.5 block font-display text-lg font-semibold whitespace-nowrap text-stone-900 transition-colors hover:text-brand-700 xl:text-xl"
                >
                  +92 312 1955286
                </a>
                <span className="mt-0.5 block text-[11px] text-stone-500">
                  Senior Consultation Line
                </span>
              </div>

              <div className="py-5 sm:pl-4 xl:pl-6">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-stone-400">
                  Studio Hours
                </span>
                <p className="mt-1.5 text-sm font-medium text-stone-800">
                  Mon &ndash; Sat
                </p>
                <span className="mt-0.5 block text-[11px] text-stone-500">
                  10:00 AM &ndash; 6:00 PM PKT
                </span>
              </div>
            </div>

            {/* Restrained Architectural Actions */}
            <div className="mt-9 flex flex-wrap items-center gap-7">
              <Link
                to="/consultation"
                className="group inline-flex items-center gap-3 rounded-sm bg-brand-950 px-8 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-white transition-colors hover:bg-brand-800"
              >
                <span>Schedule Consultation</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

              <a
                href="tel:+923121955286"
                onClick={() =>
                  trackSiteEvent('CALL_CLICK', { targetLabel: 'Home Speak With Engineer (+92 312 1955286)' })
                }
                className="inline-flex items-center gap-2.5 border-b border-stone-400 pb-1 font-display text-xl italic text-stone-900 transition-colors hover:border-brand-700 hover:text-brand-700"
              >
                <Phone className="h-3.5 w-3.5 text-brand-700" />
                <span>Speak With an Engineer</span>
              </a>
            </div>
          </div>

          {/* Right Stage: Gable-Crowned Architectural Studio Atelier Plate */}
          <div className="lg:col-span-5">
            <div className="group mx-auto max-w-[390px] lg:ml-auto lg:mr-0">
              <div className="drop-shadow-[0_22px_36px_rgba(24,32,25,0.12)]">
                <div className="clip-gable-portal relative aspect-[3/4] overflow-hidden bg-travertine">
                  <img
                    src="/images/studio-consultation.webp"
                    alt="KHI Tameraat consultation studio table holding architectural blueprints, limestone villa scale model, and brass and stone material samples"
                    loading="lazy"
                    data-reveal-photo
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />

                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    <polygon
                      points="1.8,11.2 50,1.8 98.2,11.2 98.2,98.2 1.8,98.2"
                      fill="none"
                      stroke="#FAF8F3"
                      strokeOpacity="0.48"
                      strokeWidth="1"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-sand-border pt-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">
                <span>Atelier Material Library</span>
                <span className="text-brand-700">All Across Punjab</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
