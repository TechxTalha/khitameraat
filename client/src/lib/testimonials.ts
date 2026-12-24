import type { Testimonial } from './types';

export const MIN_HOMEPAGE_TESTIMONIALS = 6;

/**
 * Selects featured published testimonials in displayOrder sequence, backfilling up to
 * 6 entries from remaining published reviews if fewer than 6 are currently featured.
 */
export function selectHomepageTestimonials(allPublished: Testimonial[]): Testimonial[] {
  const featured = allPublished.filter((item) => item.featured);
  if (featured.length >= MIN_HOMEPAGE_TESTIMONIALS) {
    return featured;
  }
  const backfill = allPublished
    .filter((item) => !item.featured)
    .slice(0, MIN_HOMEPAGE_TESTIMONIALS - featured.length);
  return [...featured, ...backfill];
}
