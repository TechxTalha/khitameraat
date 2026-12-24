import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ExploreBlueprintScene } from './ExploreBlueprintScene';

const EXHIBITION_CHAPTERS = [
  {
    roman: 'I.',
    drawingTitle: '1-Kanal Residence Elevation',
    to: '/',
    label: 'Home Atelier',
    subtitle: 'Architectural overview & selected residences',
  },
  {
    roman: 'II.',
    drawingTitle: 'Structural Frame & Truss Section',
    to: '/services',
    label: 'Services & Craft',
    subtitle: 'Turnkey construction, renovation & 3D design',
  },
  {
    roman: 'III.',
    drawingTitle: 'Residential & Commercial Skyline',
    to: '/projects',
    label: 'Built Portfolio',
    subtitle: 'Completed homes, plazas & campuses',
  },
  {
    roman: 'IV.',
    drawingTitle: 'Architectural Compass & Proportion',
    to: '/team',
    label: 'Practice & Leadership',
    subtitle: 'Registered engineers & project directors',
  },
  {
    roman: 'V.',
    drawingTitle: 'Courtyard Pavilion Colonnade',
    to: '/testimonials',
    label: 'Client Stories',
    subtitle: 'Reflections from homeowners & partners',
  },
  {
    roman: 'VI.',
    drawingTitle: 'Surveyed Plot & Entry Axis',
    to: '/contact',
    label: 'Commission a Build',
    subtitle: 'Arrange a Satellite Town studio consultation',
  },
] as const;

