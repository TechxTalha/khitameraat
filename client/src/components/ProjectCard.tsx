import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { mediaUrl } from '../lib/api';
import type { ProjectSummary } from '../lib/types';

const STATUS_LABELS: Record<ProjectSummary['status'], string> = {
  COMPLETED: 'Completed',
  IN_PROGRESS: 'In Progress',
  UPCOMING: 'Upcoming',
};

const CATEGORY_LABELS: Record<ProjectSummary['category'], string> = {
  RESIDENTIAL: 'Residential',
  COMMERCIAL: 'Commercial',
  RENOVATION: 'Renovation',
  DESIGN: 'Design',
};

interface ProjectCardProps {
  project: ProjectSummary;
  featuredLayout?: boolean;
  plateNumber?: string;
}

export function ProjectCard({
  project,
  featuredLayout = false,
  plateNumber = '01',
}: ProjectCardProps) {
  const thumb = project.coverImage;
  const parcelLabel = project.areaLabel ?? CATEGORY_LABELS[project.category];
  const deliveryLabel = project.completionYear ?? STATUS_LABELS[project.status];
  const statusDotClass =
    project.status === 'COMPLETED'
      ? 'bg-brand-700'
      : project.status === 'IN_PROGRESS'
        ? 'bg-amber-600'
        : 'bg-stone-500';

  if (featuredLayout) {
    return (
      <Link
        to={`/projects/${project.slug}`}
        className="group animate-review-fade block border-b border-sand-border pb-10 sm:pb-14"
      >
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Matted Architectural Plate */}
          <div className="lg:col-span-7">
            <div className="border border-sand-border bg-white p-2 shadow-[0_24px_54px_-24px_rgba(24,32,25,0.2)] transition-shadow duration-500 group-hover:shadow-[0_28px_60px_-20px_rgba(24,32,25,0.26)] sm:p-2.5">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-brand-950 sm:aspect-[16/11] lg:aspect-auto lg:h-[430px]">
                {thumb ? (
                  <img
                    src={mediaUrl(thumb.url)}
                    width={thumb.width}
                    height={thumb.height}
                    alt={thumb.altText ?? project.title}
                    className="h-full w-full object-cover object-[50%_38%] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-travertine text-xs font-semibold tracking-[0.2em] text-stone-500 uppercase">
                    {CATEGORY_LABELS[project.category]} &middot; {project.location}
                  </div>
                )}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/78 via-brand-950/12 to-transparent" />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3.5 left-3.5 h-3 w-3 border-t border-l border-white/60"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3.5 right-3.5 h-3 w-3 border-t border-r border-white/60"
                />

                <div className="absolute inset-x-5 bottom-4 flex items-center justify-between gap-3 text-white">
                  <span className="truncate text-[10.5px] font-semibold tracking-[0.22em] text-brand-300 uppercase">
                    Signature Plate {plateNumber} &middot; {CATEGORY_LABELS[project.category]}
                  </span>
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/30 bg-brand-950/50 text-white backdrop-blur-xs transition-all duration-300 group-hover:border-brand-300 group-hover:bg-brand-700">
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Open Civil-Engineering & Architectural Brief */}
          <div className="relative lg:col-span-5">
            {/* Whisper-light Structural Elevation Watermark */}
            <svg
              viewBox="0 0 320 220"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 right-0 hidden w-56 text-sand-border/80 lg:block"
            >
              {project.category === 'COMMERCIAL' ? (
                <g stroke="currentColor" strokeWidth="1">
                  <path d="M40 200 V40 H240 V90 H280 V200" />
                  <path d="M25 145 H295 M25 95 H250 M100 40 V200 M170 40 V200" />
                  <path d="M20 200 H300" strokeWidth="1.2" />
                </g>
              ) : (
                <g stroke="currentColor" strokeWidth="1">
                  <path d="M45 190 V105 L160 35 L275 105 V190" />
                  <path d="M30 120 H290 M105 190 V120 M215 190 V120" />
                  <path d="M160 35 V190" strokeDasharray="4 5" />
                  <path d="M20 190 H300" strokeWidth="1.2" />
                </g>
              )}
            </svg>

            <div className="relative z-10">
              <p className="inline-flex items-center gap-2.5 text-[10.5px] font-semibold tracking-[0.22em] text-brand-700 uppercase sm:text-[11px]">
                <span className={`h-1.5 w-1.5 rotate-45 ${statusDotClass}`} aria-hidden="true" />
                <span>
                  {CATEGORY_LABELS[project.category]} &middot; {STATUS_LABELS[project.status]}
                  {project.completionYear ? ` · ${project.completionYear}` : ''}
                </span>
              </p>

              <h2 className="mt-3 font-display text-3xl leading-[1.08] font-semibold tracking-tight text-stone-900 transition-colors group-hover:text-brand-800 sm:text-4xl lg:text-[2.45rem]">
                {project.title}
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-[15.5px]">
                {project.summary}
              </p>

              <div className="mt-8 grid grid-cols-3 border-t border-sand-border pt-5">
                <div className="pr-2 sm:pr-3">
                  <span className="block text-[9.5px] font-semibold tracking-[0.18em] text-stone-400 uppercase sm:text-[10px]">
                    Site Location
                  </span>
                  <span className="mt-1.5 block font-display text-base leading-snug font-semibold text-stone-900 sm:text-lg">
                    {project.location}
                  </span>
                </div>
                <div className="border-l border-sand-border px-2 sm:px-4">
                  <span className="block text-[9.5px] font-semibold tracking-[0.18em] text-stone-400 uppercase sm:text-[10px]">
                    Plot Area
                  </span>
                  <span className="mt-1.5 block font-display text-base leading-snug font-semibold text-brand-700 sm:text-lg">
                    {parcelLabel}
                  </span>
                </div>
                <div className="border-l border-sand-border pl-2 sm:pl-4">
                  <span className="block text-[9.5px] font-semibold tracking-[0.18em] text-stone-400 uppercase sm:text-[10px]">
                    Delivery
                  </span>
                  <span className="mt-1.5 block font-display text-base leading-snug font-semibold text-stone-900 sm:text-lg">
                    {deliveryLabel}
                  </span>
                </div>
              </div>

              <div className="mt-8">
                <span className="relative inline-flex items-center gap-2 pb-1 font-display text-xl font-medium italic text-stone-900 transition-colors group-hover:text-brand-700 sm:text-2xl">
                  <span>Explore Project Dossier</span>
                  <ArrowUpRight className="h-4 w-4 text-brand-700 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-brand-700/80 transition-transform duration-300 group-hover:scale-x-100"
                  />
                </span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group animate-review-fade relative flex flex-col overflow-hidden border border-sand-border bg-white transition-all duration-500 hover:-translate-y-1 hover:border-brand-700/45 hover:shadow-[0_24px_50px_-22px_rgba(24,32,25,0.18)]"
    >
      {/* Matted Architectural Plate */}
      <div className="p-2 pb-0 sm:p-2.5 sm:pb-0">
        <div className="relative aspect-[11/10] w-full overflow-hidden bg-brand-950">
          {thumb ? (
            <img
              src={mediaUrl(thumb.url)}
              width={thumb.width}
              height={thumb.height}
              alt={thumb.altText ?? project.title}
              loading="lazy"
              className="h-full w-full object-cover object-[50%_38%] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-travertine text-xs font-semibold tracking-[0.2em] text-stone-500 uppercase">
              {CATEGORY_LABELS[project.category]}
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/75 via-brand-950/12 to-transparent" />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 left-3.5 h-3 w-3 border-t border-l border-white/55"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 right-3.5 h-3 w-3 border-t border-r border-white/55"
          />

          <div className="absolute inset-x-4 bottom-3.5 flex items-center justify-between gap-2 text-white sm:inset-x-5 sm:bottom-4">
            <span className="truncate text-[10px] font-semibold tracking-[0.22em] text-brand-300 uppercase">
              Plate {plateNumber} &middot; {CATEGORY_LABELS[project.category]}
            </span>
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/30 bg-brand-950/50 text-white backdrop-blur-xs transition-all duration-300 group-hover:border-brand-300 group-hover:bg-brand-700">
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </div>

      {/* Editorial Specifications */}
      <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.2em] text-stone-500 uppercase">
              <span className={`h-1.5 w-1.5 rotate-45 ${statusDotClass}`} aria-hidden="true" />
              {STATUS_LABELS[project.status]}
            </span>
            <span className="text-[10.5px] font-semibold tracking-[0.18em] text-stone-400 uppercase tabular-nums">
              {project.completionYear ?? (project.featured ? 'Featured' : 'Archive')}
            </span>
          </div>

          <h3 className="mt-2.5 font-display text-2xl leading-[1.15] font-semibold tracking-tight text-stone-900 transition-colors group-hover:text-brand-800 sm:text-[1.68rem]">
            {project.title}
          </h3>

          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-stone-600">
            {project.summary}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_auto] items-end gap-3 border-t border-sand-border pt-4 text-xs sm:gap-4">
          <div>
            <span className="block text-[9.5px] font-semibold tracking-[0.18em] text-stone-400 uppercase">
              Location
            </span>
            <span className="mt-1 block leading-snug font-medium text-stone-800">
              {project.location}
            </span>
          </div>
          <div className="border-l border-sand-border pl-3 sm:pl-4">
            <span className="block text-[9.5px] font-semibold tracking-[0.18em] text-stone-400 uppercase">
              Plot Area
            </span>
            <span className="mt-1 block font-display text-base leading-tight font-semibold text-brand-700">
              {parcelLabel}
            </span>
          </div>
          <div className="flex justify-end pl-1">
            <span className="inline-flex items-center gap-1 border-b border-stone-300 pb-0.5 font-display text-base italic whitespace-nowrap text-stone-900 transition-colors group-hover:border-brand-700 group-hover:text-brand-700 sm:text-[17px]">
              <span>Dossier</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-brand-700 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </div>

      {/* Hover Emerald Gauge Rule */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-brand-700 transition-transform duration-300 group-hover:scale-x-100"
      />
    </Link>
  );
}
