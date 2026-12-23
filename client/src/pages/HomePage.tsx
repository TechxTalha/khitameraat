import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  Compass,
  DraftingCompass,
  Hammer,
  HardHat,
  Layers,
  MapPin,
  Phone,
  Quote,
  Ruler,
  Star,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeroArchitecturalBackdrop } from '../components/HeroArchitecturalBackdrop';
import { PageMeta } from '../components/PageMeta';
import { PracticeManifestoBackdrop } from '../components/PracticeManifestoBackdrop';
import { ProjectCard } from '../components/ProjectCard';
import { StatusNotice } from '../components/StatusNotice';
import { fetchProjects, fetchTestimonials, mediaUrl } from '../lib/api';
import { useAsyncQuery } from '../lib/useAsyncQuery';
import { useGsapReveal } from '../lib/useGsapReveal';

const ArchitecturalBuildStage = lazy(
  () => import('../components/ArchitecturalBuildStage')
);

const HERO_ATELIER_PLATES = [
  {
    src: '/images/hero-residence.jpg',
    alt: '1-Kanal travertine residence courtyard with cedar louvers and water court',
    tag: 'Custom Residences',
    caption: 'Travertine courts & private living.',
  },
  {
    src: '/images/hero-plaza.jpg',
    alt: 'Contemporary multi-storey commercial plaza facade with sandstone piers',
    tag: 'Commercial Architecture',
    caption: 'Limestone piers & bronze curtain glazing.',
  },
  {
    src: '/images/hero-interior.jpg',
    alt: 'Sunlit double-height residential living lounge and travertine staircase',
    tag: 'Interior Craft',
    caption: 'Cantilevered stone & sunlit volume.',
  },
] as const;

const PRACTICE_PILLARS = [
  {
    numeral: 'I.',
    discipline: 'Architecture & Planning',
    title: 'Spatial Integrity',
    description:
      'Plot orientation, natural daylighting, and municipal approval drawings aligned cleanly before site mobilization.',
  },
  {
    numeral: 'II.',
    discipline: 'Civil Execution',
    title: 'Verified Engineering',
    description:
      'Daily resident inspection over 60-grade reinforcement, structural concrete pours, waterproofing, and concealed MEP risers.',
  },
  {
    numeral: 'III.',
    discipline: 'Stewardship',
    title: 'Calm Handover',
    description:
      'Itemized BOQ transparency, seasoned joinery finishes, and committed schedules across Rawalpindi, Islamabad & Punjab.',
  },
] as const;

const MARQUEE_ITEMS = [
  'Custom Residences',
  'Commercial Plazas',
  'Institutional Buildings',
  'Turnkey Renovations',
  'Architectural 3D Design',
  'Supervised Civil Execution',
] as const;

const SERVICE_DISCIPLINES = [
  {
    roman: 'I',
    plateCode: '01',
    title: 'Construction Services',
    subtitle: 'From Foundation to Finish',
    description:
      'Complete grey-structure engineering and luxury turnkey finishing for modern residences, farmhouses, educational campuses, and commercial plazas.',
    image: '/images/service-construction.jpg',
    focalClass: 'object-center',
    imageAlt: 'Multi-storey RCC frame and red kiln brickwork construction site by KHI Tameraat',
    specs: ['5 Marla to 2+ Kanal Villas', 'Commercial & Civic Builds', 'Resident Engineer Oversight'],
    icon: Building2,
  },
  {
    roman: 'II',
    plateCode: '02',
    title: 'Renovation & Remodeling',
    subtitle: 'Transform Existing Spaces',
    description:
      'Structural modifications, contemporary elevation transformations, concealed MEP modernization, and warm interior fit-outs that renew existing buildings.',
    image: '/images/service-renovation.jpg',
    focalClass: 'object-center',
    imageAlt: 'Remodeled living room with fluted walnut cladding, travertine hearth, and bronze sliders',
    specs: ['Facade & Elevation Uplifts', 'Structural Re-engineering', 'Custom Joinery & MEP'],
    icon: Hammer,
  },
  {
    roman: 'III',
    plateCode: '03',
    title: 'Architectural & 3D Design',
    subtitle: 'Visualize Before Building',
    description:
      'Thoughtful spatial planning, photorealistic 3D exterior and interior visualizations, municipal submission sets, and transparent itemized BOQ costing.',
    image: '/images/service-design.jpg',
    focalClass: 'object-center',
    imageAlt: 'Architectural drafting studio desk with villa CAD plans, scale ruler, model, and material samples',
    specs: ['CDA, RDA & DHA Drawings', 'Photorealistic 3D Views', 'Structural & Itemized BOQ'],
    icon: DraftingCompass,
  },
] as const;