export function Navbar() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isClosingVisual, setIsClosingVisual] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  const exploreBtnRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const originRef = useRef<{ x: number; y: number } | null>(null);
  const isClosingRef = useRef(false);
  const closeTweenRef = useRef<gsap.core.Timeline | null>(null);

  const isHome = pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const measureExploreOrigin = useCallback(() => {
    const btn = exploreBtnRef.current;
    if (btn && typeof window !== 'undefined') {
      const rect = btn.getBoundingClientRect();
      return {
        x: Math.round(rect.left + rect.width / 2),
        y: Math.round(rect.top + rect.height / 2),
      };
    }
    if (typeof window !== 'undefined') {
      return { x: Math.max(window.innerWidth - 72, 24), y: 34 };
    }
    return { x: 1280, y: 34 };
  }, []);

  const openMenu = useCallback(() => {
    if (isClosingRef.current || menuOpen) return;
    originRef.current = measureExploreOrigin();
    const activeChapter = EXHIBITION_CHAPTERS.findIndex((item) => item.to === pathname);
    setHoveredIdx(activeChapter >= 0 ? activeChapter : 0);
    setIsClosingVisual(false);
    setMenuOpen(true);
  }, [measureExploreOrigin, menuOpen, pathname]);

  const closeMenu = useCallback(
    (fastForNav = false) => {
      if (isClosingRef.current) return;
      const overlay = overlayRef.current;
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!overlay || reducedMotion) {
        isClosingRef.current = false;
        setIsClosingVisual(false);
        setMenuOpen(false);
        return;
      }

      isClosingRef.current = true;
      setIsClosingVisual(true);
      const { x, y } = measureExploreOrigin();
      const maxRadius =
        Math.ceil(
          Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y)
          )
        ) + 24;

      closeTweenRef.current?.kill();
      const tl = gsap.timeline({
        onComplete: () => {
          isClosingRef.current = false;
          closeTweenRef.current = null;
          setIsClosingVisual(false);
          setMenuOpen(false);
        },
      });
      closeTweenRef.current = tl;

      tl.to('[data-menu-fade]', {
        opacity: 0,
        y: -8,
        duration: fastForNav ? 0.16 : 0.22,
        ease: 'power2.in',
      }).fromTo(
        overlay,
        { clipPath: `circle(${maxRadius}px at ${x}px ${y}px)` },
        {
          clipPath: `circle(0px at ${x}px ${y}px)`,
          duration: fastForNav ? 0.34 : 0.46,
          ease: 'power3.inOut',
        },
        0.04
      );
    },
    [measureExploreOrigin]
  );

  const toggleMenu = useCallback(() => {
    if (menuOpen) {
      closeMenu(false);
    } else {
      openMenu();
    }
  }, [menuOpen, closeMenu, openMenu]);

  useEffect(() => {
    if (!menuOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu(false);
    };
    const onPopState = () => {
      isClosingRef.current = false;
      setIsClosingVisual(false);
      setMenuOpen(false);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    window.addEventListener('popstate', onPopState);

    const overlay = overlayRef.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let ctx: gsap.Context | undefined;
    if (overlay && !reducedMotion) {
      ctx = gsap.context(() => {
        const origin = originRef.current ?? measureExploreOrigin();
        const maxRadius =
          Math.ceil(
            Math.hypot(
              Math.max(origin.x, window.innerWidth - origin.x),
              Math.max(origin.y, window.innerHeight - origin.y)
            )
          ) + 24;

        const tl = gsap.timeline();

        tl.fromTo(
          overlay,
          { clipPath: `circle(0px at ${origin.x}px ${origin.y}px)` },
          {
            clipPath: `circle(${maxRadius}px at ${origin.x}px ${origin.y}px)`,
            duration: 0.62,
            ease: 'power4.inOut',
            clearProps: 'clipPath',
          }
        )
          .from(
            '[data-menu-divider]',
            { scaleX: 0, transformOrigin: 'left center', duration: 0.5, ease: 'power3.out' },
            0.22
          )
          .from(
            '[data-chapter-beam]',
            {
              scaleX: 0,
              transformOrigin: 'left center',
              duration: 0.5,
              stagger: 0.045,
              ease: 'power3.out',
            },
            0.25
          )
          .from(
            '[data-chapter-row]',
            {
              y: 20,
              opacity: 0,
              duration: 0.5,
              stagger: 0.045,
              ease: 'power3.out',
            },
            0.27
          )
          .from(
            '[data-blueprint-stage]',
            {
              opacity: 0,
              y: 16,
              duration: 0.55,
              ease: 'power3.out',
            },
            0.32
          );
      }, overlay);
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('popstate', onPopState);
      closeTweenRef.current?.kill();
      closeTweenRef.current = null;
      isClosingRef.current = false;
      ctx?.revert();
    };
  }, [menuOpen, closeMenu, measureExploreOrigin]);

  const activeChapter = EXHIBITION_CHAPTERS[hoveredIdx] ?? EXHIBITION_CHAPTERS[0];
  const isVisualOpen = menuOpen && !isClosingVisual;

  return (
    <>
      {/* Persistent Top Header — Sits seamlessly above overlay (z-[60]) so Explore morphs in-place */}
      <header
        className={`sticky top-0 transition-colors duration-300 ${
          menuOpen
            ? 'z-[60] border-b border-transparent bg-transparent text-stone-100'
            : scrolled
              ? 'z-40 border-b border-sand-border/70 bg-brand-50/92 backdrop-blur-md'
              : 'z-40 border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left Side: Contextual geographic datum, route return link, or Studio Directory badge */}
          {menuOpen ? (
            <div className="flex min-w-0 items-center gap-3 text-[10.5px] font-semibold tracking-[0.24em] text-brand-400 uppercase sm:text-[11px]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" aria-hidden="true" />
              <span className="truncate">KHI Tameraat (PVT) LTD</span>
            </div>
          ) : isHome ? (
            <div className="flex min-w-0 items-center gap-2.5 text-[10.5px] font-semibold tracking-[0.22em] text-stone-600 uppercase sm:text-[11px]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-700" aria-hidden="true" />
              <span className="hidden sm:inline">All Across Punjab</span>
              <span className="truncate sm:hidden">Across Punjab</span>
            </div>
          ) : (
            <Link
              to="/"
              className="group flex items-center gap-2.5 text-sm font-semibold text-stone-800 transition hover:text-brand-700"
            >
              <span className="h-px w-6 bg-brand-700 transition-all duration-300 group-hover:w-9" />
              <span className="font-display text-xl italic tracking-tight">KHI Tameraat</span>
            </Link>
          )}

          {/* Right Side: Open Editorial Serif Actions — Explore morphs in-place into Close + X */}
          <nav
            aria-label="Primary studio navigation"
            className="flex shrink-0 items-center gap-4 sm:gap-6"
          >
            {!menuOpen && (
              <>
                <NavLink
                  to="/contact"
                  className={({ isActive }) =>
                    `group relative inline-flex items-baseline gap-1 pb-0.5 font-display text-[19px] tracking-tight transition-colors duration-300 sm:text-[21px] ${
                      isActive
                        ? 'font-semibold italic text-brand-700'
                        : 'font-medium text-stone-800 hover:text-brand-700'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>Inquire</span>
                      <ArrowUpRight
                        className={`h-3.5 w-3.5 self-center transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                          isActive ? 'text-brand-700' : 'text-brand-700/80 group-hover:text-brand-700'
                        }`}
                      />
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 bottom-0 h-px origin-left bg-brand-700/75 transition-transform duration-300 ${
                          isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                        }`}
                      />
                    </>
                  )}
                </NavLink>

                <span className="h-3.5 w-px bg-sand-border" aria-hidden="true" />
              </>
            )}

            <button
              ref={exploreBtnRef}
              type="button"
              onClick={toggleMenu}
              aria-label={isVisualOpen ? 'Close studio navigation menu' : 'Explore studio navigation menu'}
              aria-expanded={menuOpen}
              className={`group relative inline-flex items-center gap-2.5 pb-0.5 font-display text-[19px] font-semibold italic tracking-tight transition-colors duration-300 sm:text-[21px] ${
                isVisualOpen
                  ? 'text-stone-100 hover:text-brand-400'
                  : 'text-stone-900 hover:text-brand-700'
              }`}
            >
              <span>{isVisualOpen ? 'Close' : 'Explore'}</span>

              {/* Architectural Gable & Columns smoothly morphing via 60fps CSS transforms into Close (X) */}
              <span className="relative inline-block h-3.5 w-4" aria-hidden="true">
                <span
                  className={`absolute top-1/2 left-1/2 h-[1.5px] origin-center rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isVisualOpen
                      ? 'w-3.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-brand-400 group-hover:bg-white'
                      : 'w-[9px] -translate-x-[calc(50%+3.5px)] -translate-y-[calc(50%+2.7px)] -rotate-[32deg] bg-brand-700'
                  }`}
                />
                <span
                  className={`absolute top-1/2 left-1/2 h-[1.5px] origin-center rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isVisualOpen
                      ? 'w-3.5 -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-brand-400 group-hover:bg-white'
                      : 'w-[9px] -translate-x-[calc(50%-3.5px)] -translate-y-[calc(50%+2.7px)] rotate-[32deg] bg-brand-700'
                  }`}
                />
                <span
                  className={`absolute bottom-0 left-[3px] w-[1.5px] origin-bottom rounded-full transition-all duration-300 ${
                    isVisualOpen
                      ? 'h-1.5 scale-y-0 bg-brand-400 opacity-0'
                      : 'h-[5px] scale-y-100 bg-stone-700 opacity-100 group-hover:bg-brand-700'
                  }`}
                />
                <span
                  className={`absolute bottom-0 left-1/2 w-[1.5px] -translate-x-1/2 origin-bottom rounded-full transition-all duration-300 ${
                    isVisualOpen
                      ? 'h-2 scale-y-0 bg-brand-400 opacity-0'
                      : 'h-[7.5px] scale-y-100 bg-brand-700 opacity-100 group-hover:scale-y-115'
                  }`}
                />
                <span
                  className={`absolute right-[3px] bottom-0 w-[1.5px] origin-bottom rounded-full transition-all duration-300 ${
                    isVisualOpen
                      ? 'h-1.5 scale-y-0 bg-brand-400 opacity-0'
                      : 'h-[5px] scale-y-100 bg-stone-700 opacity-100 group-hover:bg-brand-700'
                  }`}
                />
              </span>
            </button>
          </nav>
        </div>
      </header>

      {/* Fullscreen Architectural Exhibition Menu Overlay */}
      {menuOpen && (
        <div
          ref={overlayRef}
          role="dialog"
          aria-modal="true"
          aria-label="Studio navigation menu"
          className="fixed inset-0 z-50 overflow-y-auto bg-brand-950 text-stone-100"
        >
          <div
            data-menu-fade
            className="mx-auto flex min-h-screen max-w-7xl flex-col justify-between px-4 pt-[4.5rem] pb-6 sm:px-6 lg:px-8"
          >
            {/* Single Clean Hairline Below Header */}
            <span
              data-menu-divider
              aria-hidden="true"
              className="block h-px w-full bg-white/10"
            />

            {/* Uncluttered 2-Zone Exhibition Grid: Chapters Left · Matched Architectural Drawing Right */}
            <div className="grid items-center gap-12 py-10 lg:grid-cols-12">
              <nav className="space-y-1 lg:col-span-6" aria-label="Full exhibition navigation">
                {EXHIBITION_CHAPTERS.map((item, idx) => {
                  const isHovered = hoveredIdx === idx;
                  return (
                    <div key={item.to} className="relative">
                      <NavLink
                        to={item.to}
                        end={item.to === '/'}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onFocus={() => setHoveredIdx(idx)}
                        onClick={() => closeMenu(true)}
                        className={({ isActive }) =>
                          `group flex items-baseline justify-between py-3.5 transition-all duration-300 ${
                            isActive
                              ? 'text-brand-400'
                              : isHovered
                                ? 'text-white'
                                : 'text-stone-300 hover:text-white'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <div data-chapter-row className="flex items-baseline gap-4 sm:gap-5">
                              <span
                                className={`font-display text-xl italic transition-colors duration-300 sm:text-2xl ${
                                  isActive || isHovered ? 'text-brand-400' : 'text-brand-400/60'
                                }`}
                              >
                                {item.roman}
                              </span>
                              <div>
                                <span className="block font-display text-3xl font-semibold tracking-tight transition-transform duration-300 group-hover:translate-x-2 group-hover:italic sm:text-[2.65rem] sm:leading-[1.08]">
                                  {item.label}
                                </span>
                                <span className="mt-1 block text-xs text-stone-400 transition-colors group-hover:text-stone-300">
                                  {item.subtitle}
                                </span>
                              </div>
                            </div>
                            <ArrowUpRight
                              className={`h-5 w-5 shrink-0 transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-400 ${
                                isActive || isHovered
                                  ? 'text-brand-400 opacity-100'
                                  : 'opacity-30 group-hover:opacity-100'
                              }`}
                            />
                          </>
                        )}
                      </NavLink>

                      <div className="relative h-px w-full overflow-hidden">
                        <span
                          data-chapter-beam
                          aria-hidden="true"
                          className="block h-px w-full bg-white/10"
                        />
                        <span
                          aria-hidden="true"
                          className={`absolute inset-y-0 left-0 bg-brand-400/75 transition-all duration-500 ease-out ${
                            isHovered ? 'w-full' : 'w-0'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </nav>

              {/* Right Column: Spacious Self-Drawing Architectural Vector Illustration Matched to Hover */}
              <div
                data-blueprint-stage
                className="hidden lg:col-span-5 lg:col-start-8 lg:block"
              >
                <ExploreBlueprintScene
                  activeIndex={hoveredIdx}
                  label={activeChapter.drawingTitle}
                />
              </div>
            </div>

            {/* Quiet Single-Line Contact & Hours Datum Strip */}
            <div
              data-blueprint-stage
              className="flex flex-col justify-between gap-2.5 border-t border-white/10 pt-4 text-xs text-stone-400 md:flex-row md:items-center"
            >
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                <span>Office # 431, Block D, Satellite Town, Rawalpindi</span>
                <span className="hidden text-stone-600 lg:inline" aria-hidden="true">&middot;</span>
                <a
                  href="tel:+923121955286"
                  className="whitespace-nowrap text-stone-300 transition hover:text-brand-400"
                >
                  +92 312 1955286
                </a>
                <span className="hidden text-stone-600 lg:inline" aria-hidden="true">&middot;</span>
                <a
                  href="mailto:info@khitameraat.com"
                  className="whitespace-nowrap text-stone-300 transition hover:text-brand-400"
                >
                  info@khitameraat.com
                </a>
              </div>
              <span className="shrink-0 whitespace-nowrap tracking-[0.14em] text-stone-400 uppercase">
                Mon &ndash; Sat &middot; 9:00 AM &ndash; 6:00 PM
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
