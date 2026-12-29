import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface MethodologyStage {
  numeral: string;
  discipline: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  imagePosition: string;
  staggered?: boolean;
}

const METHODOLOGY_STAGES: MethodologyStage[] = [
  {
    numeral: '01',
    discipline: 'Site & Soil Study',
    title: 'Consultation & Feasibility',
    description:
      'On-site plot inspection, solar orientation analysis, municipal by-law guidance, and clear baseline costing before commitment.',
    image: '/images/service-survey.webp',
    alt: 'Level residential corner plot in Pakistan marked with chuna grid lines and an optical survey total station on tripod',
    imagePosition: '50% 50%',
  },
  {
    numeral: '02',
    discipline: 'Plans & Approvals',
    title: 'Spatial & 3D Architecture',
    description:
      'Tailored floor layouts, massing elevations, and coordinated structural and MEP drawings prepared prior to excavation.',
    image: '/images/service-design.webp',
    alt: 'Architectural drafting studio desk with elevation sheets, brass scale, structural plans, and travertine material samples',
    imagePosition: '50% 50%',
    staggered: true,
  },
  {
    numeral: '03',
    discipline: 'Resident Engineering',
    title: 'Supervised Site Execution',
    description:
      'Daily civil oversight governing 60-grade rebar tying, RCC pours, slab curing, kiln brick masonry, and finish trades.',
    image: '/images/service-construction.webp',
    alt: 'Multi-storey residential structure in reinforced concrete and kiln brick under active site supervision',
    imagePosition: '50% 50%',
  },
  {
    numeral: '04',
    discipline: 'Commissioning & Keys',
    title: 'Testing & Final Handover',
    description:
      'PPRC pressure checks, electrical load balancing, waterproofing verification, snag clearance, and key handover on commitment.',
    image: '/images/hero-residence.webp',
    alt: 'Completed 1-Kanal travertine clad Pakistani courtyard residence framed with warm cedar louvers and reflecting pool',
    imagePosition: '50% 42%',
    staggered: true,
  },
];

/** Staggered architectural photography showcase of KHI Tameraat's 4-stage turnkey build practice. */
export function EngineeringMethodologySection() {
  return (
    <section className="border-t border-white/10 bg-brand-950 py-14 text-white sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          data-reveal
          className="grid gap-8 pb-10 border-b border-white/12 lg:grid-cols-12 lg:items-end"
        >
          <div className="lg:col-span-7">
            <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-brand-400">
              Methodology
            </span>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl leading-[1.06]">
              How Craft Turns Into{' '}
              <span className="italic font-normal text-brand-400">Architecture.</span>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <blockquote className="border-l-2 border-brand-400/70 pl-5 font-display text-xl italic text-white/90 leading-relaxed">
              &ldquo;Enduring architecture honors both the family inside and the land beneath it.&rdquo;
            </blockquote>
            <p className="mt-3 pl-5 text-xs uppercase tracking-[0.18em] text-white/50">
              Four Disciplined Stages · Groundbreaking to Keys
            </p>
          </div>
        </div>

        <div
          data-reveal
          className="mt-14 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-4"
        >
          {METHODOLOGY_STAGES.map((stage) => (
            <article
              key={stage.numeral}
              tabIndex={0}
              className={`group focus:outline-none ${stage.staggered ? 'lg:mt-10' : ''}`}
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-brand-900">
                <img
                  src={stage.image}
                  alt={stage.alt}
                  loading="lazy"
                  style={{ objectPosition: stage.imagePosition }}
                  className="h-full w-full object-cover transition-all duration-700 ease-out grayscale-[35%] contrast-[1.03] brightness-[0.86] group-hover:grayscale-0 group-hover:brightness-100 group-hover:scale-[1.04] group-focus-visible:grayscale-0 group-focus-visible:brightness-100 group-focus-visible:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/65 via-transparent to-brand-950/40 transition-opacity duration-500 group-hover:opacity-60"
                />
                <span className="pointer-events-none absolute top-3.5 left-4 font-display text-3xl italic font-normal leading-none tracking-tight text-white/90 transition-colors duration-500 group-hover:text-brand-300 group-focus-visible:text-brand-300">
                  {stage.numeral}
                </span>
              </div>

              <div className="mt-5">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-400/90">
                  {stage.discipline}
                </span>
                <h3 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-white transition-colors duration-300 group-hover:text-brand-300 group-focus-visible:text-brand-300">
                  {stage.title}
                </h3>
                <div className="mt-3 h-px w-full bg-white/12 overflow-hidden">
                  <span className="block h-full w-8 bg-brand-400 transition-all duration-500 ease-out group-hover:w-full group-focus-visible:w-full" />
                </div>
                <p className="mt-3 text-sm leading-relaxed text-white/70 transition-colors duration-300 group-hover:text-white/90">
                  {stage.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div
          data-reveal
          className="mt-16 pt-8 border-t border-white/10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-xs uppercase tracking-[0.18em] text-white/50">
            Turnkey Civil Practice &middot; All Across Punjab
          </p>
          <Link
            to="/consultation"
            className="group/cta inline-flex items-center gap-2 font-display text-xl italic text-brand-300 transition-colors hover:text-white"
          >
            <span>Discuss Your Construction Timeline</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
