import { ArrowRight, ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GoogleReviewsSection } from '../components/GoogleReviewsSection';
import { PageHeaderBackdrop } from '../components/PageHeaderBackdrop';
import { PageMeta } from '../components/PageMeta';
import { StatusNotice } from '../components/StatusNotice';
import { fetchTestimonials } from '../lib/api';
import { useAsyncQuery } from '../lib/useAsyncQuery';

const SATISFACTION_STATS = [
  { value: '100%', label: 'Client Satisfaction' },
  { value: '5.0 / 5', label: 'Google Maps Rating' },
  { value: '23+', label: 'Verified Google Reviews' },
  { value: '100+', label: 'Projects Delivered' },
] as const;

export function TestimonialsPage() {
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const query = useAsyncQuery('all-testimonials', (signal) => fetchTestimonials(undefined, signal));
  const reviews = query.data ?? [];

  const safeIndex = reviews.length > 0 ? spotlightIndex % reviews.length : 0;
  const activeReview = reviews[safeIndex] ?? null;

  return (
    <div className="bg-brand-50">
      <PageMeta
        title="Client Testimonials"
        description="Read verified client reviews for KHI Tameraat residential construction, commercial plazas, and home renovations."
        canonicalPath="/testimonials"
      />

      {/* Sculptural Split Masthead */}
      <section className="relative overflow-hidden border-b border-sand-border bg-travertine py-14 sm:py-20">
        <PageHeaderBackdrop variant="testimonials" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.2em] text-brand-700 uppercase">
            Client Stories
          </p>
          <h1 className="mt-3 font-display text-4xl leading-[1.05] font-semibold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.35rem]">
            Trusted by Homeowners{' '}
            <span className="italic font-medium text-brand-700">&amp; Partners.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base">
            Direct reflections from families and institutional clients who commissioned homes,
            renovations, and complexes all across Punjab.
          </p>
        </div>
      </section>

      {/* Editorial Pull-Quote Exhibition Stage */}
      {!query.loading && activeReview && (
        <section className="border-b border-sand-border bg-white py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl border border-sand-border bg-brand-50 p-8 shadow-sm sm:p-14">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-sand-border bg-white px-4 py-1.5 text-xs font-semibold tracking-wider text-brand-700 uppercase">
                  <Quote className="h-3.5 w-3.5" />
                  Client Story {safeIndex + 1} of {reviews.length}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous testimonial"
                    onClick={() =>
                      setSpotlightIndex((i) => (i - 1 + reviews.length) % reviews.length)
                    }
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-800 transition hover:border-brand-700 hover:bg-brand-700 hover:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next testimonial"
                    onClick={() => setSpotlightIndex((i) => (i + 1) % reviews.length)}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-800 transition hover:border-brand-700 hover:bg-brand-700 hover:text-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-8 flex gap-1 text-amber-500">
                {Array.from({ length: activeReview.rating }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-amber-500" />
                ))}
              </div>

              <blockquote className="mt-5 font-display text-xl leading-snug font-medium italic text-stone-900 sm:text-2xl lg:text-[1.85rem]">
                &ldquo;{activeReview.quote}&rdquo;
              </blockquote>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-sand-border pt-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-700 font-display text-lg font-bold text-white">
                    {activeReview.clientName.charAt(0)}
                  </div>
                  <div>
                    <p className="font-display text-xl font-bold text-stone-900">
                      {activeReview.clientName}
                    </p>
                    <p className="text-xs font-medium text-stone-500">
                      {activeReview.projectLabel ?? 'Client Project'}
                      {activeReview.reviewDate ? ` · ${activeReview.reviewDate}` : ''}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Full Client Archive */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {query.loading && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-3xl border border-sand-border bg-white"
              />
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
            <div className="mb-9 border-b border-sand-border pb-4">
              <p className="text-xs font-semibold tracking-[0.2em] text-brand-700 uppercase">
                Verified Perspectives
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-stone-900 sm:text-4xl">
                What Our Clients Say
              </h2>
            </div>

            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-3xl border border-sand-border bg-white p-8 shadow-xs transition hover:border-brand-700/35 hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <Quote className="h-6 w-6 text-brand-700/50" />
                      <div className="flex gap-0.5 text-amber-500">
                        {Array.from({ length: item.rating }).map((_, idx) => (
                          <Star key={idx} className="h-3.5 w-3.5 fill-amber-500" />
                        ))}
                      </div>
                    </div>
                    <p className="mt-5 font-display text-xl leading-relaxed italic text-stone-800">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>

                  <div className="mt-7 flex items-center gap-3.5 border-t border-stone-100 pt-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-700 font-display text-sm font-bold text-white">
                      {item.clientName.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-stone-900">{item.clientName}</p>
                      <p className="text-xs text-stone-500">
                        {item.projectLabel ?? 'Client'}
                        {item.reviewDate ? ` · ${item.reviewDate}` : ''}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Verified Google Business Reviews (23 Reviews) */}
      <GoogleReviewsSection />

      {/* Metrics & Earthy Timber CTA */}
      <section className="border-t border-sand-border bg-white py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SATISFACTION_STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-3xl border border-sand-border bg-brand-50 p-7 text-center"
              >
                <p className="font-display text-4xl font-bold text-brand-700">{stat.value}</p>
                <p className="mt-1.5 text-xs font-semibold tracking-wider text-stone-600 uppercase">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-6 rounded-3xl bg-brand-950 p-9 text-white shadow-xl sm:flex-row sm:px-12 sm:py-11">
            <div>
              <h2 className="font-display text-3xl font-semibold sm:text-4xl">
                Ready to begin your own commission?
              </h2>
              <p className="mt-2 text-sm text-stone-300">
                Experience transparent budgeting and disciplined engineering with KHI Tameraat.
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-7 py-4 text-xs font-semibold tracking-widest text-brand-950 uppercase transition hover:bg-brand-100"
            >
              Get Started Today
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
