import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  DraftingCompass,
  Hammer,
  HardHat,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeaderBackdrop } from '../components/PageHeaderBackdrop';
import { PageMeta } from '../components/PageMeta';
import { SERVICES_PAGE_JSONLD } from '../lib/seo';
import { useGsapReveal } from '../lib/useGsapReveal';

const DISCIPLINES = [
  {
    id: 'construction',
    roman: 'I',
    plateCode: '01',
    title: 'Construction Services',
    subtitle: 'From Foundation to Finish',
    image: '/images/service-construction.webp',
    imageAlt:
      'Multi-storey RCC frame and red kiln brickwork construction site delivered by KHI Tameraat',
    summary:
      'Turnkey grey-structure engineering and bespoke interior finishing covering excavation, RCC framing, MEP rough-ins, waterproofing, and fine architectural stonework.',
    deliverables: [
      'Custom Residential Villas (5 Marla to 2+ Kanal)',
      'Commercial Plazas & Institutional Campuses',
      'Grey Structure & Turnkey Material Contracts',
      'Resident Site Engineer & Cube Strength Testing',
    ],
    icon: Building2,
  },
  {
    id: 'renovation',
    roman: 'II',
    plateCode: '02',
    title: 'Renovation & Remodeling',
    subtitle: 'Transform Existing Spaces',
    image: '/images/service-renovation.webp',
    imageAlt:
      'Remodeled living room with fluted walnut cladding, travertine hearth, and bronze sliders',
    summary:
      'Thoughtful structural reconfiguration, contemporary facade uplifts, concealed electrical and plumbing renewal, and custom joinery that elevates property longevity.',
    deliverables: [
      'Complete Home & Commercial Facade Uplifts',
      'Structural Assessment & Load Modifications',
      'Concealed Electrical, PPRC & HVAC Upgrades',
      'Custom Ceilings, Millwork & Stone Flooring',
    ],
    icon: Hammer,
  },
  {
    id: 'design',
    roman: 'III',
    plateCode: '03',
    title: 'Architectural & 3D Design',
    subtitle: 'Visualize Before Building',
    image: '/images/service-design.webp',
    imageAlt:
      'Architectural drafting studio desk with villa CAD plans, scale ruler, model, and material samples',
    summary:
      'Code-compliant planning, realistic 3D exterior and interior renderings, detailed steel and slab engineering, and itemized costing before breaking ground.',
    deliverables: [
      '2D Space Planning & CDA / RDA / DHA Approvals',
      'Photorealistic 3D Exterior & Interior Renders',
      'Complete Structural Steel & Slab Detailing',
      'Itemized Bill of Quantities (BOQ) & Costing',
    ],
    icon: DraftingCompass,
  },
] as const;

