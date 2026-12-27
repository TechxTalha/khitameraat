import {
  ArrowUpRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  DraftingCompass,
  Hammer,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClientTestimonialsSection } from '../components/ClientTestimonialsSection';
import { ClosingConsultationSection } from '../components/ClosingConsultationSection';
import { EngineeringMethodologySection } from '../components/EngineeringMethodologySection';
import { EngineeringProjectShowcase } from '../components/EngineeringProjectShowcase';
import { HeroArchitecturalBackdrop } from '../components/HeroArchitecturalBackdrop';
import { HomeConsultationPopup } from '../components/HomeConsultationPopup';
import { PageMeta } from '../components/PageMeta';
import { PartnerBrandsMarqueeSection } from '../components/PartnerBrandsMarqueeSection';
import { PracticeManifestoBackdrop } from '../components/PracticeManifestoBackdrop';
import { StatusNotice } from '../components/StatusNotice';
import { fetchBrands, fetchProjects, fetchTestimonials } from '../lib/api';
import { selectHomepageTestimonials } from '../lib/testimonials';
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
      'Itemized BOQ transparency, seasoned joinery finishes, and committed schedules all across Punjab.',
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

export function HomePage() {
  const scopeRef = useRef<HTMLDivElement>(null);
  const [heroPlateIdx, setHeroPlateIdx] = useState(0);
  const [activeDisciplineIdx, setActiveDisciplineIdx] = useState(0);

  useGsapReveal(scopeRef);

  const projectsQuery = useAsyncQuery('home-featured-projects', (signal) =>
    fetchProjects({ featured: true, size: 6 }, signal)
  );

  const testimonialsQuery = useAsyncQuery('home-featured-testimonials', (signal) =>
    fetchTestimonials(undefined, signal)
  );

  const brandsQuery = useAsyncQuery('home-partner-brands', (signal) => fetchBrands(signal));

  const featuredProjects = projectsQuery.data?.content ?? [];
  const brands = brandsQuery.data ?? [];

  const safeHeroPlateIdx = heroPlateIdx % HERO_ATELIER_PLATES.length;
  const activeHeroPlate = HERO_ATELIER_PLATES[safeHeroPlateIdx];

  useEffect(() => {
    const id = window.setInterval(() => {
      setHeroPlateIdx((i) => (i + 1) % HERO_ATELIER_PLATES.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, []);

  const reviews = testimonialsQuery.data ?? [];
  const homepageReviews = selectHomepageTestimonials(reviews);
  const activeDiscipline = SERVICE_DISCIPLINES[activeDisciplineIdx];

  return (
    <div ref={scopeRef} className="overflow-x-clip">
      <PageMeta
        title="KHI Tameraat (PVT) LTD | Architecture, Engineering & Construction"
        description="Building Dreams, Creating Realities. KHI Tameraat delivers bespoke residential homes, commercial buildings, renovation, and 3D architectural design all across Punjab."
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
                  className="h-20 w-auto object-contain drop-shadow-xs sm:h-24 lg:h-24 xl:h-[6.75rem]"
                />
              </div>
              <span className="hidden h-px flex-1 bg-gradient-to-l from-transparent to-sand-border sm:block" />
            </div>
            <p className="mt-2 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[10px] font-semibold tracking-[0.2em] text-stone-600 uppercase sm:text-[11px] sm:tracking-[0.26em]">
              <span className="whitespace-nowrap">Architects</span>
              <span className="text-stone-400" aria-hidden="true">&middot;</span>
              <span className="whitespace-nowrap">Structural Engineers</span>
              <span className="hidden text-stone-400 sm:inline" aria-hidden="true">&middot;</span>
              <span className="whitespace-nowrap">Turnkey Builders</span>
            </p>
            <span
              aria-hidden="true"
              className="mt-2.5 hidden h-5 w-px bg-gradient-to-b from-brand-700/60 to-transparent lg:block xl:h-7"
            />
          </div>

          {/* Symmetrical 3-Track Grid on Desktop | Balanced 2-Column Editorial Split on Tablet */}
          <div className="mt-5 grid items-center gap-7 md:grid-cols-12 md:gap-x-8 md:gap-y-6 lg:mt-3 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-6 xl:gap-11">
            {/* Left Editorial Wing — Equal Width & Font Scale to Right Wing */}
            <div
              data-hero-stagger
              className="flex w-full flex-col justify-between md:col-span-6 md:col-start-1 md:row-start-1 lg:col-span-1 lg:col-start-auto lg:row-start-auto lg:min-h-[244px] lg:max-w-[328px] lg:justify-self-start"
            >
              <div>
                <p className="text-[10.5px] font-semibold tracking-[0.22em] text-brand-700 uppercase sm:text-[11px]">
                  Since 2010 &middot; (PVT) LTD
                </p>
                <h1 className="mt-2.5 font-display text-[2.15rem] leading-[1.03] font-semibold tracking-tight text-stone-900 sm:mt-3 sm:text-[2.38rem] lg:text-[2.2rem] xl:text-[2.72rem]">
                  <span className="block xl:whitespace-nowrap">Building Dreams,</span>
                  <span className="block italic font-medium text-brand-700 xl:whitespace-nowrap">
                    Creating Realities.
                  </span>
                </h1>
              </div>

              <div className="mt-5 grid grid-cols-3 border-t border-sand-border pt-4 text-[11px] font-medium text-stone-600 sm:mt-6 sm:pt-5 sm:text-xs">
                <div className="pr-2 sm:pr-3">
                  <span className="block font-display text-[1.35rem] leading-tight font-bold text-stone-900 xl:text-[1.65rem]">
                    100+
                  </span>
                  <span className="mt-0.5 block">Completed Builds</span>
                </div>
                <div className="border-l border-sand-border px-2 sm:px-3">
                  <span className="block font-display text-[1.35rem] leading-tight font-bold text-brand-700 xl:text-[1.65rem]">
                    15+ <span className="text-sm italic font-medium">Yrs</span>
                  </span>
                  <span className="mt-0.5 block">Field Craft</span>
                </div>
                <div className="border-l border-sand-border pl-2 sm:pl-3">
                  <span className="block font-display text-[1.35rem] leading-tight font-bold text-stone-900 xl:text-[1.65rem]">
                    30+
                  </span>
                  <span className="mt-0.5 block">Engineers</span>
                </div>
              </div>
            </div>

            {/* Center Architectural Gable Aperture — Right Anchor on Tablet, Dead-Center on Desktop */}
            <div
              data-hero-stagger
              className="relative flex justify-center md:col-span-6 md:col-start-7 md:row-span-2 md:row-start-1 md:justify-end lg:col-span-1 lg:col-start-auto lg:row-span-1 lg:row-start-auto lg:justify-center"
            >
              <div className="w-full max-w-[332px] drop-shadow-[0_24px_42px_rgba(24,32,25,0.16)] lg:w-[300px] xl:w-[404px]">
                <div className="clip-gable-portal relative h-[300px] w-full overflow-hidden bg-travertine sm:h-[385px] lg:h-[344px] xl:h-[430px]">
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

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/78 via-brand-950/12 to-transparent" />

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
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-black/30 text-white/90 transition hover:border-brand-300 hover:text-brand-300 sm:h-6 sm:w-6"
                        >
                          <ChevronLeft className="h-3.5 w-3.5 sm:h-3 sm:w-3" />
                        </button>
                        <button
                          type="button"
                          aria-label="Next showcase frame"
                          onClick={() =>
                            setHeroPlateIdx((i) => (i + 1) % HERO_ATELIER_PLATES.length)
                          }
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-black/30 text-white/90 transition hover:border-brand-300 hover:text-brand-300 sm:h-6 sm:w-6"
                        >
                          <ChevronRight className="h-3.5 w-3.5 sm:h-3 sm:w-3" />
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
              className="flex w-full flex-col justify-between md:col-span-6 md:col-start-1 md:row-start-2 lg:col-span-1 lg:col-start-auto lg:row-start-auto lg:min-h-[244px] lg:max-w-[328px] lg:justify-self-end"
            >
              <div>
                <p className="text-[10.5px] font-semibold tracking-[0.22em] text-brand-700 uppercase sm:text-[11px]">
                  Turnkey Practice
                </p>
                <p className="mt-2.5 font-display text-[2.15rem] leading-[1.03] font-semibold tracking-tight text-stone-900 sm:mt-3 sm:text-[2.38rem] lg:text-[2.2rem] xl:text-[2.72rem]">
                  <span className="block xl:whitespace-nowrap">Built to Endure,</span>
                  <span className="block italic font-medium text-brand-700 xl:whitespace-nowrap">
                    Delivered Turnkey.
                  </span>
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 border-t border-sand-border pt-4 text-[11px] font-medium text-stone-600 sm:mt-6 sm:pt-5 sm:text-xs">
                <Link to="/consultation" className="group pr-2 xl:pr-3">
                  <span className="inline-flex items-center gap-1 font-display text-[1.12rem] leading-tight font-bold whitespace-nowrap text-stone-900 transition-colors group-hover:text-brand-700 sm:text-[1.2rem] lg:text-[1.1rem] xl:gap-1.5 xl:text-[1.5rem]">
                    Start a Project
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-brand-700 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                  <span className="mt-0.5 block">Private Consultation</span>
                </Link>
                <Link to="/services" className="group border-l border-sand-border pl-3 xl:pl-4">
                  <span className="inline-flex items-center gap-1 font-display text-[1.12rem] leading-tight font-bold italic whitespace-nowrap text-brand-700 transition-colors group-hover:text-brand-800 sm:text-[1.2rem] lg:text-[1.1rem] xl:gap-1.5 xl:text-[1.5rem]">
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
      <section className="relative overflow-hidden bg-brand-50 py-16 sm:py-24">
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

          {/* Open 3-Column Architectural Triad — Balanced Tablet & Desktop Proportions */}
          <div
            data-reveal
            className="mt-14 grid divide-y divide-sand-border border-y border-sand-border bg-brand-50/45 backdrop-blur-[1.5px] md:grid-cols-3 md:divide-x md:divide-y-0"
          >
            {PRACTICE_PILLARS.map((pillar) => (
              <div
                key={pillar.numeral}
                className="group relative flex flex-col justify-between py-7 transition-colors duration-300 md:px-5 md:py-9 lg:px-8 lg:py-11"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="shrink-0 font-display text-2xl italic font-medium text-brand-700 lg:text-3xl">
                      {pillar.numeral}
                    </span>
                    <span className="text-right text-[9.5px] font-semibold tracking-[0.18em] text-stone-500 uppercase transition-colors group-hover:text-brand-700 lg:text-[10px] lg:tracking-[0.22em]">
                      {pillar.discipline}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-stone-900 transition-transform duration-300 group-hover:translate-x-1 lg:mt-6 lg:text-2xl xl:text-[1.75rem]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-stone-600 lg:mt-3">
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

                      <p className="mt-1.5 text-xs leading-relaxed text-stone-600 sm:text-[13px]">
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
                <div className="relative flex h-[330px] flex-col justify-end overflow-hidden bg-brand-950 sm:h-[360px] lg:h-[385px]">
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

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/95 via-brand-950/50 to-transparent" />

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
                    <div className="mt-1 flex flex-col items-start justify-between gap-2.5 sm:flex-row sm:items-end sm:gap-3">
                      <h3 className="font-display text-2xl font-semibold text-white sm:text-3xl">
                        {activeDiscipline.title}
                      </h3>

                      <Link
                        to="/consultation"
                        className="group inline-flex shrink-0 self-start items-center gap-1.5 border-b border-brand-300/80 pb-0.5 font-display text-lg italic whitespace-nowrap text-white transition-colors hover:border-brand-300 hover:text-brand-300 sm:self-auto"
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

      {/* ── SELECTED PORTFOLIO EXHIBITION · CIVIL ENGINEERING DRAWING REGISTER ── */}
      <section className="bg-brand-50 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className="flex flex-col justify-between gap-4 border-b border-sand-border pb-6 sm:flex-row sm:items-end"
            data-reveal
          >
            <div>
              <p className="inline-flex items-center gap-2.5 text-[10.5px] font-semibold tracking-[0.24em] text-brand-700 uppercase sm:text-[11px]">
                <span className="h-1.5 w-1.5 rotate-45 bg-brand-700" aria-hidden="true" />
                Selected Works &middot; Engineering Dossier
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl lg:text-[2.65rem]">
                Built Landmarks{' '}
                <span className="italic font-medium text-brand-700">Across Punjab.</span>
              </h2>
            </div>

            <Link
              to="/projects"
              className="group relative inline-flex items-center gap-2 self-start pb-1 font-display text-xl font-medium italic tracking-tight text-stone-900 transition-colors hover:text-brand-700 sm:self-auto"
            >
              <span>View Complete Archive</span>
              <ArrowUpRight className="h-4 w-4 text-brand-700 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-brand-700/80 transition-transform duration-300 group-hover:scale-x-100"
              />
            </Link>
          </div>

          <div className="mt-10">
            {projectsQuery.loading && (
              <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
                <div className="h-[340px] animate-pulse bg-travertine/70 sm:h-[400px] lg:col-span-6 lg:h-[420px]" />
                <div className="h-72 animate-pulse bg-travertine/40 lg:col-span-6" />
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

            {!projectsQuery.loading && featuredProjects.length > 0 && (
              <EngineeringProjectShowcase projects={featuredProjects} />
            )}
          </div>
        </div>
      </section>

      {/* ── EARTHY TIMBER ARCHITECTURAL PROCESS CHAPTER ── */}
      <EngineeringMethodologySection />

      {/* ── EDITORIAL CLIENT TESTIMONIALS STAGE ── */}
      {!testimonialsQuery.error && homepageReviews.length > 0 && (
        <ClientTestimonialsSection
          reviews={homepageReviews}
          totalStoriesCount={reviews.length}
        />
      )}

      {/* ── COLLABORATING BRANDS MOVING STRIP (AUTO-HIDDEN WHEN EMPTY) ── */}
      {!brandsQuery.error && brands.length > 0 && <PartnerBrandsMarqueeSection brands={brands} />}

      {/* ── SCULPTURAL SPLIT CLOSING COMMISSION ATELIER ── */}
      <ClosingConsultationSection />

      {/* ── SCROLL-TRIGGERED FREE CIVIL CONSULTATION POPUP ── */}
      <HomeConsultationPopup />
    </div>
  );
}
