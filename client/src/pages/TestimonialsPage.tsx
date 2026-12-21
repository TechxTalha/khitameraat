import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PageMeta } from '../components/PageMeta';
import { StatusNotice } from '../components/StatusNotice';
import { fetchTestimonials } from '../lib/api';
import { useAsyncQuery } from '../lib/useAsyncQuery';

export function TestimonialsPage() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const { data, error, loading, retry } = useAsyncQuery(
    'testimonials',
    (signal) => fetchTestimonials(undefined, signal)
  );

  const reviews = data ?? [];
  const featured = reviews.filter((r) => r.featured);
  const sliderItems = featured.length > 0 ? featured : reviews.slice(0, 3);

  useEffect(() => {
    if (sliderItems.length <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((idx) => (idx + 1) % sliderItems.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [sliderItems.length, paused]);

  const currentFeatured = sliderItems[activeSlide % Math.max(sliderItems.length, 1)];

  return (
    <div>
      <PageMeta
        title="Client Testimonials"
        description="Read verified client reviews and project feedback for KHI Tameraat (PVT) LTD."
        canonicalPath="/testimonials"
      />

      <section className="bg-brand-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-display text-xs font-semibold tracking-widest text-brand-300 uppercase">
            Client Stories
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold sm:text-5xl">Testimonials</h1>
          <p className="mt-4 max-w-2xl text-base text-stone-300">
            Feedback from homeowners, commercial investors, and institutional clients across
            Rawalpindi, Islamabad, Faisalabad, and Narowal.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="h-64 animate-pulse rounded-3xl bg-stone-200" />
        ) : error ? (
          <StatusNotice
            variant="error"
            title="Unable to Load Testimonials"
            message={error}
            onRetry={retry}
          />
        ) : reviews.length === 0 ? (
          <StatusNotice
            variant="empty"
            title="No Client Reviews Published Yet"
            message="Published testimonials from completed projects will appear here."
          />
        ) : (
          <div className="space-y-14">
            {currentFeatured && (
              <div
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                className="relative rounded-3xl bg-gradient-to-br from-brand-900 to-brand-950 p-8 text-white shadow-xl sm:p-12"
              >
                <div className="flex items-center justify-between">
                  <Quote className="h-8 w-8 text-brand-300" />
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: currentFeatured.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                </div>

                <blockquote className="mt-6 max-w-4xl font-display text-xl leading-relaxed font-medium sm:text-2xl">
                  &ldquo;{currentFeatured.quote}&rdquo;
                </blockquote>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-brand-800 pt-6">
                  <div>
                    <p className="font-display text-base font-semibold text-white">
                      {currentFeatured.clientName}
                    </p>
                    {currentFeatured.projectLabel && (
                      <p className="text-xs text-brand-300">{currentFeatured.projectLabel}</p>
                    )}
                  </div>

                  {sliderItems.length > 1 && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Previous testimonial"
                        onClick={() =>
                          setActiveSlide((idx) => (idx - 1 + sliderItems.length) % sliderItems.length)
                        }
                        className="rounded-full border border-brand-700 p-2 text-stone-200 transition hover:border-brand-300 hover:text-white"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next testimonial"
                        onClick={() => setActiveSlide((idx) => (idx + 1) % sliderItems.length)}
                        className="rounded-full border border-brand-700 p-2 text-stone-200 transition hover:border-brand-300 hover:text-white"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    {review.reviewDate && (
                      <span className="text-xs text-stone-400">{review.reviewDate}</span>
                    )}
                  </div>
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-stone-700">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                  <div className="mt-5 border-t border-stone-100 pt-4">
                    <p className="font-display text-sm font-semibold text-stone-900">
                      {review.clientName}
                    </p>
                    {review.projectLabel && (
                      <p className="text-xs text-stone-500">{review.projectLabel}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