const EXECUTION_PILLARS = [
  {
    roman: '01',
    discipline: 'Soil & Survey',
    title: 'Consultation & Site Study',
    shortTitle: 'Site & Soil Study',
    storyHeading: 'Every lasting home begins by reading the land beneath it.',
    description:
      'Before a single trench opens, our engineers survey plot elevations, mark chuna grid lines, study solar orientation, and lock an honest itemized BOQ aligned with municipal by-laws.',
    image: '/images/service-survey.webp',
    imageAlt:
      'Level corner residential plot marked with chuna grid lines and an optical survey total station on tripod',
    imagePos: 'object-center',
    output: 'Optical Plot Survey & Baseline BOQ',
    checkpoint: 'Bearing Capacity & By-Law Verification',
  },
  {
    roman: '02',
    discipline: 'Drawings & 3D',
    title: 'Architecture & Engineering',
    shortTitle: 'Plans & 3D Massing',
    storyHeading: 'Space, light, and steel resolved long before formwork arrives.',
    description:
      'Architects and structural engineers coordinate floor plans, photorealistic 3D massing views, 60-grade rebar schedules, and concealed PPRC/electrical routing in unified submission sets.',
    image: '/images/execution-architecture.webp',
    imageAlt:
      'Architectural studio workstation displaying a 3D villa render alongside rolled CAD drawings, scale model, and limestone swatches',
    imagePos: 'object-center',
    output: 'CDA / RDA Sets & Structural Drawings',
    checkpoint: 'Client 3D Walkthrough & Material Lock',
  },
  {
    roman: '03',
    discipline: 'Grey Structure',
    title: 'Supervised Site Execution',
    shortTitle: 'Civil Execution',
    storyHeading: 'Daily resident engineering over steel, curing, and kiln brick.',
    description:
      'Resident civil engineers oversee every pour and masonry course on site—checking bar spacing, shuttering props, Class-A kiln brickwork, slump tests, and waterproof membrane curing.',
    image: '/images/service-construction.webp',
    imageAlt:
      'Two-storey Pakistani residential villa in reinforced concrete frame, steel props, and Class-A kiln brick walls',
    imagePos: 'object-center',
    output: 'Resident Engineer Daily Site Log',
    checkpoint: 'Cube Crushing & Slab Level Inspection',
  },
  {
    roman: '04',
    discipline: 'Handover',
    title: 'Quality Review & Handover',
    shortTitle: 'Testing & Keys',
    storyHeading: 'Pressure-tested systems and calm architectural living.',
    description:
      'PPRC pressure checks, electrical load balancing, facade finishes, joinery detailing, and a disciplined snag inspection ensure your keys are handed over personally on commitment.',
    image: '/images/execution-handover.webp',
    imageAlt:
      'Architect handing home keys and leather handover dossier to smiling homeowner on the travertine portico of a completed villa',
    imagePos: 'object-[50%_32%]',
    output: 'Snag Clearance & Final Keys Handover',
    checkpoint: 'MEP Pressure & Load Commissioning',
  },
] as const;

const ASSURANCES = [
  {
    roman: 'I.',
    tag: 'Specification',
    title: 'Material Integrity',
    text: 'Verified 60-grade steel, Class-A kiln brick, green PPRC pressure pipes, and natural stone tested and sampled before pouring.',
    standard: 'Certified Steel & Lab-Tested Mix',
    plateCaption: 'Verified site materials — Grade-60 steel, kiln brick, PPRC fittings & test cylinder',
    image: '/images/quality-materials.webp',
    imageAlt:
      'Construction materials bench showing Grade-60 deformed steel rebar, Class-A red kiln brick, green PPRC brass-valve fittings, concrete test cylinder, and honed travertine slab',
    imagePos: 'object-center',
    icon: ShieldCheck,
  },
  {
    roman: 'II.',
    tag: 'Delivery',
    title: 'Schedule Discipline',
    text: 'Synchronized multi-storey shuttering, rebar fabrication, and finishing schedules eliminate idle site weeks and keep handovers predictable.',
    standard: 'Milestone-Gated Site Calendar',
    plateCaption: 'Staged Class-A kiln brick pallets, steel props & aligned slab shuttering',
    image: '/images/quality-schedule.webp',
    imageAlt:
      'Organized Pakistani 1-Kanal residential construction site with neatly stacked kiln brick pallets, bundled steel, and aligned shuttering props',
    imagePos: 'object-center',
    icon: Clock,
  },
  {
    roman: 'III.',
    tag: 'Supervision',
    title: 'Resident Engineering',
    text: 'Qualified civil engineers remain stationed on site every day so steel ties, concrete cover, and masonry plumb match approved blueprints.',
    standard: 'Zero Deviation From Blueprints',
    plateCaption: 'Resident civil engineer inspecting 60-grade slab steel against shop drawings',
    image: '/images/quality-engineering.webp',
    imageAlt:
      'Pakistani civil engineer in hard hat and safety vest holding blueprints while checking 60-grade slab steel ties',
    imagePos: 'object-[50%_22%]',
    icon: HardHat,
  },
  {
    roman: 'IV.',
    tag: 'Craftsmanship',
    title: 'Lasting Craftsmanship',
    text: 'Honed travertine feature stone, seamless fluted walnut millwork, linear lighting coves, and passive daylight built to age gracefully.',
    standard: 'Climate-Responsive Detailing',
    plateCaption: 'Finished architectural interior in travertine cladding, walnut joinery & garden glass',
    image: '/images/quality-craftsmanship.webp',
    imageAlt:
      'Completed luxury interior showing travertine wall cladding, seamless fluted walnut cabinetry, cove lighting, and bronze glass opening onto green courtyard',
    imagePos: 'object-center',
    icon: Sparkles,
  },
] as const;

