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

/** Displays all 23 verified Google Business reviews in architectural monograph style. */
export function GoogleReviewsSection() {
  const [showAllWritten, setShowAllWritten] = useState(false);

  const writtenReviews = GOOGLE_REVIEWS.filter((r) => Boolean(r.text));
  const ratingOnlyReviews = GOOGLE_REVIEWS.filter((r) => !r.text);
  const visibleWritten = showAllWritten
    ? writtenReviews
    : writtenReviews.slice(0, INITIAL_VISIBLE_WRITTEN);

  return (
    <section className="border-t border-sand-border bg-travertine/55 py-14 sm:py-18 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Google Business Profile Summary Ledger */}
        <div className="border border-sand-border bg-white p-5 shadow-[0_20px_48px_-26px_rgba(24,32,25,0.18)] sm:p-8 lg:p-9">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-sm border border-sand-border bg-brand-50/80 sm:h-16 sm:w-16">
                <GoogleMark className="h-7 w-7" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.18em] text-brand-700 uppercase sm:text-[10.5px] sm:tracking-[0.2em]">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    Google Business Profile
                  </span>
                  <span className="hidden text-xs text-stone-300 sm:inline" aria-hidden="true">
                    &bull;
                  </span>
                  <span className="text-xs font-medium text-stone-500">
                    {GOOGLE_BUSINESS_SUMMARY.businessName}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-baseline gap-x-3.5 gap-y-1.5 sm:gap-x-4">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-4xl font-semibold tracking-tight text-stone-900 tabular-nums sm:text-[2.85rem]">
                      5.0
                    </span>
                    <span className="text-sm font-medium text-stone-500 tabular-nums">/ 5.0</span>
                  </div>

                  <div className="flex items-center gap-0.5 text-brass-500" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-brass-500" />
                    ))}
                  </div>

                  <p className="text-sm font-medium text-stone-600">
                    Based on{' '}
                    <span className="font-semibold text-stone-900">
                      {GOOGLE_BUSINESS_SUMMARY.totalReviews} verified Google reviews
                    </span>{' '}
                    <span className="block text-xs text-stone-500 sm:inline sm:text-sm sm:text-stone-400">
                      ({GOOGLE_BUSINESS_SUMMARY.writtenCount} written &middot;{' '}
                      {GOOGLE_BUSINESS_SUMMARY.ratingOnlyCount} 5-star ratings)
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <a
              href={GOOGLE_BUSINESS_SUMMARY.reviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex w-full shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-sm bg-brand-950 px-6 py-3.5 text-xs font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:bg-brand-800 sm:w-auto lg:self-center"
            >
              <GoogleMark className="h-3.5 w-3.5 shrink-0" />
              <span>Verify on Google</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-brand-300 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>

        {/* Written Google Reviews Architectural Monograph Grid */}
        <div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleWritten.map((review) => (
            <article
              key={review.id}
              className="group animate-review-fade relative flex flex-col justify-between border border-sand-border bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-700/45 hover:shadow-[0_20px_42px_-24px_rgba(24,32,25,0.18)] sm:p-7"
            >
              <div>
                <div className="flex items-center justify-between gap-3 border-b border-sand-border/80 pb-3.5">
                  <div className="flex items-center gap-0.5 text-brass-500" aria-label="5 stars">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-brass-500" />
                    ))}
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-stone-500 uppercase whitespace-nowrap">
                    <GoogleMark className="h-3 w-3" />
                    {review.relativeDate}
                  </span>
                </div>

                <p className="mt-4 font-display text-[1.14rem] leading-[1.52] italic text-stone-800 sm:mt-5 sm:text-[1.22rem]">
                  &ldquo;{review.text}&rdquo;
                </p>
              </div>

              <div className="mt-6 border-t border-sand-border/80 pt-4">
                <div className="border-l-2 border-brand-700/80 pl-3.5">
                  <p className="truncate font-display text-lg leading-snug font-semibold text-stone-900">
                    {review.reviewerName}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] font-medium text-stone-500">
                    {review.reviewerMeta ?? 'Verified Google Review'}
                  </p>
                </div>
              </div>

              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-brand-700 transition-transform duration-300 group-hover:scale-x-100"
              />
            </article>
          ))}
        </div>

        {/* Expand / Collapse Written Reviews */}
        {writtenReviews.length > INITIAL_VISIBLE_WRITTEN && (
          <div className="mt-9 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllWritten((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-sm border border-stone-400/80 bg-white px-5 py-3 text-[10.5px] font-semibold tracking-[0.16em] text-stone-800 uppercase transition-colors hover:border-brand-700 hover:bg-brand-950 hover:text-white sm:px-7 sm:text-[11px] sm:tracking-[0.18em]"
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

        {/* Rating-Only Verified 5-Star Google Endorsements Hairline Ledger */}
        {ratingOnlyReviews.length > 0 && (
          <div className="mt-10 border border-sand-border bg-white p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5">
              <div className="flex items-center gap-2.5">
                <GoogleMark className="h-4 w-4 shrink-0" />
                <h3 className="font-display text-xl font-semibold text-stone-900 sm:text-2xl">
                  Additional 5-Star Google Ratings
                </h3>
              </div>
              <span className="text-[10.5px] font-semibold tracking-[0.12em] text-stone-500 uppercase sm:text-[11px] sm:tracking-[0.14em]">
                {ratingOnlyReviews.length} verified 5.0 ratings without written notes
              </span>
            </div>

            <div className="grid gap-px border border-sand-border bg-sand-border sm:grid-cols-2 lg:grid-cols-5">
              {ratingOnlyReviews.map((review) => (
                <div
                  key={review.id}
                  className="flex flex-col justify-between bg-brand-50/75 p-4 transition-colors hover:bg-white sm:[&:last-child:nth-child(odd)]:col-span-2 lg:[&:last-child:nth-child(odd)]:col-span-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex gap-0.5 text-brass-500" aria-label="5 stars">
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3 w-3 fill-brass-500" />
                      ))}
                    </div>
                    <span className="text-[10px] font-semibold tracking-wider text-stone-500 uppercase">
                      {review.relativeDate}
                    </span>
                  </div>
                  <div className="mt-3.5 border-l-2 border-brand-700/75 pl-2.5">
                    <p className="truncate font-display text-base font-semibold text-stone-900">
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
