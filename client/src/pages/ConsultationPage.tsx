import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { FreeConsultationForm } from '../components/FreeConsultationForm';
import { PageHeaderBackdrop } from '../components/PageHeaderBackdrop';
import { PageMeta } from '../components/PageMeta';
import { trackSiteEvent } from '../lib/analytics';
import { CONSULTATION_PAGE_JSONLD } from '../lib/seo';
import { useGsapReveal } from '../lib/useGsapReveal';

const CONSULTATION_GUIDES = [
  {
    tag: '01 · Site Feasibility & By-Laws',
    title: 'Early Plot & Approval Guidance',
    detail:
      'Discuss plot dimensions, solar orientation, and CDA, RDA, DHA, or TMA setback rules before committing to design fees.',
  },
  {
    tag: '02 · Grey Structure & Turnkey Costs',
    title: 'Transparent Itemized Budgeting',
    detail:
      'Get realistic per-sq-ft ballpark estimates backed by 60-grade steel standards, Class-A kiln brick, and MEP schedules.',
  },
  {
    tag: '03 · Direct WhatsApp & Call Follow-Up',
    title: 'Personal Engineer Response',
    detail:
      'Once submitted, an experienced civil engineer calls or messages you directly on your +92 WhatsApp number.',
  },
] as const;

/**
 * Dedicated WhatsApp & Phone Free Consultation page mirroring ContactPage's layout while
 * submitting into the `CONSULTATION_POPUP` CRM pipeline with Punjab city & +92 validation.
 */