export function ServicesPage() {
  const scopeRef = useRef<HTMLDivElement>(null);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [activeAssuranceIdx, setActiveAssuranceIdx] = useState(0);

  useGsapReveal(scopeRef);

  const activeStage = EXECUTION_PILLARS[activeStageIdx];
  const activeAssurance = ASSURANCES[activeAssuranceIdx];

  return (
    <div ref={scopeRef} className="bg-brand-50">
      <PageMeta
        title="Services"
        description="Explore KHI Tameraat services: residential and commercial construction, renovation and remodeling, and architectural 3D design all across Punjab."
        canonicalPath="/services"
        ogImage="/images/service-design.webp"
        ogImageAlt="3D architectural design and turnkey construction planning by KHI Tameraat"
        jsonLd={SERVICES_PAGE_JSONLD}
      />

      {/* Sculptural Split Masthead With Subtle Drafting Blueprint Backdrop */}
      <section className="relative overflow-hidden border-b border-sand-border bg-travertine py-14 sm:py-20">
        <PageHeaderBackdrop variant="services" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-6 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-8">
              <p
                data-hero-stagger
                className="text-[11px] font-semibold tracking-[0.22em] text-brand-700 uppercase"
              >
                Architectural &amp; Engineering Services
              </p>
              <h1
                data-hero-stagger
                className="mt-3 font-display text-4xl leading-[1.04] font-semibold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.35rem]"
              >
                Design, Engineer &amp;{' '}
                <span className="italic font-medium text-brand-700">Build</span> Under One Roof.
              </h1>
            </div>
            <p
              data-hero-stagger
              className="text-sm leading-relaxed text-stone-600 sm:text-base lg:col-span-4"
            >
              From first architectural sketches to turnkey key handover, our unified practice aligns
              design integrity, structural rigor, and dependable delivery timelines.
            </p>
          </div>
        </div>
      </section>

      {/* Hairline Discipline Anchor Strip */}
      <nav aria-label="Service discipline sections" className="border-b border-sand-border bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {DISCIPLINES.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="group inline-flex items-baseline gap-2 py-1 text-left transition-colors"
              >
                <span className="font-display text-sm italic text-brand-700">{item.plateCode}.</span>
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-700 transition-colors group-hover:text-brand-800 sm:text-[11.5px]">
                  {item.title}
                </span>
              </a>
            ))}
          </div>

          <a
            href="#execution-process"
            className="hidden items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-500 transition-colors hover:text-brand-700 md:inline-flex"
          >
            <span>04-Stage Process</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-brand-700" />
          </a>
        </div>
      </nav>

      {/* Editorial Architectural Monograph Disciplines */}
      <section className="mx-auto max-w-7xl divide-y divide-sand-border px-4 sm:px-6 lg:px-8">
        {DISCIPLINES.map((service, idx) => {
          const Icon = service.icon;
          const reverse = idx % 2 === 1;
          return (
            <article
              id={service.id}
              key={service.roman}
              data-reveal
              className="scroll-mt-20 grid items-center gap-7 py-10 sm:py-13 lg:grid-cols-12 lg:gap-12 lg:py-15"
            >
              <div className={`lg:col-span-6 ${reverse ? 'lg:order-2' : ''}`}>
                <div className="border border-sand-border bg-white p-2 shadow-[0_20px_44px_-24px_rgba(24,32,25,0.2)]">
                  <div className="relative h-[260px] overflow-hidden bg-brand-950 sm:h-[315px] lg:h-[350px]">
                    <img
                      src={service.image}
                      alt={service.imageAlt}
                      data-reveal-photo
                      className="h-full w-full object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/65 via-transparent to-transparent" />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-3.5 left-3.5 h-3 w-3 border-t border-l border-white/60"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-3.5 right-3.5 h-3 w-3 border-t border-r border-white/60"
                    />
                    <div className="pointer-events-none absolute inset-x-4 bottom-3.5 flex items-center justify-between text-white sm:inset-x-5 sm:bottom-4">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-300">
                        Plate {service.roman} &middot; {service.plateCode}
                      </span>
                      <span className="font-display text-sm italic text-stone-200">
                        {service.subtitle}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className={`lg:col-span-6 ${reverse ? 'lg:order-1' : ''}`}>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-sand-border bg-white text-brand-700">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <div className="flex flex-wrap items-baseline gap-x-2.5">
                    <span className="font-display text-xl italic text-brand-700">
                      {service.roman}.
                    </span>
                    <span className="text-[11px] font-semibold tracking-[0.2em] text-stone-500 uppercase">
                      {service.subtitle}
                    </span>
                  </div>
                </div>

                <h2 className="mt-3.5 font-display text-3xl leading-[1.08] font-semibold tracking-tight text-stone-900 sm:text-4xl lg:text-[2.5rem]">
                  {service.title}
                </h2>

                <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-[15.5px]">
                  {service.summary}
                </p>

                <div className="mt-6 grid gap-x-6 gap-y-3 border-y border-sand-border py-5 sm:grid-cols-2">
                  {service.deliverables.map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-2.5 text-xs leading-snug font-medium text-stone-700 sm:text-[13px]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
                  <Link
                    to="/consultation"
                    className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm bg-brand-950 px-6 py-3 text-xs font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:bg-brand-800"
                  >
                    <span>Request Scope Estimate</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-brand-300 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                  <Link
                    to="/projects"
                    className="group inline-flex items-center gap-1.5 border-b border-stone-400 pb-0.5 font-display text-lg italic whitespace-nowrap text-stone-900 transition-colors hover:border-brand-700 hover:text-brand-700"
                  >
                    <span>View Related Works</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-brand-700 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* VISUAL STORY 1: Execution Process — Open Architectural Storyboard With Subtle Blueprint Backdrop */}
      <section
        id="execution-process"
        className="relative scroll-mt-20 overflow-hidden border-y border-white/10 bg-brand-950 py-14 text-stone-100 sm:py-18"
      >
        {/* Subtle Dull Architectural Elevation & Drafting Grid Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden select-none"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 75% 60% at 62% 45%, rgba(142, 201, 63, 0.085) 0%, rgba(24, 32, 25, 0) 72%)',
            }}
          />
          <svg
            viewBox="0 0 1600 720"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full opacity-[0.075]"
          >
            {/* Subtle structural grid lines */}
            <g stroke="#DCE8D5" strokeWidth="1">
              <line x1="0" y1="110" x2="1600" y2="110" strokeDasharray="4 10" />
              <line x1="0" y1="620" x2="1600" y2="620" />
              <line x1="180" y1="0" x2="180" y2="720" strokeDasharray="4 10" />
              <line x1="1420" y1="0" x2="1420" y2="720" strokeDasharray="4 10" />
            </g>
            {/* Right-side architectural section & elevation contours */}
            <g stroke="#ADD86C" strokeWidth="1.2">
              <rect x="920" y="130" width="460" height="490" />
              <path d="M880 265 L1150 95 L1420 265" />
              <line x1="920" y1="295" x2="1380" y2="295" />
              <line x1="920" y1="455" x2="1380" y2="455" />
              <line x1="1075" y1="130" x2="1075" y2="620" />
              <line x1="1225" y1="130" x2="1225" y2="620" />
              <circle cx="1150" cy="375" r="170" strokeDasharray="5 8" />
            </g>
            {/* Left subtle residential wing extension */}
            <g stroke="#DCE8D5" strokeWidth="1">
              <rect x="85" y="250" width="340" height="370" />
              <line x1="85" y1="380" x2="425" y2="380" />
              <line x1="85" y1="500" x2="425" y2="500" />
              <line x1="255" y1="250" x2="255" y2="620" strokeDasharray="3 7" />
            </g>
          </svg>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className="flex flex-col justify-between gap-4 border-b border-white/12 pb-6 sm:flex-row sm:items-end"
            data-reveal
          >
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.24em] text-brand-400 uppercase">
                <span className="h-1.5 w-1.5 rotate-45 bg-brand-400" aria-hidden="true" />
                Execution Chronicle &middot; Groundbreaking to Keys
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.55rem]">
                How Every Commission{' '}
                <span className="italic font-normal text-brand-400">Unfolds.</span>
              </h2>
            </div>

            <Link
              to="/consultation"
              className="group inline-flex shrink-0 items-center gap-2 self-start pb-0.5 font-display text-xl italic text-brand-300 transition-colors hover:text-white sm:self-auto"
            >
              <span>Discuss Your Build Timeline</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          {/* Unboxed Two-Column Editorial Stage */}
          <div
            data-reveal
            className="mt-9 grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12"
          >
            {/* Left Framed Photo Plate (Fills Full Height With Inline Stepping Arrows) */}
            <div className="flex flex-col lg:col-span-7">
              <div className="relative h-[260px] flex-1 overflow-hidden border border-white/15 bg-brand-900 sm:h-[330px] lg:h-auto lg:min-h-[385px]">
                {EXECUTION_PILLARS.map((stage, idx) => (
                  <img
                    key={stage.roman}
                    src={stage.image}
                    alt={stage.imageAlt}
                    className={`absolute inset-0 h-full w-full object-cover ${stage.imagePos} transition-all duration-700 ease-out ${
                      idx === activeStageIdx
                        ? 'scale-100 opacity-100'
                        : 'pointer-events-none scale-105 opacity-0'
                    }`}
                  />
                ))}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/85 via-brand-950/15 to-transparent" />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 left-4 h-3 w-3 border-t border-l border-white/55"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 right-4 h-3 w-3 border-t border-r border-white/55"
                />

                <div className="absolute inset-x-5 bottom-4 flex items-center justify-between gap-3 text-white">
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-brand-300">
                    {activeStage.roman} / 04 &middot; {activeStage.discipline}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Previous execution stage"
                      onClick={() =>
                        setActiveStageIdx(
                          (i) => (i - 1 + EXECUTION_PILLARS.length) % EXECUTION_PILLARS.length
                        )
                      }
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-brand-950/55 text-white backdrop-blur-xs transition hover:border-brand-300 hover:bg-brand-700"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next execution stage"
                      onClick={() => setActiveStageIdx((i) => (i + 1) % EXECUTION_PILLARS.length)}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-brand-950/55 text-white backdrop-blur-xs transition hover:border-brand-300 hover:bg-brand-700"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Open Narrative Typography (No Enclosing Box) */}
            <div className="flex flex-col justify-between py-1 lg:col-span-5">
              <div key={activeStage.roman} className="animate-review-fade">
                <span className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-brand-400">
                  <span className="h-1.5 w-1.5 rotate-45 bg-brand-400" aria-hidden="true" />
                  Stage {activeStage.roman} &middot; {activeStage.title}
                </span>

                <h3 className="mt-3.5 font-display text-2xl leading-[1.15] font-semibold text-white sm:text-3xl lg:text-[2.1rem]">
                  {activeStage.storyHeading}
                </h3>

                <p className="mt-4 text-sm leading-relaxed text-stone-300 sm:text-[15px]">
                  {activeStage.description}
                </p>
              </div>

              <dl className="mt-8 grid grid-cols-2 gap-5 border-t border-white/15 pt-6 text-xs sm:text-sm">
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
                    Client Deliverable
                  </dt>
                  <dd className="mt-1.5 font-medium leading-snug text-brand-300">
                    {activeStage.output}
                  </dd>
                </div>
                <div className="border-l border-white/12 pl-5">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
                    Site Verification
                  </dt>
                  <dd className="mt-1.5 font-medium leading-snug text-stone-200">
                    {activeStage.checkpoint}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Open Bottom Datum Tab Axis (Zero Boxed Cards) */}
          <div
            role="tablist"
            aria-label="Execution stages"
            data-reveal
            className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/14 sm:grid-cols-4 lg:gap-x-10"
          >
            {EXECUTION_PILLARS.map((stage, idx) => {
              const isActive = idx === activeStageIdx;
              return (
                <button
                  key={stage.roman}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveStageIdx(idx)}
                  onMouseEnter={() => setActiveStageIdx(idx)}
                  className="group relative flex cursor-pointer flex-col items-start pt-4 pb-2 text-left transition-opacity sm:pt-5 sm:pb-0"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-[2px] origin-left bg-brand-400 transition-transform duration-300 sm:-top-px sm:bottom-auto ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-60'
                    }`}
                  />
                  <div className="flex items-baseline gap-2.5">
                    <span
                      className={`font-display text-sm italic transition-colors ${
                        isActive ? 'text-brand-300' : 'text-stone-500 group-hover:text-brand-400'
                      }`}
                    >
                      {stage.roman}.
                    </span>
                    <span
                      className={`font-display text-lg font-semibold transition-colors sm:text-xl ${
                        isActive ? 'text-white' : 'text-stone-400 group-hover:text-stone-100'
                      }`}
                    >
                      {stage.shortTitle}
                    </span>
                  </div>
                  <span className="mt-0.5 block pl-6 text-[11px] uppercase tracking-[0.14em] text-stone-400">
                    {stage.discipline}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* VISUAL STORY 2: Quality Commitments — Full-Height Image Filling Left Column Cleanly */}
      <section className="border-t border-sand-border bg-travertine/60 py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            data-reveal
            className="flex flex-col justify-between gap-4 border-b border-sand-border pb-5 lg:flex-row lg:items-end"
          >
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] text-brand-700 uppercase">
                <span className="h-1.5 w-1.5 rotate-45 bg-brand-700" aria-hidden="true" />
                Quality Commitments &middot; Tactile Proof
              </p>
              <h2 className="mt-2 font-display text-3xl leading-[1.08] font-semibold tracking-tight text-stone-900 sm:text-4xl lg:text-[2.45rem]">
                Why Families &amp; Developers Trust{' '}
                <span className="italic font-medium text-brand-700">KHI Tameraat.</span>
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-sand-border pt-3 lg:border-t-0 lg:pt-0">
              <div>
                <span className="block font-display text-xl font-bold text-stone-900 sm:text-2xl">
                  60-Grade
                </span>
                <span className="block text-[11px] font-medium text-stone-600">
                  Verified Steel
                </span>
              </div>
              <div className="border-l border-sand-border pl-4">
                <span className="block font-display text-xl font-bold text-brand-700 sm:text-2xl">
                  100%
                </span>
                <span className="block text-[11px] font-medium text-stone-600">Itemized BOQ</span>
              </div>
              <div className="border-l border-sand-border pl-4">
                <span className="block font-display text-xl font-bold text-stone-900 sm:text-2xl">
                  Daily
                </span>
                <span className="block text-[11px] font-medium text-stone-600">
                  Site Engineer
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 grid items-stretch gap-7 lg:grid-cols-12 lg:gap-11">
            {/* Full-Height Framed Visual Evidence Plate Covering Left Column Completely */}
            <div className="flex flex-col lg:col-span-6" data-reveal>
              <div className="flex flex-1 flex-col border border-sand-border bg-white p-2 shadow-[0_22px_48px_-24px_rgba(24,32,25,0.2)] sm:p-2.5">
                <div className="relative h-[265px] flex-1 overflow-hidden bg-brand-950 sm:h-[330px] lg:h-auto lg:min-h-[450px]">
                  {ASSURANCES.map((item, idx) => (
                    <img
                      key={item.roman}
                      src={item.image}
                      alt={item.imageAlt}
                      className={`absolute inset-0 h-full w-full object-cover ${item.imagePos} transition-all duration-700 ease-out ${
                        idx === activeAssuranceIdx
                          ? 'scale-100 opacity-100'
                          : 'pointer-events-none scale-105 opacity-0'
                      }`}
                    />
                  ))}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/20 to-transparent" />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3.5 left-3.5 h-3 w-3 border-t border-l border-white/55"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3.5 right-3.5 h-3 w-3 border-t border-r border-white/55"
                  />

                  <div className="pointer-events-none absolute inset-x-5 bottom-4 text-white">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-300">
                      {activeAssurance.roman} &middot; {activeAssurance.tag} &middot;{' '}
                      {activeAssurance.standard}
                    </span>
                    <p className="mt-1 font-display text-base leading-snug italic text-stone-100 sm:text-lg">
                      {activeAssurance.plateCaption}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Interactive Commitment Chapters */}
            <div className="lg:col-span-6" data-reveal>
              <div className="divide-y divide-sand-border border-y border-sand-border">
                {ASSURANCES.map((card, idx) => {
                  const Icon = card.icon;
                  const isActive = idx === activeAssuranceIdx;
                  return (
                    <button
                      key={card.title}
                      type="button"
                      onClick={() => setActiveAssuranceIdx(idx)}
                      onMouseEnter={() => setActiveAssuranceIdx(idx)}
                      onFocus={() => setActiveAssuranceIdx(idx)}
                      aria-expanded={isActive}
                      className={`group relative w-full cursor-pointer py-3.5 text-left transition-colors duration-300 sm:py-4 ${
                        isActive
                          ? 'bg-white/90 px-4 sm:px-5'
                          : 'px-1 hover:bg-white/55 hover:px-4'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute inset-y-0 left-0 w-[3px] bg-brand-700 transition-transform duration-300 ${
                          isActive ? 'scale-y-100' : 'scale-y-0'
                        }`}
                      />

                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-baseline gap-2.5">
                          <span
                            className={`font-display text-xl italic transition-colors ${
                              isActive
                                ? 'text-brand-700'
                                : 'text-stone-400 group-hover:text-brand-700'
                            }`}
                          >
                            {card.roman}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-500">
                            {card.tag}
                          </span>
                        </div>
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-colors ${
                            isActive
                              ? 'text-brand-700'
                              : 'text-stone-400 group-hover:text-brand-700'
                          }`}
                        />
                      </div>

                      <h3
                        className={`mt-1 font-display text-xl font-semibold transition-colors sm:text-2xl ${
                          isActive ? 'text-stone-900' : 'text-stone-700 group-hover:text-stone-900'
                        }`}
                      >
                        {card.title}
                      </h3>

                      <p className="mt-1 text-xs leading-relaxed text-stone-600 sm:text-sm">
                        {card.text}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-6">
                <Link
                  to="/consultation"
                  className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm bg-brand-950 px-6 py-3 text-xs font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:bg-brand-800"
                >
                  <span>Schedule Plot Consultation</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-brand-300 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link
                  to="/projects"
                  className="group inline-flex items-center gap-1.5 border-b border-stone-400 pb-0.5 font-display text-lg italic text-stone-900 transition-colors hover:border-brand-700 hover:text-brand-700"
                >
                  <span>Inspect Completed Builds</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-brand-700 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
