import { ArrowRight, Building2, CheckCircle2, Compass, Hammer } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { useGsapReveal } from '../lib/useGsapReveal';

const SERVICES = [
  {
    icon: Building2,
    title: 'Turnkey & Grey Structure Construction',
    description:
      'Complete structural engineering, material procurement, site supervision, and quality assurance for residential houses, apartments, and commercial plazas.',
    deliverables: [
      'Soil testing, foundation engineering & RCC framing',
      'Brick masonry, waterproofing & thermal insulation',
      'Electrical, plumbing (MEP) & HVAC rough-ins',
      'Transparent stage-wise billing and BOQ tracking',
    ],
  },
  {
    icon: Hammer,
    title: 'Renovation & Remodeling',
    description:
      'Modernize aging residences and workspaces with structural reinforcement, contemporary exterior elevation upgrades, and precision interior finishing.',
    deliverables: [
      'Home extensions & structural load modifications',
      'Kitchen remodeling & modern bathroom upgrades',
      'Commercial office & retail showroom fit-outs',
      'Damp-proofing, tiling, ceiling & lighting revamps',
    ],
  },
  {
    icon: Compass,
    title: 'Architectural & 3D Design',
    description:
      'Functional, climate-responsive space planning paired with realistic 3D elevation modeling so you validate every detail before breaking ground.',
    deliverables: [
      'By-law compliant CDA / RDA / society submission drawings',
      'Photorealistic 3D exterior & interior visualizations',
      'Structural, electrical & plumbing working drawings',
      'Landscape & outdoor courtyard planning',
    ],
  },
] as const;

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Consultation & Site Survey',
    detail: 'Assess plot dimensions, soil conditions, society by-laws, timeline, and budget targets.',
  },
  {
    step: '02',
    title: '2D Planning & 3D Elevation',
    detail: 'Iterate floor layouts, structural engineering drawings, and 3D exterior previews.',
  },
  {
    step: '03',
    title: 'Engineered Execution',
    detail: 'Dedicated site engineer supervision, quality material checks, and milestone updates.',
  },
  {
    step: '04',
    title: 'Finishing & Handover',
    detail: 'MEP commissioning, snag-list inspection, and clean turnkey key handover.',
  },
] as const;

export function ServicesPage() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(pageRef);

  return (
    <div ref={pageRef}>
      <PageMeta
        title="Services"
        description="Explore KHI Tameraat's residential & commercial construction, renovation, and 3D architectural design services."
        canonicalPath="/services"
      />

      <section className="bg-brand-950 py-18 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p
            data-hero-stagger
            className="font-display text-xs font-semibold tracking-widest text-brand-300 uppercase"
          >
            Our Capabilities
          </p>
          <h1 data-hero-stagger className="mt-3 font-display text-4xl font-bold sm:text-5xl">
            Construction, Renovation &amp; Design
          </h1>
          <p data-hero-stagger className="mt-4 max-w-2xl text-base text-stone-300 sm:text-lg">
            Integrated architectural planning and on-site civil execution tailored for residential
            and commercial developments across Pakistan.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-8 px-4 py-16 sm:px-6 lg:px-8">
        {SERVICES.map(({ icon: Icon, title, description, deliverables }, index) => (
          <article
            key={title}
            data-reveal
            className="grid gap-8 rounded-3xl border border-stone-200 bg-white p-8 shadow-sm lg:grid-cols-12 lg:p-10"
          >
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-3">
                <span className="rounded-xl bg-brand-100 p-3 text-brand-800">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="font-display text-xs font-bold tracking-widest text-brand-700 uppercase">
                  0{index + 1}
                </span>
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold text-stone-900">{title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
                {description}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7 lg:self-center">
              {deliverables.map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-2.5 rounded-xl border border-stone-100 bg-stone-50 p-4 text-sm text-stone-700"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </article>
        ))}
      </section>

      <section className="border-t border-stone-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-reveal className="max-w-2xl">
            <p className="font-display text-xs font-semibold tracking-widest text-brand-700 uppercase">
              How We Work
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-stone-900">
              4-Step Delivery Process
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                data-reveal
                className="rounded-2xl border border-stone-200 bg-stone-50 p-6"
              >
                <span className="font-display text-2xl font-extrabold text-brand-700">
                  {item.step}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-stone-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-brand-800 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-900"
            >
              Schedule a Project Consultation
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
