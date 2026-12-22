import { ArrowUpRight, MapPin, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

const EXHIBITION_CHAPTERS = [
  {
    roman: 'I.',
    to: '/',
    label: 'Home Atelier',
    subtitle: 'Architectural overview & selected villas',
    preview: '/images/homepageimage.jpg',
  },
  {
    roman: 'II.',
    to: '/services',
    label: 'Services & Craft',
    subtitle: 'Construction, renovation & 3D architecture',
    preview: '/images/imagenexttoconstructioninservices.jpg',
  },
  {
    roman: 'III.',
    to: '/projects',
    label: 'Built Portfolio',
    subtitle: 'Completed homes & institutional campuses',
    preview: '/images/imagenexttodesigninginservices.jpg',
  },
  {
    roman: 'IV.',
    to: '/team',
    label: 'Practice & Leadership',
    subtitle: 'Registered engineers & project directors',
    preview: '/images/imagenexttorennovationinservices.jpg',
  },
  {
    roman: 'V.',
    to: '/testimonials',
    label: 'Client Stories',
    subtitle: 'Reflections from homeowners & partners',
    preview: '/images/homepageimage.jpg',
  },
  {
    roman: 'VI.',
    to: '/contact',
    label: 'Commission a Build',
    subtitle: 'Arrange a Satellite Town studio meeting',
    preview: '/images/imagenexttodesigninginservices.jpg',
  },
] as const;

export function Navbar() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const activePreview = EXHIBITION_CHAPTERS[hoveredIdx] ?? EXHIBITION_CHAPTERS[0];

  return (
    <>
      {/* Minimal Artistic Edge Utility Bar — No logo placement, no traditional 6-link bar */}
      <header
        className={`sticky top-0 z-40 transition-colors duration-300 ${
          scrolled
            ? 'border-b border-sand-border/80 bg-brand-50/92 backdrop-blur-md'
            : 'border-b border-transparent bg-brand-50/80 backdrop-blur-xs'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left Side: Subtle geographic anchor on Home, plain typographic return on inner routes */}
          {isHome ? (
            <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em] text-stone-600 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-700" />
              <span>Rawalpindi &middot; Islamabad &middot; Punjab</span>
            </div>
          ) : (
            <Link
              to="/"
              className="group inline-flex items-center gap-2.5 text-sm font-semibold text-stone-800 transition hover:text-brand-700"
            >
              <span className="h-px w-6 bg-brand-700 transition-all group-hover:w-9" />
              <span className="font-display text-xl italic tracking-tight">KHI Tameraat</span>
            </Link>
          )}

          {/* Right Side: Minimalist Artistic Menu Trigger + Quiet Commission Link */}
          <div className="flex items-center gap-4 sm:gap-6">
            <Link
              to="/contact"
              className="hidden border-b border-stone-400/80 pb-0.5 text-[11px] font-semibold tracking-[0.2em] text-stone-700 uppercase transition hover:border-brand-700 hover:text-brand-700 sm:inline-block"
            >
              Inquire
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open site navigation index"
              aria-expanded={menuOpen}
              className="group inline-flex items-center gap-3 rounded-full border border-sand-border bg-white/90 px-4 py-2 text-[11px] font-semibold tracking-[0.2em] text-stone-900 uppercase shadow-xs transition duration-300 hover:border-brand-700 hover:bg-brand-700 hover:text-white"
            >
              <span>Index</span>
              <span className="flex flex-col items-end gap-1" aria-hidden="true">
                <span className="h-[1.5px] w-5 bg-current transition-all duration-300 group-hover:w-4" />
                <span className="h-[1.5px] w-3.5 bg-current transition-all duration-300 group-hover:w-5" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Architectural Exhibition Menu Overlay */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Exhibition navigation menu"
          className="fixed inset-0 z-50 overflow-y-auto bg-brand-950 text-stone-100"
        >
          <div className="mx-auto flex min-h-screen max-w-7xl flex-col justify-between px-4 py-6 sm:px-6 lg:px-8">
            {/* Overlay Top Bar */}
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.24em] text-brand-400 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
                KHI Tameraat (PVT) LTD &middot; Navigation Index
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-[11px] font-semibold tracking-[0.2em] text-white uppercase transition hover:border-brand-400 hover:bg-brand-700"
              >
                <span>Close</span>
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Overlay Centerpieces: Roman Index Links + Live Preview Window */}
            <div className="grid items-center gap-12 py-10 lg:grid-cols-12">
              <nav className="space-y-3 lg:col-span-7" aria-label="Full exhibition navigation">
                {EXHIBITION_CHAPTERS.map((item, idx) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onFocus={() => setHoveredIdx(idx)}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      `group flex items-baseline justify-between border-b border-white/10 py-3.5 transition-all duration-300 ${
                        isActive ? 'text-brand-400' : 'text-stone-200 hover:text-white'
                      }`
                    }
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6">
                      <span className="font-display text-xl italic text-brand-400/90 sm:text-2xl">
                        {item.roman}
                      </span>
                      <div>
                        <span className="block font-display text-3xl font-semibold tracking-tight transition-transform duration-300 group-hover:translate-x-2 group-hover:italic sm:text-5xl">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block text-xs text-stone-400">
                          {item.subtitle}
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="h-5 w-5 shrink-0 opacity-40 transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-400 group-hover:opacity-100" />
                  </NavLink>
                ))}
              </nav>

              {/* Right Preview Plate + Address */}
              <div className="hidden space-y-6 lg:col-span-5 lg:block">
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/15 bg-brand-900 shadow-2xl">
                  <img
                    key={activePreview.preview}
                    src={activePreview.preview}
                    alt={activePreview.label}
                    className="h-full w-full object-cover object-top transition duration-500"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                  <div className="absolute right-6 bottom-5 left-6">
                    <p className="text-[10px] font-semibold tracking-[0.22em] text-brand-400 uppercase">
                      {activePreview.roman} &middot; Chapter Preview
                    </p>
                    <p className="mt-1 font-display text-2xl font-semibold text-white">
                      {activePreview.label}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/10 bg-brand-900/50 p-5 text-xs text-stone-300">
                  <div>
                    <p className="inline-flex items-center gap-1.5 font-semibold text-brand-400">
                      <MapPin className="h-3.5 w-3.5" />
                      Studio Address
                    </p>
                    <p className="mt-1 leading-relaxed">
                      Office # 431, Block D, Satellite Town, Rawalpindi
                    </p>
                  </div>
                  <div>
                    <p className="inline-flex items-center gap-1.5 font-semibold text-brand-400">
                      <Phone className="h-3.5 w-3.5" />
                      Direct Desk
                    </p>
                    <p className="mt-1">+92 312 1955286</p>
                    <p className="text-stone-400">info@khitameraat.com</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Overlay Footer */}
            <div className="flex flex-col justify-between gap-2 border-t border-white/10 pt-5 text-xs text-stone-400 sm:flex-row">
              <span>Building Dreams, Creating Realities</span>
              <span>Mon – Sat · 9:00 AM – 6:00 PM</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
