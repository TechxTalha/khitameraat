import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  DraftingCompass,
  Hammer,
  HardHat,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { useGsapReveal } from '../lib/useGsapReveal';

const DISCIPLINES = [
  {
    roman: 'I',
    title: 'Construction Services',
    subtitle: 'From Foundation to Finish',
    image: '/images/imagenexttoconstructioninservices.jpg',
    imageAlt: 'Residential and commercial construction by KHI Tameraat',
    summary:
      'Turnkey grey-structure and bespoke interior finishing covering excavation, RCC framing, MEP rough-ins, waterproofing, and fine architectural stonework.',
    deliverables: [
      'Custom Residential Houses & Villas (5 Marla to 2+ Kanal)',
      'Commercial Plazas, Mixed-Use & Institutional Complexes',
      'Grey Structure & Turnkey Material Contracts',
      'Resident Site Engineer & Cube Strength Testing',
    ],
    icon: Building2,
  },
  {
    roman: 'II',
    title: 'Renovation & Remodeling',
    subtitle: 'Transform Existing Spaces',
    image: '/images/imagenexttorennovationinservices.jpg',
    imageAlt: 'Residential renovation and interior remodeling showcase',
    summary:
      'Thoughtful structural reconfiguration, contemporary facade uplifts, concealed electrical and plumbing renewal, and custom joinery that elevates property longevity.',
    deliverables: [
      'Complete Home & Commercial Facade Transformations',
      'Structural Assessment & Load-Bearing Modifications',
      'Concealed Electrical, Plumbing & HVAC Upgrades',
      'Custom Ceilings, Millwork & Stone Flooring',
    ],
    icon: Hammer,
  },
  {
    roman: 'III',
    title: 'Architectural & 3D Design',
    subtitle: 'Visualize Before Building',
    image: '/images/imagenexttodesigninginservices.jpg',
    imageAlt: 'Photorealistic 3D architectural design by KHI Tameraat',
    summary:
      'Code-compliant planning, realistic 3D exterior and interior renderings, detailed steel and slab engineering, and itemized costing before breaking ground.',
    deliverables: [
      '2D Space Planning & CDA / RDA / DHA Submission Sets',
      'Photorealistic 3D Exterior & Interior Visualization',
      'Complete Structural Steel & Slab Detailing',
      'Itemized Bill of Quantities (BOQ) & Budgeting',
    ],
    icon: DraftingCompass,
  },
] as const;

const EXECUTION_PILLARS = [
  {
    roman: 'I.',
    title: 'Consultation & Site Study',
    description:
      'Plot orientation evaluation, soil and by-law guidance, functional brief definition, and transparent baseline costing.',
  },
  {
    roman: 'II.',
    title: 'Architecture & Engineering',
    description:
      'Working architectural layouts, structural steel schedules, and 3D exterior models refined prior to excavation.',
  },
  {
    roman: 'III.',
    title: 'Supervised Site Execution',
    description:
      'Dedicated engineers oversee reinforcement, concrete pours, curing, masonry, and finishing with regular progress reports.',
  },
  {
    roman: 'IV.',
    title: 'Quality Review & Handover',
    description:
      'Pressure testing, load balancing, detailed snag clearance, and keys handed over on schedule.',
  },
] as const;

const ASSURANCES = [
  {
    title: 'Material Integrity',
    text: 'Verified steel, Class-A brick and blockwork, branded wiring, and strictly proportioned concrete mixes.',
    icon: ShieldCheck,
  },
  {
    title: 'Schedule Discipline',
    text: 'Structured execution calendars coordinating civil contractors, MEP trades, and interior specialists.',
    icon: Clock,
  },
  {
    title: 'Resident Engineering',
    text: 'Qualified civil engineers present on-site so real workmanship mirrors approved structural drawings.',
    icon: HardHat,
  },
  {
    title: 'Lasting Craftsmanship',
    text: 'Modern architectural proportion balanced with natural cross-ventilation, light, and warm materiality.',
    icon: Sparkles,
  },
] as const;