export function ConsultationPage() {
  const scopeRef = useRef<HTMLDivElement>(null);
  useGsapReveal(scopeRef);

  return (
    <div ref={scopeRef} className="overflow-x-clip bg-brand-50">
      <PageMeta
        title="Free Civil Consultation | WhatsApp & Phone"
        description="Request a free civil engineering consultation by WhatsApp or phone across Punjab with KHI Tameraat (PVT) LTD."
        canonicalPath="/consultation"
        ogImage="/images/consultation-brief.webp"
        ogImageAlt="Free civil engineering and residential plot consultation with KHI Tameraat"
        jsonLd={CONSULTATION_PAGE_JSONLD}
      />

      {/* Sculptural Split Masthead */}
      <section className="relative overflow-hidden border-b border-sand-border bg-travertine py-11 sm:py-15 lg:py-18">
        <PageHeaderBackdrop variant="contact" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-6 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-8">
              <p
                data-hero-stagger
                className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.14em] text-brand-700 uppercase sm:text-[11px] sm:tracking-[0.22em]"
              >
                <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-brand-700" aria-hidden="true" />
                Free Civil Consultation &middot; WhatsApp &amp; Phone
              </p>
              <h1
                data-hero-stagger
                className="mt-3 font-display text-4xl leading-[1.04] font-semibold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.35rem]"
              >
                Speak With Our{' '}
                <span className="italic font-medium text-brand-700">Civil Engineers.</span>
              </h1>
            </div>

            <div data-hero-stagger className="lg:col-span-4">
              <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
                Share your name, Punjab city, and WhatsApp or phone number—our civil engineers will
                guide your plot build, structure, and costs personally for free.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Hairline Direct Coordinates Ledger */}
      <section aria-label="Consultation desk coordinates" className="border-b border-sand-border bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-px border-x border-sand-border bg-sand-border sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-brand-700 uppercase">
                <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Phone &amp; WhatsApp Desk</span>
              </div>
              <div className="mt-2.5 space-y-0.5">
                <a
                  href="tel:+923121955286"
                  onClick={() =>
                    trackSiteEvent('CALL_CLICK', {
                      targetLabel: 'Consultation Phone Desk (+92 312 1955286)',
                    })
                  }
                  className="block font-display text-[1.12rem] font-semibold whitespace-nowrap text-stone-900 transition-colors hover:text-brand-700 xl:text-xl"
                >
                  +92 312 1955286
                </a>
                <a
                  href="tel:+923111144888"
                  onClick={() =>
                    trackSiteEvent('CALL_CLICK', {
                      targetLabel: 'Consultation Support Phone (+92 311 1144888)',
                    })
                  }
                  className="block text-xs font-medium whitespace-nowrap text-stone-500 transition-colors hover:text-brand-700"
                >
                  +92 311 1144888
                </a>
              </div>
            </div>

            <div className="bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-brand-700 uppercase">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Service Region</span>
              </div>
              <div className="mt-2.5 space-y-0.5">
                <p className="font-display text-[1.12rem] font-semibold text-stone-900 xl:text-xl">
                  All Across Punjab
                </p>
                <p className="text-xs text-stone-500">Twin Cities, Lahore &amp; 230+ Towns</p>
              </div>
            </div>

            <div className="bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-brand-700 uppercase">
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Consultation Hours</span>
              </div>
              <div className="mt-2.5 space-y-0.5">
                <p className="font-display text-[1.12rem] font-semibold whitespace-nowrap text-stone-900 xl:text-xl">
                  Mon &ndash; Sat &middot; 9 AM &ndash; 6 PM
                </p>
                <p className="text-xs text-stone-500">Satellite Town Head Office Desk</p>
              </div>
            </div>

            <div className="bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-brand-700 uppercase">
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Prefer Email Instead?</span>
              </div>
              <div className="mt-2.5 space-y-0.5">
                <Link
                  to="/contact"
                  className="group inline-flex items-center gap-1.5 font-display text-[1.12rem] font-semibold text-stone-900 transition-colors hover:text-brand-700 xl:text-xl"
                >
                  <span>Write to Studio Inbox</span>
                  <ArrowUpRight className="h-4 w-4 text-brand-700 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <p className="text-xs text-stone-500">Formal documents &amp; collaborations</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Equal 50/50 Consultation Workspace */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-13 lg:px-8 lg:py-14">
        <div className="grid items-stretch gap-7 lg:grid-cols-12 lg:gap-8">
          {/* Left Equal Wing (6 cols): WhatsApp / Phone Free Consultation Form */}
          <div className="flex flex-col border border-sand-border bg-white p-5 shadow-[0_22px_50px_-26px_rgba(24,32,25,0.16)] sm:p-7 lg:col-span-6 lg:p-8">
            <FreeConsultationForm variant="page" active headingId="page-consultation-title" />
          </div>

          {/* Right Equal Wing (6 cols): Dark Timber Engineering Advisory Brief */}
          <aside className="relative flex flex-col justify-between overflow-hidden border border-white/10 bg-brand-950 p-5 text-stone-100 shadow-[0_24px_54px_-24px_rgba(24,32,25,0.3)] sm:p-7 lg:col-span-6 lg:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden select-none"
            >
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'radial-gradient(ellipse 75% 60% at 85% 20%, rgba(142, 201, 63, 0.09) 0%, rgba(24, 32, 25, 0) 72%)',
                }}
              />
              <svg
                viewBox="0 0 360 280"
                fill="none"
                className="absolute -top-6 -right-8 h-56 w-56 opacity-[0.085]"
              >
                <circle cx="220" cy="120" r="92" stroke="#ADD86C" strokeWidth="1" strokeDasharray="4 6" />
                <circle cx="220" cy="120" r="52" stroke="#ADD86C" strokeWidth="1" />
                <line x1="220" y1="15" x2="220" y2="225" stroke="#DCE8D5" strokeWidth="1" />
                <line x1="115" y1="120" x2="325" y2="120" stroke="#DCE8D5" strokeWidth="1" />
              </svg>
            </div>

            <div className="relative z-10 flex flex-1 flex-col justify-between">
              <div>
                <div className="border-b border-white/12 pb-4">
                  <p className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-brand-400 uppercase">
                    <span className="h-1.5 w-1.5 rotate-45 bg-brand-400" aria-hidden="true" />
                    Direct Engineering Advisory &middot; Zero Commitment
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl leading-[1.08] font-semibold tracking-tight text-white sm:text-3xl">
                    Practical Guidance Before{' '}
                    <span className="italic font-normal text-brand-400">You Break Ground.</span>
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-300 sm:text-sm">
                    Whether planning a family residence, grey structure, commercial plaza, or
                    renovation, our engineers give straightforward site &amp; budget advice first.
                  </p>
                </div>

                <div className="mt-4 divide-y divide-white/12 border-b border-white/12">
                  {CONSULTATION_GUIDES.map((item) => (
                    <div key={item.tag} className="py-3.5 first:pt-1">
                      <span className="block text-[9.5px] font-semibold tracking-[0.18em] text-brand-300 uppercase">
                        {item.tag}
                      </span>
                      <p className="mt-1 font-display text-lg font-semibold text-white sm:text-xl">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-stone-300">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-white/12 pt-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span className="block text-[10px] font-semibold tracking-[0.2em] text-brand-400 uppercase">
                      Message Instantly on WhatsApp
                    </span>
                    <div className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <a
                        href="tel:+923121955286"
                        onClick={() =>
                          trackSiteEvent('CALL_CLICK', {
                            targetLabel: 'Consultation Direct Call (+92 312 1955286)',
                          })
                        }
                        className="font-display text-xl font-semibold whitespace-nowrap text-white transition-colors hover:text-brand-300 sm:text-2xl"
                      >
                        +92 312 1955286
                      </a>
                      <a
                        href="tel:+923111144888"
                        onClick={() =>
                          trackSiteEvent('CALL_CLICK', {
                            targetLabel: 'Consultation Support Call (+92 311 1144888)',
                          })
                        }
                        className="text-xs font-medium whitespace-nowrap text-stone-300 transition-colors hover:text-brand-300"
                      >
                        +92 311 1144888
                      </a>
                    </div>
                  </div>

                  <a
                    href="https://wa.me/923121955286"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackSiteEvent('WHATSAPP_CLICK', {
                        targetLabel: 'Consultation Page · Primary WhatsApp (+92 312 1955286)',
                      })
                    }
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-sm bg-brand-700 px-5 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:bg-brand-600"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Open WhatsApp Chat</span>
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Consultation Brief Visual Bridge Into Dark Footer */}
      <section
        data-reveal
        className="border-t border-sand-border bg-travertine/65 py-14 sm:py-16 lg:py-18"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-9 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <div className="border border-sand-border bg-white p-2 shadow-[0_20px_46px_-24px_rgba(24,32,25,0.2)] sm:p-2.5">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-brand-950">
                  <img
                    src="/images/consultation-brief.webp"
                    alt="Forest-olive architectural consultation brief folio with CAD floor plans and brass pen"
                    loading="lazy"
                    className="h-full w-full object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/65 via-transparent to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3.5 left-3.5 h-3 w-3 border-t border-l border-white/60"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3.5 right-3.5 h-3 w-3 border-t border-r border-white/60"
                  />
                  <div className="pointer-events-none absolute inset-x-4 bottom-3.5 text-white">
                    <span className="text-[10px] font-semibold tracking-[0.2em] text-brand-300 uppercase">
                      Advisory Desk &middot; All Across Punjab
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] text-brand-700 uppercase">
                <span className="h-1.5 w-1.5 rotate-45 bg-brand-700" aria-hidden="true" />
                Built Across Punjab Since 2010
              </p>
              <h2 className="mt-2.5 font-display text-3xl leading-[1.08] font-semibold tracking-tight text-stone-900 sm:text-4xl lg:text-[2.6rem]">
                Review Completed Builds{' '}
                <span className="italic font-medium text-brand-700">Across Punjab.</span>
              </h2>
              <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-[15.5px]">
                Inspect delivered residences, commercial plazas, and our turnkey construction workflow
                before speaking with our civil engineers—or write to our studio inbox for detailed
                tender files.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-6">
                <Link
                  to="/projects"
                  className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm bg-brand-950 px-6 py-3.5 text-xs font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:bg-brand-800"
                >
                  <span>Inspect Built Portfolio</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-brand-300 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link
                  to="/contact"
                  className="group inline-flex items-center gap-1.5 border-b border-stone-400 pb-0.5 font-display text-lg italic whitespace-nowrap text-stone-900 transition-colors hover:border-brand-700 hover:text-brand-700"
                >
                  <span>Send an Email Inquiry Instead</span>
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
