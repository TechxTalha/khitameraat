import { ArrowUpRight, CheckCircle2, ChevronDown, ChevronUp, Star } from 'lucide-react';
import { useState } from 'react';
import { GOOGLE_BUSINESS_SUMMARY, GOOGLE_REVIEWS } from '../data/googleReviews';

const INITIAL_VISIBLE_WRITTEN = 9;

function GoogleMark({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.88Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3.01c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29V6.61H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.39l4.01-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.61l4.01 3.1c.95-2.84 3.6-4.95 6.72-4.95Z"
      />
    </svg>
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'K';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

/** Displays all 23 verified Google Business reviews cleanly on the Testimonials page. */
export function GoogleReviewsSection() {
  const [showAllWritten, setShowAllWritten] = useState(false);

  const writtenReviews = GOOGLE_REVIEWS.filter((r) => Boolean(r.text));
  const ratingOnlyReviews = GOOGLE_REVIEWS.filter((r) => !r.text);
  const visibleWritten = showAllWritten
    ? writtenReviews
    : writtenReviews.slice(0, INITIAL_VISIBLE_WRITTEN);

  return (
    <section className="border-t border-sand-border bg-travertine/55 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Google Business Profile Summary Banner */}
        <div className="flex flex-col justify-between gap-6 rounded-3xl border border-sand-border bg-white p-7 shadow-xs sm:p-9 lg:flex-row lg:items-center">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-sand-border bg-brand-50 shadow-2xs">
              <GoogleMark className="h-8 w-8" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Google Business Profile
                </span>
                <span className="hidden text-xs text-stone-300 sm:inline" aria-hidden="true">
                  &bull;
                </span>
                <span className="text-xs font-medium text-stone-500">
                  {GOOGLE_BUSINESS_SUMMARY.businessName}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-4xl font-semibold tracking-tight text-stone-900 sm:text-[2.75rem]">
                    5.0
                  </span>
                  <span className="text-sm font-medium text-stone-500">/ 5.0</span>
                </div>

                <div className="flex items-center gap-1 text-amber-500" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star key={idx} className="h-4.5 w-4.5 fill-amber-500" />
                  ))}
                </div>

                <p className="text-sm font-medium text-stone-600">
                  Based on{' '}
                  <span className="font-semibold text-stone-900">
                    {GOOGLE_BUSINESS_SUMMARY.totalReviews} verified Google reviews
                  </span>
                </p>
              </div>
            </div>
          </div>

          <a
            href={GOOGLE_BUSINESS_SUMMARY.reviewsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-stone-300 bg-brand-950 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:border-brand-700 hover:bg-brand-800"
          >
            <GoogleMark className="h-4 w-4 rounded-full bg-white p-0.5" />
            Verify on Google
            <ArrowUpRight className="h-4 w-4 text-brand-300" />
          </a>
        </div>

        {/* Written Reviews Editorial Grid (balanced rows longest-to-concise) */}
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleWritten.map((review) => (
            <article
              key={review.id}
              className="flex flex-col justify-between rounded-3xl border border-sand-border bg-white p-7 shadow-2xs transition duration-300 hover:border-brand-700/35 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-0.5 text-amber-500" aria-label="5 stars">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-amber-500" />
                    ))}
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-sand-border bg-brand-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-600">
                    <GoogleMark className="h-3 w-3" />
                    {review.relativeDate}
                  </span>
                </div>

                <p className="mt-4 font-display text-[1.12rem] leading-relaxed text-stone-800">
                  &ldquo;{review.text}&rdquo;
                </p>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-stone-100 pt-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-800 font-display text-sm font-bold text-white">
                  {getInitials(review.reviewerName)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-stone-900">
                    {review.reviewerName}
                  </p>
                  <p className="truncate text-[11px] font-medium text-stone-500">
                    {review.reviewerMeta ?? 'Verified Google Review'}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Expand / Collapse Written Reviews */}
        {writtenReviews.length > INITIAL_VISIBLE_WRITTEN && (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllWritten((prev) => !prev)}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-sand-border bg-white px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-stone-800 shadow-2xs transition hover:border-brand-700 hover:text-brand-800"
            >
              {showAllWritten ? (
                <>
                  Show Fewer Google Reviews
                  <ChevronUp className="h-4 w-4 shrink-0" />
                </>
              ) : (
                <>
                  Show All {writtenReviews.length} Written Reviews
                  <ChevronDown className="h-4 w-4 shrink-0" />
                </>
              )}
            </button>
          </div>
        )}

        {/* Rating-Only Verified 5-Star Google Endorsements */}
        {ratingOnlyReviews.length > 0 && (
          <div className="mt-10 rounded-3xl border border-sand-border bg-white p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
              <div className="flex items-center gap-2.5">
                <GoogleMark className="h-4 w-4" />
                <h3 className="font-display text-xl font-semibold text-stone-900">
                  Additional 5-Star Google Ratings
                </h3>
              </div>
              <span className="text-xs font-medium text-stone-500">
                {ratingOnlyReviews.length} clients submitted a 5.0-star rating without written notes
              </span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {ratingOnlyReviews.map((review) => (
                <div
                  key={review.id}
                  className="flex flex-col justify-between rounded-2xl border border-sand-border/80 bg-brand-50/75 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex gap-0.5 text-amber-500" aria-label="5 stars">
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3 w-3 fill-amber-500" />
                      ))}
                    </div>
                    <span className="text-[10px] font-medium text-stone-500">
                      {review.relativeDate}
                    </span>
                  </div>
                  <div className="mt-3">
                    <p className="truncate text-sm font-semibold text-stone-900">
                      {review.reviewerName}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-stone-500">
                      {review.reviewerMeta ?? 'Google Reviewer'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