export function ServicesPage() {
  const scopeRef = useRef<HTMLDivElement>(null);
  useGsapReveal(scopeRef);

  return (
    <div ref={scopeRef} className="bg-brand-50">
      <PageMeta
        title="Services"
        description="Explore KHI Tameraat services: residential and commercial construction, renovation and remodeling, and architectural 3D design all across Punjab."
        canonicalPath="/services"
      />

      {/* Sculptural Split Masthead */}
      <section className="border-b border-sand-border bg-travertine py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p
                data-hero-stagger
                className="text-xs font-semibold tracking-[0.2em] text-brand-700 uppercase"
              >
                Architectural &amp; Engineering Services
              </p>
              <h1
                data-hero-stagger
                className="mt-3 font-display text-4xl leading-[1.05] font-semibold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.35rem]"
              >
                Design, Engineer &amp;{' '}
                <span className="italic font-medium text-brand-700">Build</span> Under One Roof.
              </h1>
            </div>
            <p
              data-hero-stagger
              className="text-sm leading-relaxed text-stone-600 sm:text-base lg:col-span-4"
            >
              From first architectural sketches to turnkey key handover, our unified team aligns
              design integrity, structural rigor, and dependable delivery timelines.
            </p>
          </div>
        </div>
      </section>

      {/* Overlapping Architectural Monograph Showcases */}
      <section className="mx-auto max-w-7xl space-y-20 px-4 py-20 sm:px-6 lg:px-8">
        {DISCIPLINES.map((service, idx) => {
          const Icon = service.icon;
          const reverse = idx % 2 === 1;
          return (
            <div
              key={service.roman}
              data-reveal
              className="grid items-center gap-6 lg:grid-cols-12 lg:gap-0"
            >
              {/* Photographic Plate */}
              <div
                className={`relative overflow-hidden rounded-3xl border border-sand-border bg-travertine shadow-lg lg:col-span-7 ${
                  reverse ? 'lg:order-2' : ''
                }`}
              >
                <div className="aspect-[16/11] w-full overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.imageAlt}
                    data-reveal-photo
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-5 left-6 rounded-full bg-brand-50/92 px-4 py-1.5 font-display text-xl font-semibold italic text-brand-700 shadow-sm backdrop-blur-sm"
                >
                  {service.roman}.
                </span>
              </div>

              {/* Overlapping Floating Dossier Paper Card */}
              <div
                className={`relative z-10 rounded-3xl border border-sand-border bg-white p-8 shadow-xl sm:p-10 lg:col-span-6 ${
                  reverse ? 'lg:order-1 lg:-mr-14' : 'lg:-ml-14'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.2em] text-brand-700 uppercase">
                      {service.subtitle}
                    </p>
                    <h2 className="font-display text-3xl font-semibold text-stone-900">
                      {service.title}
                    </h2>
                  </div>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-stone-600 sm:text-base">
                  {service.summary}
                </p>

                <div className="mt-6 grid gap-2.5 border-t border-stone-200/80 pt-5 sm:grid-cols-2">
                  {service.deliverables.map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-2.5 text-xs font-medium text-stone-700 sm:text-sm"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-5 border-t border-stone-100 pt-6">
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 rounded-full bg-brand-700 px-6 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-800"
                  >
                    Request Scope Estimate
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/projects"
                    className="border-b border-stone-400 pb-0.5 text-xs font-semibold tracking-wider text-stone-700 uppercase transition hover:border-brand-700 hover:text-brand-700"
                  >
                    View Related Works
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Deep Earthy Timber Execution Chapter */}
      <section className="bg-brand-950 py-20 text-stone-100 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl" data-reveal>
            <p className="text-xs font-semibold tracking-[0.2em] text-brand-400 uppercase">
              Execution Process
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.65rem]">
              How Every Commission Unfolds
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {EXECUTION_PILLARS.map((item) => (
              <div
                key={item.roman}
                data-reveal
                className="rounded-3xl border border-white/12 bg-brand-900/70 p-7"
              >
                <span className="font-display text-4xl font-semibold italic text-brand-400">
                  {item.roman}
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-stone-300">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quality Commitments */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5" data-reveal>
            <p className="text-xs font-semibold tracking-[0.2em] text-brand-700 uppercase">
              Quality Commitments
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl lg:text-[2.65rem]">
              Why Families &amp; Developers Trust KHI Tameraat
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">
              Exceptional builds require close harmony between architectural vision, honest
              procurement, and experienced resident engineering on site every single day.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            {ASSURANCES.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  data-reveal
                  className="rounded-3xl border border-sand-border bg-white p-7 transition hover:border-brand-700/40 hover:shadow-md"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-semibold text-stone-900">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">{card.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
