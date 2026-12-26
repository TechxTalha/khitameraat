import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { trackSiteEvent } from '../lib/analytics';

const CURRENT_YEAR = new Date().getFullYear();

const SOCIAL_LINKS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/khitameraat/' },
  { label: 'Instagram', href: 'https://www.instagram.com/khitameraat' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@khi.tameraat' },
  { label: 'Facebook', href: 'https://www.facebook.com/share/14Ubg4LPtra/' },
] as const;

const PRACTICE_ROUTES = [
  { label: 'Home', to: '/' },
  { label: 'Services & Process', to: '/services' },
  { label: 'Selected Works', to: '/projects' },
  { label: 'Leadership & Engineers', to: '/team' },
  { label: 'Client Stories', to: '/testimonials' },
  { label: 'Contact Atelier', to: '/contact' },
] as const;

/** Monumental dark architectural footer anchored by a ghosted brand skyline watermark. */
export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative overflow-hidden border-t border-sand-border bg-brand-950 text-stone-300">
      {/* Subtle Ambient Architectural Depth Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 62% at 50% 44%, rgba(56, 136, 64, 0.1) 0%, rgba(24, 32, 25, 0) 74%)',
        }}
      />

      {/* Dull Ghosted KHI Tameraat Skyline Logo Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
      >
        <div
          className="h-[320px] w-[550px] bg-gradient-to-b from-brand-300/[0.085] via-stone-200/[0.045] to-transparent sm:h-[420px] sm:w-[720px] lg:h-[490px] lg:w-[840px]"
          style={{
            WebkitMaskImage: "url('/logo.png?v=2')",
            maskImage: "url('/logo.png?v=2')",
            WebkitMaskRepeat: 'no-repeat',
            maskRepeat: 'no-repeat',
            WebkitMaskPosition: 'center',
            maskPosition: 'center',
            WebkitMaskSize: 'contain',
            maskSize: 'contain',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-18 pb-12 sm:px-6 lg:px-8 lg:pt-22">
        {/* Top Monumental Practice Statement & Direct Action */}
        <div className="grid gap-8 border-b border-white/10 pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.28em] text-brand-400">
              Established 2010 &middot; Serving All Across Punjab
            </span>
            <h2 className="mt-3 flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
              <span className="font-display text-4xl font-semibold leading-[1.02] tracking-[0.08em] text-white sm:text-5xl">
                KHI TAMERAAT
              </span>
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.26em] text-brand-400">
                (PVT) LTD
              </span>
            </h2>
            <p className="mt-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-stone-400">
              Architecture &middot; Structural Engineering &middot; Turnkey Construction
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-stone-400 lg:text-right">
              Turnkey Residential &amp; Commercial Practice
            </p>
            <Link
              to="/contact"
              className="group inline-flex items-center gap-3 rounded-sm border border-brand-400/35 bg-brand-900/55 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-white backdrop-blur-xs transition-all hover:border-brand-300 hover:bg-brand-800"
            >
              <span>Arrange a Studio Meeting</span>
              <ArrowUpRight className="h-4 w-4 text-brand-300 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* Balanced 3-Column Editorial Hairline Directory */}
        <div className="grid divide-y divide-white/10 border-b border-white/10 md:grid-cols-12 md:divide-x md:divide-y-0">
          {/* Column 1: Practice Narrative, Regions & Single-Row Social Index */}
          <div className="flex flex-col justify-between gap-8 py-10 md:col-span-5 md:py-12 md:pr-10">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-brand-400">
                The Practice
              </span>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-stone-300/90">
                For over 15 years, we have shaped enduring family residences, educational campuses,
                and commercial landmarks all across Punjab — uniting honest material craft with
                disciplined structural engineering.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 border-b border-white/15 pb-0.5 text-[11px] font-medium uppercase tracking-[0.16em] text-stone-300 transition-colors hover:border-brand-400 hover:text-brand-300"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="h-3 w-3 opacity-65 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Editorial Navigation in Display Serif */}
          <div className="py-10 md:col-span-3 md:px-10 md:py-12">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-brand-400">
              Directory
            </h3>
            <ul className="mt-5 space-y-2">
              {PRACTICE_ROUTES.map((route) => (
                <li key={route.to}>
                  <Link
                    to={route.to}
                    className="group inline-flex items-center gap-2 font-display text-xl text-stone-200 transition-colors hover:text-brand-300"
                  >
                    <span>{route.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Head Office Coordinates & Direct Engineering Lines */}
          <div className="py-10 md:col-span-4 md:py-12 md:pl-10">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-brand-400">
              Rawalpindi Head Office
            </h3>
            <dl className="mt-5 space-y-5 text-sm">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.18em] text-stone-500">
                  Atelier Address
                </dt>
                <dd className="mt-1 leading-relaxed text-stone-200">
                  Office # 431, Block D, Satellite Town, Rawalpindi, Pakistan
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.18em] text-stone-500">
                  Direct Desk
                </dt>
                <dd className="mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 font-display text-lg text-white lg:text-xl">
                  <a
                    href="tel:+923121955286"
                    onClick={() =>
                      trackSiteEvent('CALL_CLICK', { targetLabel: 'Footer Phone (+92 312 1955286)' })
                    }
                    className="whitespace-nowrap transition-colors hover:text-brand-300"
                  >
                    +92 312 1955286
                  </a>
                  <span className="text-stone-600" aria-hidden="true">/</span>
                  <a
                    href="tel:+923111144888"
                    onClick={() =>
                      trackSiteEvent('CALL_CLICK', { targetLabel: 'Footer Support Phone (+92 311 1144888)' })
                    }
                    className="whitespace-nowrap transition-colors hover:text-brand-300"
                  >
                    +92 311 1144888
                  </a>
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.18em] text-stone-500">
                    Email
                  </dt>
                  <dd className="mt-1">
                    <a
                      href="mailto:info@khitameraat.com"
                      onClick={() =>
                        trackSiteEvent('EMAIL_CLICK', { targetLabel: 'Footer Email (info@khitameraat.com)' })
                      }
                      className="text-stone-200 transition-colors hover:text-brand-300"
                    >
                      info@khitameraat.com
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.18em] text-stone-500">
                    Studio Hours
                  </dt>
                  <dd className="mt-1 text-stone-300">Mon &ndash; Sat &middot; 10 AM &ndash; 6 PM</dd>
                </div>
              </div>
            </dl>
          </div>
        </div>

        {/* Bottom Baseline Colophon & Back-to-Top Control */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs text-stone-400 sm:flex-row sm:items-center sm:pr-16 2xl:pr-0">
          <p>&copy; {CURRENT_YEAR} KHI Tameraat (PVT) LTD. All rights reserved.</p>

          <p className="hidden font-display text-base italic text-stone-300 lg:block">
            Building Dreams, Creating Realities
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-stone-400 transition-colors hover:text-brand-300"
          >
            <span>Back to Top</span>
            <ArrowUp className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
