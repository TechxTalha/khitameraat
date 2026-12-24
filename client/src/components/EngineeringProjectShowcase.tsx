import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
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

interface EngineeringProjectShowcaseProps {
  projects: ProjectSummary[];
}

/**
 * Uncluttered architectural & civil-engineering portfolio showcase.
 * Pairs a clean framed site photograph with open engineering specifications,
 * faint structural elevation line-art, and an unboxed bottom survey selector.
 */
export function EngineeringProjectShowcase({ projects }: EngineeringProjectShowcaseProps) {
  const sheets = projects.slice(0, 4);
  const [activeIdx, setActiveIdx] = useState(0);

  if (sheets.length === 0) return null;

  const safeIdx = activeIdx % sheets.length;
  const activeProject = sheets[safeIdx];
  const parcelLabel = activeProject.areaLabel ?? CATEGORY_LABELS[activeProject.category];

  return (
    <div data-reveal className="relative">
      {/* Main Two-Column Unboxed Exhibition Canvas */}
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left Clean Framed Site Plate */}
        <div className="lg:col-span-6">
          <div className="border border-sand-border bg-white p-2 shadow-[0_24px_54px_-24px_rgba(24,32,25,0.2)] sm:p-2.5">
            <div className="relative h-[320px] overflow-hidden bg-brand-950 sm:h-[380px] lg:h-[420px]">
              <Link
                to={`/projects/${activeProject.slug}`}
                aria-label={`Open ${activeProject.title}`}
                className="block h-full w-full"
              >
                {sheets.map((project, idx) => {
                  const img = project.coverImage;
                  const visible = idx === safeIdx;
                  if (!img) {
                    return (
                      <div
                        key={project.id}
                        className={`absolute inset-0 flex items-center justify-center bg-travertine text-xs font-semibold tracking-[0.2em] text-stone-500 uppercase transition-opacity duration-500 ${
                          visible ? 'opacity-100' : 'pointer-events-none opacity-0'
                        }`}
                      >
                        {CATEGORY_LABELS[project.category]} &middot; {project.location}
                      </div>
                    );
                  }
                  return (
                    <img
                      key={project.id}
                      src={mediaUrl(img.url)}
                      alt={img.altText ?? project.title}
                      className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
                        visible
                          ? 'scale-100 opacity-100 hover:scale-[1.03]'
                          : 'pointer-events-none scale-105 opacity-0'
                      }`}
                    />
                  );
                })}
              </Link>

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/65 via-transparent to-transparent" />

              {/* Subtle Bottom Step Controls Inside Clean Photo Edge */}
              <div className="absolute inset-x-5 bottom-4 flex items-center justify-between text-white">
                <span className="text-[10.5px] font-semibold tracking-[0.22em] text-brand-300 uppercase">
                  0{safeIdx + 1} / 0{sheets.length} &middot; {parcelLabel}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous project"
                    onClick={() => setActiveIdx((i) => (i - 1 + sheets.length) % sheets.length)}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-brand-950/50 text-white backdrop-blur-xs transition hover:border-brand-300 hover:bg-brand-700"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next project"
                    onClick={() => setActiveIdx((i) => (i + 1) % sheets.length)}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-brand-950/50 text-white backdrop-blur-xs transition hover:border-brand-300 hover:bg-brand-700"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Open Architectural & Civil Engineering Narrative (Zero Spreadsheets / Zero Boxes) */}
        <div className="relative lg:col-span-6">
          {/* Whisper-light Engineering Truss / Portal Watermark */}
          <svg
            viewBox="0 0 320 220"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -top-6 right-0 hidden w-64 text-sand-border/80 lg:block"
          >
            {activeProject.category === 'COMMERCIAL' ? (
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
              <span
                className={`h-1.5 w-1.5 rotate-45 ${
                  activeProject.status === 'COMPLETED' ? 'bg-brand-700' : 'bg-amber-600'
                }`}
                aria-hidden="true"
              />
              {CATEGORY_LABELS[activeProject.category]} &middot;{' '}
              {STATUS_LABELS[activeProject.status]}
              {activeProject.completionYear ? ` · ${activeProject.completionYear}` : ''}
            </p>

            <Link to={`/projects/${activeProject.slug}`} className="group block">
              <h3 className="mt-3.5 font-display text-3xl leading-[1.08] font-semibold tracking-tight text-stone-900 transition-colors group-hover:text-brand-800 sm:text-4xl lg:text-[2.55rem]">
                {activeProject.title}
              </h3>
            </Link>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone-600 sm:text-[15px]">
              {activeProject.summary}
            </p>

            {/* Open Vertical-Hairline Civil Engineering Specs (Echoing Hero Metrics) */}
            <div className="mt-8 grid grid-cols-3 border-t border-sand-border pt-6">
              <div className="pr-2 sm:pr-4">
                <span className="block text-[9.5px] font-semibold tracking-[0.18em] text-stone-400 uppercase sm:text-[10px] sm:tracking-[0.2em]">
                  Site Location
                </span>
                <span className="mt-1.5 block font-display text-base leading-snug font-semibold text-stone-900 sm:text-xl">
                  {activeProject.location}
                </span>
              </div>
              <div className="border-l border-sand-border px-2 sm:px-5">
                <span className="block text-[9.5px] font-semibold tracking-[0.18em] text-stone-400 uppercase sm:text-[10px] sm:tracking-[0.2em]">
                  Plot Area
                </span>
                <span className="mt-1.5 block font-display text-base leading-snug font-semibold text-brand-700 sm:text-xl">
                  {parcelLabel}
                </span>
              </div>
              <div className="border-l border-sand-border pl-2 sm:pl-5">
                <span className="block text-[9.5px] font-semibold tracking-[0.18em] text-stone-400 uppercase sm:text-[10px] sm:tracking-[0.2em]">
                  Delivery Year
                </span>
                <span className="mt-1.5 block font-display text-base leading-snug font-semibold text-stone-900 sm:text-xl">
                  {activeProject.completionYear ?? STATUS_LABELS[activeProject.status]}
                </span>
              </div>
            </div>

            <div className="mt-8">
              <Link
                to={`/projects/${activeProject.slug}`}
                className="group relative inline-flex items-center gap-2 pb-1 font-display text-xl font-medium italic text-stone-900 transition-colors hover:text-brand-700 sm:text-2xl"
              >
                <span>Explore Project Dossier</span>
                <ArrowUpRight className="h-4 w-4 text-brand-700 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-brand-700/80 transition-transform duration-300 group-hover:scale-x-100"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Open Architectural Datum Axis Selector — Unambiguous Active Rules Across Breakpoints */}
      <div
        role="tablist"
        aria-label="Select featured engineering work"
        className="mt-10 grid grid-cols-2 gap-x-5 gap-y-4 border-t border-sand-border sm:mt-12 sm:grid-cols-4 lg:gap-x-10"
      >
        {sheets.map((project, idx) => {
          const selected = idx === safeIdx;
          const areaText = project.areaLabel ?? CATEGORY_LABELS[project.category];
          const primaryTitle =
            project.title.toLowerCase().includes('madrissa')
              ? `${areaText} Madrissa`
              : areaText;
          return (
            <button
              key={project.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onMouseEnter={() => setActiveIdx(idx)}
              onFocus={() => setActiveIdx(idx)}
              onClick={() => setActiveIdx(idx)}
              className="group relative flex h-full cursor-pointer flex-col justify-start pt-4 pb-3 text-left transition-opacity duration-300 sm:pt-5 sm:pb-1"
            >
              {/* Active rule sits at bottom edge on 2x2 mobile grid so row 2 never underlines row 1 */}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 bottom-0 h-[2px] origin-left bg-brand-700 transition-transform duration-300 sm:-top-px sm:bottom-auto ${
                  selected ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-60'
                }`}
              />

              <div className="flex items-baseline gap-2">
                <span
                  className={`shrink-0 font-display text-sm italic transition-colors ${
                    selected ? 'text-brand-700' : 'text-stone-400 group-hover:text-brand-700'
                  }`}
                >
                  0{idx + 1}.
                </span>
                <span
                  className={`font-display text-lg leading-tight font-semibold whitespace-nowrap transition-colors lg:text-xl xl:text-[1.4rem] ${
                    selected ? 'text-stone-900' : 'text-stone-500 group-hover:text-stone-900'
                  }`}
                >
                  {primaryTitle}
                </span>
              </div>

              <span className="mt-1 block pl-6 text-xs text-stone-500">
                {project.location}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
