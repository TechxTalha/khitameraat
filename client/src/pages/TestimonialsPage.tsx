import { ArrowLeft, ArrowRight, ArrowUpRight, Phone, Star } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { GoogleReviewsSection } from '../components/GoogleReviewsSection';
import { PageHeaderBackdrop } from '../components/PageHeaderBackdrop';
import { PageMeta } from '../components/PageMeta';
import { StatusNotice } from '../components/StatusNotice';
import { fetchTestimonials } from '../lib/api';
import { TESTIMONIALS_PAGE_JSONLD } from '../lib/seo';
import { useAsyncQuery } from '../lib/useAsyncQuery';
import { useGsapReveal } from '../lib/useGsapReveal';

const SATISFACTION_STATS = [
  { tag: 'Client Endorsements', value: '100%', label: 'Client Satisfaction' },
  { tag: 'Public Maps Profile', value: '5.0 / 5', label: 'Google Maps Rating' },
  { tag: 'Verified Record', value: '23+', label: 'Verified Google Reviews' },
  { tag: 'Delivered Portfolio', value: '100+', label: 'Projects Completed' },
] as const;

export function TestimonialsPage() {
  const scopeRef = useRef<HTMLDivElement>(null);
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  useGsapReveal(scopeRef);

  const query = useAsyncQuery('all-testimonials', (signal) => fetchTestimonials(undefined, signal));
  const reviews = query.data ?? [];

  const safeIndex = reviews.length > 0 ? spotlightIndex % reviews.length : 0;
  const activeReview = reviews[safeIndex] ?? null;
  const activeRating = Math.max(1, Math.min(5, activeReview?.rating || 5));

  return (
    <div ref={scopeRef} className="overflow-x-clip bg-brand-50">
      <PageMeta
        title="Client Testimonials"
        description="Read verified client reviews for KHI Tameraat residential construction, commercial plazas, and home renovations."
        canonicalPath="/testimonials"
        ogImage="/images/execution-handover.webp"
        ogImageAlt="Client handover and verified homeowner reviews for KHI Tameraat"
        jsonLd={TESTIMONIALS_PAGE_JSONLD}
      />

      {/* Sculptural Split Masthead */}
      <section className="relative overflow-hidden border-b border-sand-border bg-travertine py-12 sm:py-16 lg:py-20">
        <PageHeaderBackdrop variant="testimonials" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-6 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-8">
              <p
                data-hero-stagger
                className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.15em] text-brand-700 uppercase sm:text-[11px] sm:tracking-[0.22em]"
              >
                <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-brand-700" aria-hidden="true" />
                Client Stories &middot; Verified Perspectives
              </p>
              <h1
                data-hero-stagger
                className="mt-3 font-display text-4xl leading-[1.04] font-semibold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.35rem]"
              >
                Trusted by Homeowners{' '}
                <span className="italic font-medium text-brand-700">&amp; Partners.</span>
              </h1>
            </div>

            <div data-hero-stagger className="lg:col-span-4">
              <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
                Direct reflections from families and institutional clients who commissioned custom
                homes, renovations, and commercial builds all across Punjab.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Open Editorial Pull-Quote Exhibition Stage */}
      {!query.loading && activeReview && (
        <section className="border-b border-sand-border bg-white py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 border-b border-sand-border pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.22em] text-brand-700 uppercase">
                  <span className="h-1.5 w-1.5 rotate-45 bg-brand-700" aria-hidden="true" />
                  Client Dossier &middot; Spotlight Endorsement
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
                  Voices From Delivered Builds
                </h2>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <div className="flex items-center gap-0.5 text-brass-500" aria-label="Rated 5 out of 5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-brass-500" />
                  ))}
                </div>
                <span className="font-semibold tracking-[0.16em] text-stone-700 uppercase">
                  5.0 Client Record
                </span>
              </div>
            </div>

            <div className="grid gap-8 pt-10 lg:grid-cols-12 lg:gap-14 lg:pt-12">
              {/* Left Marginata: Attribution & Minimal Architectural Stepping Controls */}
              <div className="flex flex-col justify-between gap-8 lg:col-span-4">
                <div key={`client-${activeReview.id}`} className="animate-review-fade">
                  <span className="block text-[10px] font-semibold tracking-[0.22em] text-stone-400 uppercase">
                    Verified Homeowner &amp; Client
                  </span>
                  <div className="mt-3.5 border-l-2 border-brand-700 pl-5">
                    <p className="font-display text-[1.8rem] leading-tight font-semibold tracking-tight text-stone-900">
                      {activeReview.clientName}
                    </p>
                    <p className="mt-1.5 text-[11px] font-semibold tracking-[0.18em] text-brand-700 uppercase">
                      {activeReview.projectLabel ?? 'Client Commission'}
                    </p>
                    {activeReview.reviewDate && (
                      <p className="mt-1.5 text-xs text-stone-500">
                        Handed Over &middot; {activeReview.reviewDate}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Previous testimonial"
                      onClick={() =>
                        setSpotlightIndex((i) => (i - 1 + reviews.length) % reviews.length)
                      }
                      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-stone-400/70 text-stone-800 transition-colors hover:border-brand-700 hover:bg-brand-700 hover:text-white"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next testimonial"
                      onClick={() => setSpotlightIndex((i) => (i + 1) % reviews.length)}
                      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-stone-400/70 text-stone-800 transition-colors hover:border-brand-700 hover:bg-brand-700 hover:text-white"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  <span className="font-display text-base italic text-stone-500 tabular-nums">
                    {String(safeIndex + 1).padStart(2, '0')} / {String(reviews.length).padStart(2, '0')}
                  </span>
                </div>
              </div>

              {/* Right Stage: Monumental Italic Pull-Quote */}
              <div className="flex flex-col justify-between lg:col-span-8">
                <div className="flex items-start lg:min-h-[10rem]">
                  <blockquote
                    key={`quote-${activeReview.id}`}
                    className="animate-review-fade font-display text-[1.48rem] leading-[1.36] font-normal italic text-stone-900 sm:text-[1.9rem] lg:text-[2.2rem]"
                  >
                    &ldquo;{activeReview.quote}&rdquo;
                  </blockquote>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-sand-border pt-5">
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <span className="h-px w-6 shrink-0 bg-brass-500 sm:w-8" aria-hidden="true" />
                    <span className="text-[10px] font-semibold tracking-[0.14em] text-stone-500 uppercase sm:text-[11px] sm:tracking-[0.2em]">
                      Verified Turnkey Endorsement
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold tracking-[0.14em] text-stone-500 uppercase tabular-nums sm:text-[11px] sm:tracking-[0.18em]">
                    Rated {activeRating}.0 / 5.0 &middot; Quality &amp; Schedule Approved
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Full Client Monograph Archive */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        {query.loading && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-64 animate-pulse border border-sand-border bg-white" />
            ))}
          </div>
        )}

        {query.error && (
          <StatusNotice
            variant="error"
            title="Could not load testimonials"
            message={query.error}
            onRetry={query.retry}
          />
        )}

        {!query.loading && !query.error && reviews.length === 0 && (
          <StatusNotice
            variant="empty"
            title="No reviews published yet"
            message="Client testimonials will appear here once published."
          />
        )}

        {!query.loading && reviews.length > 0 && (
          <>
            <div className="mb-9 flex flex-col justify-between gap-3 border-b border-sand-border pb-5 sm:flex-row sm:items-end">
              <div>
                <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.22em] text-brand-700 uppercase">
                  <span className="h-1.5 w-1.5 rotate-45 bg-brand-700" aria-hidden="true" />
                  Client Ledger
                </p>
                <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
                  What Our Clients Say
                </h2>
              </div>
              <span className="text-xs font-medium text-stone-500">
                Select any card to spotlight above
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((item, idx) => {
                const isSelected = idx === safeIndex;
                return (
                  <article
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    onClick={() => setSpotlightIndex(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSpotlightIndex(idx);
                      }
                    }}
                    className={`group animate-review-fade relative flex cursor-pointer flex-col justify-between border bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-700/45 hover:shadow-[0_20px_42px_-24px_rgba(24,32,25,0.18)] sm:p-7 ${
                      isSelected ? 'border-brand-700 shadow-xs' : 'border-sand-border'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 border-b border-sand-border/80 pb-3.5">
                        <div className="flex items-center gap-0.5 text-brass-500" aria-label={`${item.rating} stars`}>
                          {Array.from({ length: Math.max(1, Math.min(5, item.rating || 5)) }).map(
                            (_, starIdx) => (
                              <Star key={starIdx} className="h-3.5 w-3.5 fill-brass-500" />
                            )
                          )}
                        </div>
                        <span className="text-[10px] font-semibold tracking-[0.16em] text-stone-500 uppercase">
                          {item.reviewDate ?? 'Verified'}
                        </span>
                      </div>

                      <p className="mt-4 font-display text-[1.16rem] leading-[1.48] italic text-stone-800 sm:mt-5 sm:text-[1.28rem]">
                        &ldquo;{item.quote}&rdquo;
                      </p>
                    </div>

                    <div className="mt-6 border-t border-sand-border/80 pt-4">
                      <div className="border-l-2 border-brand-700 pl-3.5">
                        <p className="font-display text-lg leading-snug font-semibold text-stone-900">
                          {item.clientName}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium tracking-wide text-stone-500">
                          {item.projectLabel ?? 'Client Commission'}
                        </p>
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-brand-700 transition-transform duration-300 ${
                        isSelected ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Verified Google Business Reviews (23 Reviews) */}
      <GoogleReviewsSection />

      {/* Dark Earthy Timber Client Track Record */}
      <section className="relative overflow-hidden border-t border-white/10 bg-brand-950 py-16 text-stone-100 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden select-none"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 72% 58% at 50% 42%, rgba(142, 201, 63, 0.08) 0%, rgba(24, 32, 25, 0) 72%)',
            }}
          />
          <svg
            viewBox="0 0 1600 540"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full opacity-[0.065]"
          >
            <g stroke="#DCE8D5" strokeWidth="1">
              <line x1="0" y1="90" x2="1600" y2="90" strokeDasharray="4 10" />
              <line x1="0" y1="450" x2="1600" y2="450" strokeDasharray="4 10" />
            </g>
            <g stroke="#ADD86C" strokeWidth="1.2">
              <rect x="420" y="120" width="760" height="300" />
              <circle cx="800" cy="270" r="185" strokeDasharray="5 8" />
            </g>
          </svg>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            data-reveal
            className="flex flex-col justify-between gap-4 border-b border-white/12 pb-6 sm:flex-row sm:items-end"
          >
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.24em] text-brand-400 uppercase">
                <span className="h-1.5 w-1.5 rotate-45 bg-brand-400" aria-hidden="true" />
                Client Track Record &middot; Since 2010
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.55rem]">
                Proven Across Homes{' '}
                <span className="italic font-normal text-brand-400">&amp; Campuses.</span>
              </h2>
            </div>

            <Link
              to="/projects"
              className="group inline-flex shrink-0 items-center gap-2 self-start pb-0.5 font-display text-xl italic text-brand-300 transition-colors hover:text-white sm:self-auto"
            >
              <span>Inspect Built Works</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <div
            data-reveal
            className="mt-10 grid gap-px border border-white/12 bg-white/12 sm:grid-cols-2 lg:grid-cols-4"
          >
            {SATISFACTION_STATS.map((stat) => (
              <div
                key={stat.label}
                className="bg-brand-950 p-7 transition-colors duration-300 hover:bg-brand-900/60"
              >
                <span className="block text-[10px] font-semibold tracking-[0.2em] text-brand-400 uppercase">
                  {stat.tag}
                </span>
                <p className="mt-4 font-display text-4xl font-semibold text-white tabular-nums sm:text-[2.6rem]">
                  {stat.value}
                </p>
                <p className="mt-1.5 text-xs font-medium tracking-wider text-stone-300 uppercase">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Architectural Commission Invitation Bridging Into Dark Footer */}
      <section
        data-reveal
        className="border-t border-sand-border bg-travertine/65 py-14 sm:py-16 lg:py-18"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-9 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] text-brand-700 uppercase">
                <span className="h-1.5 w-1.5 rotate-45 bg-brand-700" aria-hidden="true" />
                Begin Your Commission &middot; All Across Punjab
              </p>
              <h2 className="mt-2.5 font-display text-3xl leading-[1.08] font-semibold tracking-tight text-stone-900 sm:text-4xl lg:text-[2.6rem]">
                Ready to Shape Your{' '}
                <span className="italic font-medium text-brand-700">Own Build Story?</span>
              </h2>
              <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-stone-600 sm:text-[15.5px]">
                Experience itemized BOQ transparency, dedicated resident site engineers, and reliable
                key handover timelines with KHI Tameraat.
              </p>

              <div className="mt-7 grid max-w-xl grid-cols-3 border-t border-sand-border pt-5">
                <div className="pr-2 sm:pr-3">
                  <span className="block font-display text-base font-bold text-stone-900 sm:text-xl">
                    60-Grade
                  </span>
                  <span className="mt-0.5 block text-[10.5px] font-medium text-stone-600 sm:text-[11px]">
                    Verified Steel
                  </span>
                </div>
                <div className="border-l border-sand-border px-2 sm:px-4">
                  <span className="block font-display text-base font-bold text-brand-700 sm:text-xl">
                    100%
                  </span>
                  <span className="mt-0.5 block text-[10.5px] font-medium text-stone-600 sm:text-[11px]">
                    Itemized BOQ
                  </span>
                </div>
                <div className="border-l border-sand-border pl-2 sm:pl-4">
                  <span className="block font-display text-base font-bold whitespace-nowrap text-stone-900 sm:text-xl">
                    On-Time
                  </span>
                  <span className="mt-0.5 block text-[10.5px] font-medium text-stone-600 sm:text-[11px]">
                    Key Handover
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="border border-sand-border bg-white p-6 shadow-[0_18px_44px_-24px_rgba(24,32,25,0.16)] sm:p-7">
                <div className="flex items-start justify-between gap-4 border-b border-sand-border pb-4">
                  <div>
                    <span className="block text-[10px] font-semibold tracking-[0.2em] text-brand-700 uppercase">
                      Satellite Town Atelier
                    </span>
                    <p className="mt-1 font-display text-xl font-semibold text-stone-900">
                      Private Plot Consultation
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500">
                      Office # 431, Block D, Satellite Town, Rawalpindi
                    </p>
                  </div>
                  <span className="shrink-0 text-[10px] font-semibold tracking-[0.18em] text-stone-400 uppercase tabular-nums">
                    Mon &ndash; Sat
                  </span>
                </div>

                <Link
                  to="/consultation"
                  className="group mt-5 flex w-full items-center justify-between gap-3 rounded-sm bg-brand-950 px-5 py-3.5 text-xs font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:bg-brand-800"
                >
                  <span>Get Started Today</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-brand-300 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-1 text-xs">
                  <a
                    href="tel:+923121955286"
                    className="inline-flex items-center gap-1.5 font-medium whitespace-nowrap text-stone-700 transition-colors hover:text-brand-700"
                  >
                    <Phone className="h-3.5 w-3.5 text-brand-700" />
                    <span>+92 312 1955286</span>
                  </a>
                  <Link
                    to="/about"
                    className="group inline-flex items-center gap-1 border-b border-stone-400 pb-0.5 font-display text-[17px] italic whitespace-nowrap text-stone-900 transition-colors hover:border-brand-700 hover:text-brand-700"
                  >
                    <span>About Our Practice</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-brand-700 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