const DELIVERY_STEPS = [
  {
    roman: 'I.',
    title: 'Consultation & Feasibility',
    text: 'On-site plot review, orientation study, by-law guidance, and clear baseline cost projection.',
    icon: Compass,
  },
  {
    roman: 'II.',
    title: 'Spatial & 3D Architecture',
    text: 'Bespoke floor plans, 3D elevation modeling, and full structural & MEP shop drawings before groundwork.',
    icon: Ruler,
  },
  {
    roman: 'III.',
    title: 'Supervised Site Execution',
    text: 'Daily resident engineering oversight over steel tying, concrete pouring, curing, and finish carpentry.',
    icon: HardHat,
  },
  {
    roman: 'IV.',
    title: 'Testing & Final Handover',
    text: 'Pressure checks, electrical balancing, detailed snag resolution, and keys delivered on commitment.',
    icon: Layers,
  },
] as const;

export function HomePage() {
  const scopeRef = useRef<HTMLDivElement>(null);
  const [heroPlateIdx, setHeroPlateIdx] = useState(0);
  const [activeDisciplineIdx, setActiveDisciplineIdx] = useState(0);
  const [activeReviewIdx, setActiveReviewIdx] = useState(0);

  useGsapReveal(scopeRef);

  const projectsQuery = useAsyncQuery('home-featured-projects', (signal) =>
    fetchProjects({ featured: true, size: 6 }, signal)
  );

  const testimonialsQuery = useAsyncQuery('home-featured-testimonials', (signal) =>
    fetchTestimonials(undefined, signal)
  );

  const featuredProjects = projectsQuery.data?.content ?? [];
  const heroProject = featuredProjects[0] ?? null;
  const secondaryProjects = featuredProjects.slice(1, 5);

  const safeHeroPlateIdx = heroPlateIdx % HERO_ATELIER_PLATES.length;
  const activeHeroPlate = HERO_ATELIER_PLATES[safeHeroPlateIdx];

  useEffect(() => {
    const id = window.setInterval(() => {
      setHeroPlateIdx((i) => (i + 1) % HERO_ATELIER_PLATES.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, []);

  const reviews = testimonialsQuery.data ?? [];
  const safeReviewIdx = reviews.length > 0 ? activeReviewIdx % reviews.length : 0;
  const activeReview = reviews[safeReviewIdx] ?? null;
  const activeDiscipline = SERVICE_DISCIPLINES[activeDisciplineIdx];

  return (
    <div ref={scopeRef} className="overflow-x-clip">
      <PageMeta
        title="KHI Tameraat (PVT) LTD | Architecture, Engineering & Construction"
        description="Building Dreams, Creating Realities. KHI Tameraat delivers bespoke residential homes, commercial buildings, renovation, and 3D architectural design across Rawalpindi, Islamabad, Faisalabad, and Narowal."
        canonicalPath="/"
      />

      {/* ── ARTISTIC LOGO-CROWN & PITCHED-GABLE TRIPTYCH HERO (Fills 100vh above Marquee cleanly at 100% zoom) ── */}
      <section className="relative flex flex-col justify-between overflow-hidden border-b border-sand-border bg-brand-50 pt-2 pb-8 sm:pt-3 sm:pb-10 lg:min-h-[calc(100svh-7.55rem)] lg:pt-4 lg:pb-10">
        <HeroArchitecturalBackdrop />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-4 sm:px-6 lg:px-8">
          {/* Monumental Centered Architectural Crown Emblem — Anchored High in the Backdrop Pediment */}
          <div data-hero-stagger className="flex flex-col items-center pt-1 text-center lg:pt-2">
            <div className="flex w-full items-center justify-center gap-6 sm:gap-10">
              <span className="hidden h-px flex-1 bg-gradient-to-r from-transparent to-sand-border sm:block" />
              <div className="relative flex flex-col items-center">
                <img
                  src="/logo.png?v=2"
                  alt="KHI Tameraat Architectural Crest"
                  width={465}
                  height={271}
                  className="h-24 w-auto object-contain drop-shadow-xs sm:h-26 lg:h-[6.75rem]"
                />
              </div>
              <span className="hidden h-px flex-1 bg-gradient-to-l from-transparent to-sand-border sm:block" />
            </div>
            <p className="mt-2 text-[10.5px] font-semibold tracking-[0.26em] text-stone-600 uppercase sm:text-[11px]">
              Architects &middot; Structural Engineers &middot; Turnkey Builders
            </p>
            <span
              aria-hidden="true"
              className="mt-2.5 hidden h-5 w-px bg-gradient-to-b from-brand-700/60 to-transparent lg:block xl:h-7"
            />
          </div>

          {/* Symmetrical 3-Track Grid [1fr | auto | 1fr]: Moderate Portal Increase with Equal Margins */}
          <div className="mt-5 grid items-center gap-8 lg:mt-3 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-8 xl:gap-11">
            {/* Left Editorial Wing — Equal Width & Font Scale to Right Wing */}
            <div
              data-hero-stagger
              className="flex w-full flex-col justify-between lg:min-h-[244px] lg:max-w-[328px] lg:justify-self-start"
            >
              <div>
                <p className="text-[10.5px] font-semibold tracking-[0.22em] text-brand-700 uppercase sm:text-[11px]">
                  Since 2010 &middot; (PVT) LTD
                </p>
                <h1 className="mt-3 font-display text-[2.25rem] leading-[1.03] font-semibold tracking-tight text-stone-900 sm:text-[2.38rem] xl:text-[2.72rem]">
                  <span className="block xl:whitespace-nowrap">Building Dreams,</span>
                  <span className="block italic font-medium text-brand-700 xl:whitespace-nowrap">
                    Creating Realities.
                  </span>
                </h1>
              </div>

              <div className="mt-6 grid grid-cols-3 border-t border-sand-border pt-5 text-[11px] font-medium text-stone-600 sm:text-xs">
                <div className="pr-2 sm:pr-3">
                  <span className="block font-display text-[1.4rem] leading-tight font-bold text-stone-900 xl:text-[1.65rem]">
                    100+
                  </span>
                  <span className="mt-0.5 block">Completed Builds</span>
                </div>
                <div className="border-l border-sand-border px-2 sm:px-3">
                  <span className="block font-display text-[1.4rem] leading-tight font-bold text-brand-700 xl:text-[1.65rem]">
                    15+ <span className="text-sm italic font-medium">Yrs</span>
                  </span>
                  <span className="mt-0.5 block">Field Craft</span>
                </div>
                <div className="border-l border-sand-border pl-2 sm:pl-3">
                  <span className="block font-display text-[1.4rem] leading-tight font-bold text-stone-900 xl:text-[1.65rem]">
                    30+
                  </span>
                  <span className="mt-0.5 block">Engineers</span>
                </div>
              </div>
            </div>

            {/* Center Architectural Gable Aperture — Dead-Center with Equal Left/Right Margins */}
            <div data-hero-stagger className="relative flex justify-center">
              <div className="w-full max-w-[404px] drop-shadow-[0_24px_42px_rgba(24,32,25,0.16)] sm:w-[332px] xl:w-[404px]">
                <div className="clip-gable-portal relative h-[350px] w-full overflow-hidden bg-travertine sm:h-[392px] xl:h-[430px]">
                  {HERO_ATELIER_PLATES.map((plate, idx) => (
                    <img
                      key={plate.src}
                      src={plate.src}
                      alt={plate.alt}
                      className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ease-out ${idx === safeHeroPlateIdx ? 'scale-100 opacity-100' : 'scale-105 opacity-0'
                        }`}
                    />
                  ))}

                  {/* Subtle architectural inner hairline bevel */}
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    <polygon
                      points="1.6,11.1 50,1.6 98.4,11.1 98.4,98.4 1.6,98.4"
                      fill="none"
                      stroke="#FAF8F3"
                      strokeOpacity="0.4"
                      strokeWidth="1"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/76 via-brand-950/12 to-transparent" />

                  <div className="absolute right-5 bottom-4.5 left-5 text-white">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[10px] font-semibold tracking-[0.2em] text-brand-300 uppercase">
                        0{safeHeroPlateIdx + 1} &middot; {activeHeroPlate.tag}
                      </span>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Previous showcase frame"
                          onClick={() =>
                            setHeroPlateIdx(
                              (i) => (i - 1 + HERO_ATELIER_PLATES.length) % HERO_ATELIER_PLATES.length
                            )
                          }
                          className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white/85 transition hover:border-brand-300 hover:text-brand-300"
                        >
                          <ChevronLeft className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          aria-label="Next showcase frame"
                          onClick={() =>
                            setHeroPlateIdx((i) => (i + 1) % HERO_ATELIER_PLATES.length)
                          }
                          className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white/85 transition hover:border-brand-300 hover:text-brand-300"
                        >
                          <ChevronRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <p className="mt-1.5 truncate font-display text-base leading-snug italic text-stone-100 sm:text-[1.12rem]">
                      {activeHeroPlate.caption}
                    </p>

                    <div className="mt-2.5 flex items-center gap-1.5">
                      {HERO_ATELIER_PLATES.map((plate, idx) => (
                        <button
                          key={plate.tag}
                          type="button"
                          aria-label={`Show ${plate.tag}`}
                          onClick={() => setHeroPlateIdx(idx)}
                          className={`h-[2px] flex-1 rounded-full transition-all duration-300 ${idx === safeHeroPlateIdx
                            ? 'bg-brand-300'
                            : 'bg-white/25 hover:bg-white/55'
                            }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Editorial Wing — Exact Matched Display Scale, Width, and Outer-Edge Alignment */}
            <div
              data-hero-stagger
              className="flex w-full flex-col justify-between lg:min-h-[244px] lg:max-w-[328px] lg:justify-self-end"
            >
              <div>
                <p className="text-[10.5px] font-semibold tracking-[0.22em] text-brand-700 uppercase sm:text-[11px]">
                  Turnkey Practice
                </p>
                <p className="mt-3 font-display text-[2.25rem] leading-[1.03] font-semibold tracking-tight text-stone-900 sm:text-[2.38rem] xl:text-[2.72rem]">
                  <span className="block xl:whitespace-nowrap">Built to Endure,</span>
                  <span className="block italic font-medium text-brand-700 xl:whitespace-nowrap">
                    Delivered Turnkey.
                  </span>
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 border-t border-sand-border pt-5 text-[11px] font-medium text-stone-600 sm:text-xs">
                <Link to="/contact" className="group pr-2 xl:pr-3">
                  <span className="inline-flex items-center gap-1 font-display text-[1.2rem] leading-tight font-bold whitespace-nowrap text-stone-900 transition-colors group-hover:text-brand-700 xl:gap-1.5 xl:text-[1.5rem]">
                    Start a Project
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-brand-700 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                  <span className="mt-0.5 block">Private Consultation</span>
                </Link>
                <Link to="/services" className="group border-l border-sand-border pl-3 xl:pl-4">
                  <span className="inline-flex items-center gap-1 font-display text-[1.2rem] leading-tight font-bold italic whitespace-nowrap text-brand-700 transition-colors group-hover:text-brand-800 xl:gap-1.5 xl:text-[1.5rem]">
                    Our Services
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                  <span className="mt-0.5 block">Design to Handover</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── ARCHITECTURAL PROVENANCE MARQUEE ── */}
      <div className="overflow-hidden border-b border-white/10 bg-brand-950 py-3.5 text-stone-200">
        <div className="animate-marquee items-center gap-9">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex items-center gap-9">
              <span className="font-display text-base tracking-wide italic sm:text-lg">{item}</span>
              <span className="h-1.5 w-1.5 rotate-45 bg-brand-400" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>

      {/* ── INTERACTIVE RESIDENTIAL & COMMERCIAL 3D ARCHITECTURAL BUILD STAGE ── */}
      <Suspense
        fallback={
          <div className="flex min-h-[280vh] items-start justify-center border-b border-sand-border bg-brand-50 pt-36 text-sm text-stone-600 lg:min-h-[380vh]">
            Loading Interactive Architectural Scene...
          </div>
        }
      >
        <ArchitecturalBuildStage />
      </Suspense>

      {/* ── CENTERED ARCHITECTURAL MANIFESTO & THREE-PILLAR MONOGRAPH ── */}
      <section className="relative overflow-hidden bg-brand-50 py-20 sm:py-28">
        <PracticeManifestoBackdrop />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Monumental Centered Statement */}
          <div data-reveal className="mx-auto max-w-4xl text-center">
            <p className="inline-flex items-center gap-3 text-[10.5px] font-semibold tracking-[0.26em] text-brand-700 uppercase sm:text-[11px]">
              <span className="h-px w-6 bg-sand-border" aria-hidden="true" />
              About The Practice &middot; Since 2010
              <span className="h-px w-6 bg-sand-border" aria-hidden="true" />
            </p>
            <h2 className="mt-5 font-display text-[2.15rem] leading-[1.12] font-medium tracking-tight text-stone-900 sm:text-5xl lg:text-[3.35rem]">
              Every structure we shape honors the skyline around it and the{' '}
              <span className="italic text-brand-700">family within.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base">
              Guided by registered civil engineers and project directors at KHI Tameraat (PVT) LTD,
              architectural planning, disciplined civil execution, and turnkey interiors come
              together without compromise.
            </p>
          </div>

          {/* Open 3-Column Architectural Triad — Translucent Veils Over Blueprint Background */}
          <div
            data-reveal
            className="mt-16 grid divide-y divide-sand-border border-y border-sand-border bg-brand-50/45 backdrop-blur-[1.5px] md:grid-cols-3 md:divide-x md:divide-y-0"
          >
            {PRACTICE_PILLARS.map((pillar) => (
              <div
                key={pillar.numeral}
                className="group relative flex flex-col justify-between py-8 transition-colors duration-300 md:px-9 md:py-11"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-3xl italic font-medium text-brand-700">
                      {pillar.numeral}
                    </span>
                    <span className="text-[10px] font-semibold tracking-[0.22em] text-stone-400 uppercase transition-colors group-hover:text-brand-700">
                      {pillar.discipline}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight text-stone-900 transition-transform duration-300 group-hover:translate-x-1 sm:text-[1.75rem]">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-stone-600">
                    {pillar.description}
                  </p>
                </div>

                {/* Delicate bottom architectural gauge gliding in on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-brand-700 transition-transform duration-300 group-hover:scale-x-100"
                />
              </div>
            ))}
          </div>

          {/* Centered Architectural Plumb Line & Leadership Link */}
          <div data-reveal className="mt-10 flex flex-col items-center text-center">
            <span
              aria-hidden="true"
              className="mb-5 h-8 w-px bg-gradient-to-b from-sand-border to-brand-700/60"
            />
            <Link
              to="/team"
              className="group relative inline-flex items-center gap-2.5 pb-1 font-display text-2xl font-medium italic tracking-tight text-stone-900 transition-colors hover:text-brand-700 sm:text-[1.65rem]"
            >
              <span>Meet Our Leadership &amp; Engineers</span>
              <ArrowUpRight className="h-4 w-4 text-brand-700 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-px origin-center scale-x-0 bg-brand-700/80 transition-transform duration-300 group-hover:scale-x-100"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* ── INTERACTIVE ARCHITECTURAL MONOGRAPH SERVICES ── */}
      <section className="relative overflow-hidden border-y border-sand-border bg-travertine py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className="flex flex-col justify-between gap-4 border-b border-sand-border pb-5 sm:flex-row sm:items-end"
            data-reveal
          >
            <div>
              <p className="inline-flex items-center gap-2.5 text-[10.5px] font-semibold tracking-[0.24em] text-brand-700 uppercase sm:text-[11px]">
                <span className="h-1.5 w-1.5 rotate-45 bg-brand-700" aria-hidden="true" />
                Architectural Disciplines
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl lg:text-[2.6rem]">
                Craft, Design &amp;{' '}
                <span className="italic font-medium text-brand-700">Turnkey Delivery.</span>
              </h2>
            </div>

            <Link
              to="/services"
              className="group relative inline-flex items-center gap-2 self-start pb-1 font-display text-xl font-medium italic tracking-tight text-stone-900 transition-colors hover:text-brand-700 sm:self-auto"
            >
              <span>Full Service Portfolio</span>
              <ArrowUpRight className="h-4 w-4 text-brand-700 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-brand-700/80 transition-transform duration-300 group-hover:scale-x-100"
              />
            </Link>
          </div>

          <div className="mt-8 grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Compact Architectural Stack — Switches Smoothly on Hover */}
            <div className="flex flex-col justify-between lg:col-span-6" data-reveal>
              <div className="border-t border-sand-border">
                {SERVICE_DISCIPLINES.map((service, idx) => {
                  const Icon = service.icon;
                  const isActive = idx === activeDisciplineIdx;
                  return (
                    <button
                      key={service.title}
                      type="button"
                      onMouseEnter={() => setActiveDisciplineIdx(idx)}
                      onFocus={() => setActiveDisciplineIdx(idx)}
                      onClick={() => setActiveDisciplineIdx(idx)}
                      aria-expanded={isActive}
                      className={`group relative w-full cursor-pointer border-b border-sand-border py-4 text-left transition-colors duration-300 sm:py-5 ${
                        isActive
                          ? 'bg-brand-50/90 px-4 sm:px-5'
                          : 'px-1 hover:bg-brand-50/45 hover:px-4'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute inset-y-0 left-0 w-[3px] bg-brand-700 transition-transform duration-300 ${
                          isActive ? 'scale-y-100' : 'scale-y-0'
                        }`}
                      />

                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`font-display text-xl italic transition-colors ${
                              isActive
                                ? 'text-brand-700'
                                : 'text-stone-400 group-hover:text-brand-700'
                            }`}
                          >
                            {service.roman}.
                          </span>
                          <span className="text-[10px] font-semibold tracking-[0.2em] text-stone-500 uppercase">
                            {service.subtitle}
                          </span>
                        </div>
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-colors duration-300 ${
                            isActive
                              ? 'text-brand-700'
                              : 'text-stone-400 group-hover:text-brand-700'
                          }`}
                        />
                      </div>

                      <h3
                        className={`mt-1.5 font-display text-2xl font-semibold tracking-tight transition-colors sm:text-[1.6rem] ${
                          isActive ? 'text-stone-900' : 'text-stone-700 group-hover:text-stone-900'
                        }`}
                      >
                        {service.title}
                      </h3>

                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-600 sm:text-[13px]">
                        {service.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Framed 4:3 Architectural Plate — Compact & Proportional */}
            <div className="lg:col-span-6" data-reveal>
              <div className="h-full border border-sand-border bg-brand-50 p-2 shadow-[0_20px_44px_-24px_rgba(24,32,25,0.22)] sm:p-2.5">
                <div className="relative flex h-[320px] flex-col justify-end overflow-hidden bg-brand-950 sm:h-[360px] lg:h-[385px]">
                  {SERVICE_DISCIPLINES.map((service, idx) => (
                    <img
                      key={service.plateCode}
                      src={service.image}
                      alt={service.imageAlt}
                      className={`absolute inset-0 h-full w-full object-cover ${service.focalClass} transition-all duration-700 ease-out ${
                        idx === activeDisciplineIdx
                          ? 'scale-100 opacity-100'
                          : 'pointer-events-none scale-105 opacity-0'
                      }`}
                    />
                  ))}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/25 to-transparent" />

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3.5 left-3.5 h-3 w-3 border-t border-l border-white/55"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3.5 right-3.5 h-3 w-3 border-t border-r border-white/55"
                  />

                  <div className="relative z-10 p-5 text-white sm:p-7">
                    <p className="text-[10px] font-semibold tracking-[0.22em] text-brand-300 uppercase">
                      {activeDiscipline.plateCode} &middot; {activeDiscipline.subtitle}
                    </p>
                    <div className="mt-1 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                      <h3 className="font-display text-2xl font-semibold text-white sm:text-3xl">
                        {activeDiscipline.title}
                      </h3>

                      <Link
                        to="/contact"
                        className="group inline-flex shrink-0 items-center gap-1.5 border-b border-brand-300/80 pb-0.5 font-display text-lg italic text-white transition-colors hover:border-brand-300 hover:text-brand-300"
                      >
                        <span>Request Scope Quote</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-brand-300 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/15 pt-2.5 text-[11px] font-medium text-stone-200">
                      {activeDiscipline.specs.map((spec) => (
                        <span key={spec} className="inline-flex items-center gap-1.5">
                          <span
                            className="h-1 w-1 rotate-45 bg-brand-400"
                            aria-hidden="true"
                          />
                          <span>{spec}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SELECTED PORTFOLIO EXHIBITION ── */}
      <section className="bg-white py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-stone-200 pb-7 sm:flex-row sm:items-end" data-reveal>
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-brand-700 uppercase">
                Selected Works
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl lg:text-[2.7rem]">
                Built Landmarks Across Pakistan
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 border-b border-brand-700 pb-1 text-xs font-semibold tracking-widest text-brand-700 uppercase transition hover:text-brand-800"
            >
              View Complete Archive
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-12 space-y-10">
            {projectsQuery.loading && (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-96 animate-pulse rounded-3xl border border-sand-border bg-brand-50"
                  />
                ))}
              </div>
            )}

            {projectsQuery.error && (
              <StatusNotice
                variant="error"
                title="Portfolio unavailable right now"
                message={projectsQuery.error}
                onRetry={projectsQuery.retry}
              />
            )}

            {!projectsQuery.loading && !projectsQuery.error && featuredProjects.length === 0 && (
              <StatusNotice
                variant="empty"
                title="Portfolio loading shortly"
                message="Featured KHI Tameraat residences and institutional builds will appear here."
              />
            )}

            {!projectsQuery.loading && heroProject && (
              <>
                <ProjectCard project={heroProject} featuredLayout />
                {secondaryProjects.length > 0 && (
                  <div className="grid gap-8 md:grid-cols-2">
                    {secondaryProjects.map((project) => (
                      <ProjectCard key={project.id} project={project} />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* ── EARTHY TIMBER ARCHITECTURAL PROCESS CHAPTER ── */}
      <section className="bg-brand-950 py-16 text-stone-100 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="lg:sticky lg:top-24 lg:col-span-5" data-reveal>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-brand-400 uppercase">
                Methodology
              </p>
              <h2 className="mt-2.5 font-display text-3xl leading-[1.08] font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.7rem]">
                How Craft Turns Into{' '}
                <span className="italic text-brand-400">Architecture.</span>
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-stone-300 sm:text-base">
                Great builds feel effortless because every beam, elevation ratio, and material
                delivery is settled long before formwork rises. Our four-stage practice protects your
                schedule and investment.
              </p>
              <blockquote className="mt-8 border-l-2 border-brand-400 pl-5 font-display text-xl italic text-stone-200">
                &ldquo;Enduring architecture honors both the family inside and the land beneath
                it.&rdquo;
              </blockquote>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {DELIVERY_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.roman}
                    data-reveal
                    className="flex flex-col justify-between rounded-3xl border border-white/12 bg-brand-900/70 p-7 transition hover:border-brand-400/50"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-display text-3xl font-semibold italic text-brand-400">
                          {item.roman}
                        </span>
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-brand-300">
                          <Icon className="h-4 w-4" />
                        </span>
                      </div>
                      <h3 className="mt-6 font-display text-2xl font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-stone-300">{item.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── EDITORIAL CLIENT TESTIMONIALS STAGE ── */}
      {!testimonialsQuery.error && activeReview && (
        <section className="border-b border-sand-border bg-brand-50 py-16 sm:py-22">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4" data-reveal>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-brand-700 uppercase">
                  Client Perspectives
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-stone-900 sm:text-4xl lg:text-[2.7rem]">
                  Trusted by Homeowners
                </h2>
                <div className="mt-6 flex items-center gap-2 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-500" />
                  ))}
                  <span className="ml-2 text-xs font-semibold text-stone-700">
                    5.0 Client Rating
                  </span>
                </div>

                <div className="mt-8 flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Previous client review"
                    onClick={() =>
                      setActiveReviewIdx((i) => (i - 1 + reviews.length) % reviews.length)
                    }
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-800 transition hover:border-brand-700 hover:bg-brand-700 hover:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next client review"
                    onClick={() => setActiveReviewIdx((i) => (i + 1) % reviews.length)}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-800 transition hover:border-brand-700 hover:bg-brand-700 hover:text-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <Link
                    to="/testimonials"
                    className="ml-3 border-b border-stone-400 pb-0.5 text-xs font-semibold tracking-wider text-stone-700 uppercase hover:border-brand-700 hover:text-brand-700"
                  >
                    All {reviews.length} Stories
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-8" data-reveal>
                <div className="rounded-3xl border border-sand-border bg-white p-8 shadow-sm sm:p-12">
                  <Quote className="h-8 w-8 text-brand-700/40" />
                  <blockquote className="mt-4 font-display text-xl leading-snug font-medium italic text-stone-900 sm:text-2xl lg:text-[1.75rem]">
                    &ldquo;{activeReview.quote}&rdquo;
                  </blockquote>
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-stone-200/80 pt-6">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-700 font-display text-lg font-bold text-white">
                        {activeReview.clientName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-display text-xl font-bold text-stone-900">
                          {activeReview.clientName}
                        </p>
                        <p className="text-xs font-medium text-stone-500">
                          {activeReview.projectLabel ?? 'Verified Client'}
                          {activeReview.reviewDate ? ` · ${activeReview.reviewDate}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {reviews.map((rev, idx) => (
                        <button
                          key={rev.id}
                          type="button"
                          onClick={() => setActiveReviewIdx(idx)}
                          className={`rounded-full px-3 py-1 text-xs font-medium transition ${idx === safeReviewIdx
                            ? 'bg-brand-700 text-white'
                            : 'bg-travertine text-stone-600 hover:bg-stone-300'
                            }`}
                        >
                          {rev.clientName.split(' ').slice(-1)[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── SCULPTURAL SPLIT CLOSING COMMISSION ATELIER ── */}
      <section className="bg-brand-50 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            data-reveal
            className="grid overflow-hidden rounded-3xl border border-sand-border bg-brand-900 text-white shadow-2xl lg:grid-cols-12"
          >
            <div className="relative min-h-[260px] overflow-hidden lg:col-span-5">
              <img
                src={
                  heroProject?.coverImage
                    ? mediaUrl(heroProject.coverImage.url)
                    : '/images/homepageimage.jpg'
                }
                alt={heroProject?.title ?? 'KHI Tameraat completed architectural residence'}
                data-reveal-photo
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-brand-950/20" />
            </div>

            <div className="flex flex-col justify-between p-8 sm:p-11 lg:col-span-7 lg:p-12">
              <div>
                <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-brand-300 uppercase">
                  <MapPin className="h-3.5 w-3.5" />
                  Office # 431, Block D, Satellite Town, Rawalpindi
                </p>
                <h2 className="mt-3 font-display text-3xl leading-[1.08] font-semibold text-white sm:text-4xl lg:text-[2.65rem]">
                  Ready to shape your residence or commercial landmark?
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone-200 sm:text-base">
                  Book a consultation with our senior engineers for architectural planning, grey
                  structure schedules, and turnkey build proposals tailored to your plot.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 text-xs font-semibold tracking-widest text-brand-950 uppercase transition hover:bg-brand-100"
                >
                  Schedule Consultation
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="tel:+923121955286"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-4 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-white/20"
                >
                  <Phone className="h-4 w-4" />
                  +92 312 1955286
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
