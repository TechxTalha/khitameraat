import { mediaUrl } from '../lib/api';
import type { PartnerBrand } from '../lib/types';

interface PartnerBrandsMarqueeSectionProps {
  brands: PartnerBrand[];
}

/**
 * Borderless architectural marquee strip for collaborating brands & institutional logos.
 * Renders nothing when no published brand logos exist so the page remains completely clean.
 */
export function PartnerBrandsMarqueeSection({ brands }: PartnerBrandsMarqueeSectionProps) {
  const validBrands = brands.filter((b) => Boolean(b.logo?.url || b.logo?.thumbUrl));
  if (validBrands.length === 0) {
    return null;
  }

  // Tile each half enough times to fill the max-w-7xl stage cleanly without blank gaps.
  const copiesPerHalf = Math.max(2, Math.ceil(6 / validBrands.length));
  const halfTrack: PartnerBrand[] = [];
  for (let c = 0; c < copiesPerHalf; c++) {
    halfTrack.push(...validBrands);
  }
  const marqueeLoop = [...halfTrack, ...halfTrack];

  return (
    <section
      aria-label="Brands and partners we have worked with"
      className="border-b border-sand-border bg-white py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 border-b border-sand-border pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-2.5 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-brand-700 sm:text-[11px]">
              <span className="h-1.5 w-1.5 rotate-45 bg-brand-700" aria-hidden="true" />
              Trusted Collaborations
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
              Brands &amp; Institutions{' '}
              <span className="italic font-medium text-brand-700">We&apos;ve Worked With.</span>
            </h2>
          </div>

          <span className="text-xs text-stone-500">
            Commercial clients, material houses &amp; institutional partners
          </span>
        </div>

        <div className="relative mt-8 overflow-hidden sm:mt-10">
          {/* Soft White Edge Fades Aligned to Container */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent sm:w-20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent sm:w-20"
          />

          <div className="animate-marquee items-center gap-10 py-2 motion-reduce:!w-full motion-reduce:flex-wrap motion-reduce:justify-center sm:gap-14">
            {marqueeLoop.map((brand, idx) => {
              const imgSrc = mediaUrl(brand.logo?.url || brand.logo?.thumbUrl);
              const isDuplicateHalf = idx >= halfTrack.length;
              const isNonInitialStaticCopy = idx >= validBrands.length;

              const logoMark = (
                <div className="flex h-20 w-44 shrink-0 items-center justify-center sm:h-24 sm:w-52">
                  <img
                    src={imgSrc}
                    alt={brand.name}
                    title={brand.name}
                    loading="eager"
                    className="max-h-full max-w-full object-contain mix-blend-multiply opacity-90 transition-all duration-300 hover:scale-105 hover:opacity-100"
                  />
                </div>
              );

              const responsiveVisibility = isNonInitialStaticCopy ? 'motion-reduce:hidden' : '';

              if (brand.websiteUrl) {
                return (
                  <a
                    key={`${brand.id}-${idx}`}
                    href={brand.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={brand.name}
                    tabIndex={isDuplicateHalf ? -1 : undefined}
                    aria-hidden={isDuplicateHalf ? true : undefined}
                    className={`shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 ${responsiveVisibility}`}
                  >
                    {logoMark}
                  </a>
                );
              }

              return (
                <div
                  key={`${brand.id}-${idx}`}
                  aria-hidden={isDuplicateHalf ? true : undefined}
                  className={`shrink-0 ${responsiveVisibility}`}
                >
                  {logoMark}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
