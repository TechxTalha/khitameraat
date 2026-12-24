import { ArrowLeft, ArrowRight, ArrowUpRight, Star } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Testimonial } from '../lib/types';

interface ClientTestimonialsSectionProps {
  reviews: Testimonial[];
  totalStoriesCount?: number;
}

/** Editorial monograph client endorsement stage with open pull-quote typography and bottom ledger selector. */
export function ClientTestimonialsSection({
  reviews,
  totalStoriesCount,
}: ClientTestimonialsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (reviews.length === 0) {
    return null;
  }

  const featuredLedger = reviews;
  const safeIdx = activeIndex % featuredLedger.length;
  const activeReview = featuredLedger[safeIdx];
  const ratingCount = Math.max(1, Math.min(5, activeReview.rating || 5));
  const multiRowLedger = featuredLedger.length > 6;
  const allStoriesTotal = totalStoriesCount ?? featuredLedger.length;

  const goPrev = () => {
    setActiveIndex((idx) => (idx - 1 + featuredLedger.length) % featuredLedger.length);
  };

  const goNext = () => {
    setActiveIndex((idx) => (idx + 1) % featuredLedger.length);
  };

  return (
    <section className="border-b border-sand-border bg-travertine py-14 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Masthead Datum Bar */}
        <div
          data-reveal
          className="flex flex-col gap-5 border-b border-sand-border pb-7 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-brand-700">
              Client Perspectives
            </span>
            <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl leading-[1.06]">
              Words From{' '}
              <span className="italic font-normal text-brand-700">Homeowners &amp; Partners.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5 text-brass-500" aria-label="Rated 5 out of 5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-brass-500" />
                ))}
              </div>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-700">
                5.0 Client Record
              </span>
            </div>

            <Link
              to="/testimonials"
              className="group inline-flex items-center gap-1.5 font-display text-xl italic text-brand-800 transition-colors hover:text-brand-700"
            >
              <span>All {allStoriesTotal} Stories</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* Open Architectural Pull-Quote Exhibition Stage */}
        <div data-reveal className="grid gap-8 py-10 lg:grid-cols-12 lg:gap-14 lg:py-12">
          {/* Left Marginata: Client Attribution Flush With Top Baseline & Bottom Stepping Controls */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-4">
            <div key={`client-${activeReview.id}`} className="animate-review-fade">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-stone-500">
                Client Dossier &middot; {String(safeIdx + 1).padStart(2, '0')}
              </span>
              <div className="mt-3.5 border-l-2 border-brand-700 pl-5">
                <p className="font-display text-[1.75rem] leading-tight font-semibold tracking-tight text-stone-900">
                  {activeReview.clientName}
                </p>
                <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-700">
                  {activeReview.projectLabel ?? 'Verified Client'}
                </p>
                {activeReview.reviewDate && (
                  <p className="mt-1.5 text-xs text-stone-500">
                    Handed Over &middot; {activeReview.reviewDate}
                  </p>
                )}
              </div>
            </div>

            {/* Minimal Architectural Stepping Controls */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous client review"
                  onClick={goPrev}
                  className="inline-flex h-10 w-10 items-center justify-center border border-stone-400/70 text-stone-800 transition-colors hover:border-brand-700 hover:bg-brand-700 hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next client review"
                  onClick={goNext}
                  className="inline-flex h-10 w-10 items-center justify-center border border-stone-400/70 text-stone-800 transition-colors hover:border-brand-700 hover:bg-brand-700 hover:text-white"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <span className="font-display text-base italic text-stone-500">
                {String(safeIdx + 1).padStart(2, '0')} / {String(featuredLedger.length).padStart(2, '0')}
              </span>
            </div>
          </div>

          {/* Right Stage: Monumental Serif Quote Directly on Travertine Paper */}
          <div className="flex flex-col justify-between lg:col-span-8">
            <div className="flex items-start lg:min-h-[11rem]">
              <blockquote
                key={`quote-${activeReview.id}`}
                className="animate-review-fade font-display text-[1.55rem] leading-[1.35] font-normal italic text-stone-900 sm:text-[1.95rem] lg:text-[2.25rem]"
              >
                &ldquo;{activeReview.quote}&rdquo;
              </blockquote>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-sand-border pt-5">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-brass-500" aria-hidden="true" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500">
                  Verified Turnkey Endorsement
                </span>
              </div>

              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-500">
                Rated {ratingCount}.0 / 5.0 &middot; Quality &amp; Schedule Approved
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Hairline Client Index Ledger */}
        <div
          data-reveal
          className={
            multiRowLedger
              ? 'grid grid-cols-2 border-t border-sand-border sm:grid-cols-3 lg:grid-cols-6'
              : 'grid grid-cols-2 border-t border-sand-border sm:grid-cols-3 lg:grid-flow-col lg:auto-cols-fr lg:divide-x lg:divide-sand-border'
          }
        >
          {featuredLedger.map((rev, idx) => {
            const isSelected = idx === safeIdx;
            return (
              <button
                key={rev.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`group relative flex h-full flex-col items-start justify-start border-b border-sand-border py-4 pr-4 text-left transition-colors lg:px-5 lg:py-4.5 ${
                  multiRowLedger
                    ? 'lg:border-r lg:[&:nth-child(6n)]:border-r-0 lg:[&:nth-child(6n+1)]:pl-0'
                    : 'lg:border-b-0 lg:first:pl-0 lg:last:pr-0'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-0 h-[2px] transition-all duration-500 ease-out lg:top-0 lg:bottom-auto ${
                    isSelected
                      ? 'w-full bg-brand-700'
                      : 'w-0 bg-stone-400 group-hover:w-1/2'
                  }`}
                />
                <span
                  className={`block text-[10px] font-semibold uppercase tracking-[0.18em] ${
                    isSelected ? 'text-brand-700' : 'text-stone-400 group-hover:text-stone-600'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')} &middot; {rev.reviewDate ?? 'Verified'}
                </span>
                <span
                  className={`mt-1 block font-display text-base leading-snug transition-colors ${
                    isSelected
                      ? 'font-semibold text-stone-900'
                      : 'font-medium text-stone-600 group-hover:text-stone-900'
                  }`}
                >
                  {rev.clientName}
                </span>
                <span className="mt-0.5 block w-full truncate text-[11px] text-stone-500">
                  {rev.projectLabel ?? 'Client Commission'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
