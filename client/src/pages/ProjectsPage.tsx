import { ArrowUpRight, ChevronDown, Phone, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeaderBackdrop } from '../components/PageHeaderBackdrop';
import { PageMeta } from '../components/PageMeta';
import { ProjectCard } from '../components/ProjectCard';
import { StatusNotice } from '../components/StatusNotice';
import { fetchProjects } from '../lib/api';
import { PROJECTS_PAGE_JSONLD } from '../lib/seo';
import type { ProjectCategory, ProjectStatus } from '../lib/types';
import { useAsyncQuery } from '../lib/useAsyncQuery';
import { useGsapReveal } from '../lib/useGsapReveal';

const CATEGORIES: { roman: string; value: '' | ProjectCategory; label: string }[] = [
  { roman: '01', value: '', label: 'All Work' },
  { roman: '02', value: 'RESIDENTIAL', label: 'Residential' },
  { roman: '03', value: 'COMMERCIAL', label: 'Commercial' },
  { roman: '04', value: 'RENOVATION', label: 'Renovation' },
  { roman: '05', value: 'DESIGN', label: 'Design' },
];

const STATUSES: { value: '' | ProjectStatus; label: string }[] = [
  { value: '', label: 'All Statuses' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'UPCOMING', label: 'Upcoming' },
];

export function ProjectsPage() {
  const scopeRef = useRef<HTMLDivElement>(null);
  const [category, setCategory] = useState<'' | ProjectCategory>('');
  const [status, setStatus] = useState<'' | ProjectStatus>('');
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [page, setPage] = useState(0);

  useGsapReveal(scopeRef);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === appliedSearch) return;
    const timer = window.setTimeout(() => {
      setAppliedSearch(trimmed);
      setPage(0);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput, appliedSearch]);

  const query = useAsyncQuery(
    `projects:${category}:${status}:${appliedSearch}:${page}`,
    (signal) =>
      fetchProjects(
        {
          category: category || undefined,
          status: status || undefined,
          q: appliedSearch || undefined,
          page,
          size: 9,
        },
        signal
      )
  );

  const items = query.data?.content ?? [];
  const totalPages = query.data?.totalPages ?? 0;
  const totalElements = query.data?.totalElements ?? 0;
  const hasFilters = Boolean(category || status || appliedSearch);

  // Pair an odd count (1, 3, 5...) with a lead 12-column exhibition plate so the 2-column grid stays symmetrical.
  const showLeadSpotlight = page === 0 && items.length > 0 && (items.length === 1 || items.length % 2 === 1);
  const gridItems = showLeadSpotlight ? items.slice(1) : items;

  const activeCategoryLabel =
    CATEGORIES.find((c) => c.value === category)?.label ?? 'All Work';
  const activeStatusLabel = STATUSES.find((s) => s.value === status)?.label;

  const resetFilters = () => {
    setCategory('');
    setStatus('');
    setSearchInput('');
    setAppliedSearch('');
    setPage(0);
  };

  return (
    <div ref={scopeRef} className="bg-brand-50">
      <PageMeta
        title="Portfolio & Built Projects"
        description="Explore completed residential houses, educational complexes, and architectural builds delivered by KHI Tameraat all across Punjab."
        canonicalPath="/projects"
        ogImage="/images/hero-residence.webp"
        ogImageAlt="Completed custom residential villa portfolio by KHI Tameraat in Punjab"
        jsonLd={PROJECTS_PAGE_JSONLD}
      />

      {/* Sculptural Architectural Masthead */}
      <section className="relative overflow-hidden border-b border-sand-border bg-travertine py-14 sm:py-20">
        <PageHeaderBackdrop variant="projects" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-6 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-8">
              <p
                data-hero-stagger
                className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] text-brand-700 uppercase"
              >
                <span className="h-1.5 w-1.5 rotate-45 bg-brand-700" aria-hidden="true" />
                Exhibition &amp; Archive &middot; Built Works
              </p>
              <h1
                data-hero-stagger
                className="mt-3 font-display text-4xl leading-[1.04] font-semibold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.35rem]"
              >
                Built Residences, Campuses &amp;{' '}
                <span className="italic font-medium text-brand-700">Commercial Plazas.</span>
              </h1>
            </div>

            <div data-hero-stagger className="lg:col-span-4">
              <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
                Residences, institutional buildings, and commercial structures engineered for durable
                structure, natural proportion, and faithful delivery all across Punjab.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Portfolio Filter Register */}
      <section
        aria-label="Filter built works"
        className="border-b border-sand-border bg-white"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3.5 py-3.5 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
            {/* Typographic Datum Category Tabs — 1 crisp rail from md upward */}
            <div
              role="tablist"
              aria-label="Project category filter"
              className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-sand-border/60 pb-2.5 md:flex-nowrap md:gap-x-5 md:pb-3 lg:gap-x-3.5 lg:border-b-0 lg:pb-0 xl:gap-x-6"
            >
              {CATEGORIES.map((c) => {
                const active = category === c.value;
                return (
                  <button
                    key={c.label}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setCategory(c.value);
                      setPage(0);
                    }}
                    className="group relative inline-flex shrink-0 cursor-pointer items-baseline gap-1.5 py-2 text-left whitespace-nowrap transition-colors"
                  >
                    <span
                      className={`font-display text-sm italic transition-colors ${
                        active ? 'text-brand-700' : 'text-stone-400 group-hover:text-brand-700'
                      }`}
                    >
                      {c.roman}.
                    </span>
                    <span
                      className={`text-[11px] font-semibold tracking-[0.11em] uppercase transition-colors lg:text-[10.5px] lg:tracking-[0.1em] xl:text-[11.5px] xl:tracking-[0.14em] ${
                        active
                          ? 'text-stone-900'
                          : 'text-stone-500 group-hover:text-stone-900'
                      }`}
                    >
                      {c.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 bottom-0 h-[2px] origin-left bg-brand-700 transition-transform duration-300 ${
                        active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Aligned Architectural Status Select & Search Bar */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center lg:flex lg:shrink-0 lg:items-center lg:gap-2.5 xl:gap-3">
              <div className="relative inline-flex h-10 items-center rounded-sm border border-sand-border bg-brand-50/75 transition-colors focus-within:border-brand-700 focus-within:bg-white hover:border-stone-400">
                <SlidersHorizontal
                  className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-brand-700"
                  aria-hidden="true"
                />
                <select
                  aria-label="Filter by completion status"
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value as '' | ProjectStatus);
                    setPage(0);
                  }}
                  className="h-full w-full cursor-pointer appearance-none bg-transparent pr-8 pl-8.5 text-[11px] font-semibold tracking-[0.11em] text-stone-800 uppercase outline-none sm:w-auto"
                >
                  {STATUSES.map((s) => (
                    <option key={s.label} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-stone-500"
                  aria-hidden="true"
                />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setAppliedSearch(searchInput.trim());
                  setPage(0);
                }}
                className="flex h-10 min-w-0 items-center rounded-sm border border-sand-border bg-brand-50/75 pr-1 pl-3 transition-colors focus-within:border-brand-700 focus-within:bg-white"
              >
                <Search className="h-3.5 w-3.5 shrink-0 text-stone-400" aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Search city, project title or plot size"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="City, title or plot..."
                  className="h-full w-full min-w-0 bg-transparent px-2.5 text-xs text-stone-900 outline-none placeholder:text-stone-400 lg:w-32 xl:w-48"
                />
                {searchInput && (
                  <button
                    type="button"
                    aria-label="Clear search query"
                    onClick={() => {
                      setSearchInput('');
                      setAppliedSearch('');
                      setPage(0);
                    }}
                    className="mr-1 cursor-pointer rounded-sm p-1 text-stone-400 transition-colors hover:text-stone-800"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
                <button
                  type="submit"
                  className="h-8 shrink-0 cursor-pointer rounded-sm bg-brand-950 px-3.5 text-[10.5px] font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:bg-brand-800"
                >
                  Find
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Portfolio Exhibition Archive */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Live Archive Index Line */}
        <div className="mb-9 flex flex-wrap items-center justify-between gap-3 border-b border-sand-border pb-4 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-semibold tracking-[0.2em] text-stone-500 uppercase">
            <span className="h-1.5 w-1.5 rotate-45 bg-brand-700" aria-hidden="true" />
            <span>Register &middot; {activeCategoryLabel}</span>
            {status && activeStatusLabel && <span>&middot; {activeStatusLabel}</span>}
            {appliedSearch && (
              <span className="text-brand-700">&middot; &ldquo;{appliedSearch}&rdquo;</span>
            )}
          </div>

          <div className="flex items-center gap-4">
            {query.data && (
              <span className="font-medium text-stone-600 tabular-nums">
                Showing <span className="font-semibold text-stone-900">{items.length}</span> of{' '}
                <span className="font-semibold text-stone-900">{totalElements}</span>{' '}
                {totalElements === 1 ? 'Work' : 'Works'}
              </span>
            )}
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="cursor-pointer border-b border-stone-400 pb-0.5 text-[10.5px] font-semibold tracking-[0.16em] text-stone-800 uppercase transition-colors hover:border-brand-700 hover:text-brand-700"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {query.loading && (
          <div className="space-y-10">
            <div className="h-[420px] animate-pulse border border-sand-border bg-white" />
            <div className="grid gap-8 md:grid-cols-2 lg:gap-10">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="h-[460px] animate-pulse border border-sand-border bg-white"
                />
              ))}
            </div>
          </div>
        )}

        {query.error && (
          <StatusNotice
            variant="error"
            title="Could not load projects"
            message={query.error}
            onRetry={query.retry}
          />
        )}

        {!query.loading && !query.error && items.length === 0 && (
          <div className="space-y-5">
            <StatusNotice
              variant="empty"
              title="No matching commissions"
              message="No projects matched the selected discipline, completion state, or search criteria."
            />
            {hasFilters && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-brand-950 px-6 py-3 text-xs font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:bg-brand-800"
                >
                  Show All Built Works
                </button>
              </div>
            )}
          </div>
        )}

        {!query.loading && !query.error && items.length > 0 && (
          <>
            <div className="space-y-12 sm:space-y-14">
              {showLeadSpotlight && items[0] && (
                <ProjectCard
                  project={items[0]}
                  featuredLayout
                  plateNumber="01"
                />
              )}

              {gridItems.length > 0 && (
                <div className="grid gap-8 md:grid-cols-2 lg:gap-10">
                  {gridItems.map((project, idx) => {
                    const plateIdx = page * 9 + (showLeadSpotlight ? idx + 2 : idx + 1);
                    return (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        plateNumber={String(plateIdx).padStart(2, '0')}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {totalPages > 1 && (
              <div className="mt-14 flex items-center justify-center gap-4 border-t border-sand-border pt-10 text-xs">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="cursor-pointer rounded-sm border border-sand-border bg-white px-5 py-2.5 text-[11px] font-semibold tracking-[0.16em] text-stone-800 uppercase transition-colors hover:border-brand-700 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="font-medium text-stone-600 tabular-nums">
                  Page {String(page + 1).padStart(2, '0')} of{' '}
                  {String(totalPages).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  disabled={query.data?.last ?? true}
                  onClick={() => setPage((p) => p + 1)}
                  className="cursor-pointer rounded-sm border border-sand-border bg-white px-5 py-2.5 text-[11px] font-semibold tracking-[0.16em] text-stone-800 uppercase transition-colors hover:border-brand-700 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Architectural Commission Invitation */}
      <section
        data-reveal
        className="border-t border-sand-border bg-travertine/65 py-14 sm:py-16 lg:py-18"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-9 lg:grid-cols-12 lg:gap-12">
            {/* Left Architectural Invitation & Engineering Standards */}
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] text-brand-700 uppercase">
                <span className="h-1.5 w-1.5 rotate-45 bg-brand-700" aria-hidden="true" />
                Commission Inquiry &middot; All Across Punjab
              </p>
              <h2 className="mt-2.5 font-display text-3xl leading-[1.08] font-semibold tracking-tight text-stone-900 sm:text-4xl lg:text-[2.6rem]">
                Planning a Residence, Campus, or{' '}
                <span className="italic font-medium text-brand-700">Commercial Plaza?</span>
              </h2>
              <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-stone-600 sm:text-[15.5px]">
                Review itemized BOQ estimates, architectural massing studies, and grey-structure
                schedules directly with our Rawalpindi studio engineers.
              </p>

              <div className="mt-7 grid max-w-xl grid-cols-3 border-t border-sand-border pt-5">
                <div className="pr-3">
                  <span className="block font-display text-lg font-bold text-stone-900 sm:text-xl">
                    60-Grade
                  </span>
                  <span className="mt-0.5 block text-[11px] font-medium text-stone-600">
                    Verified Steel
                  </span>
                </div>
                <div className="border-l border-sand-border px-3 sm:px-4">
                  <span className="block font-display text-lg font-bold text-brand-700 sm:text-xl">
                    100%
                  </span>
                  <span className="mt-0.5 block text-[11px] font-medium text-stone-600">
                    Itemized BOQ
                  </span>
                </div>
                <div className="border-l border-sand-border pl-3 sm:pl-4">
                  <span className="block font-display text-lg font-bold text-stone-900 sm:text-xl">
                    Daily
                  </span>
                  <span className="mt-0.5 block text-[11px] font-medium text-stone-600">
                    Site Engineer
                  </span>
                </div>
              </div>
            </div>

            {/* Right Framed Studio Consultation Card — Flush With Portfolio Right Edge */}
            <div className="lg:col-span-5">
              <div className="border border-sand-border bg-white p-6 shadow-[0_18px_44px_-24px_rgba(24,32,25,0.16)] sm:p-7">
                <div className="flex items-start justify-between gap-4 border-b border-sand-border pb-4">
                  <div>
                    <span className="block text-[10px] font-semibold tracking-[0.2em] text-brand-700 uppercase">
                      Satellite Town Atelier
                    </span>
                    <p className="mt-1 font-display text-xl font-semibold text-stone-900">
                      Private Studio Consultation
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
                  <span>Request Plot Consultation</span>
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
                    to="/services"
                    className="group inline-flex items-center gap-1 border-b border-stone-400 pb-0.5 font-display text-[17px] italic whitespace-nowrap text-stone-900 transition-colors hover:border-brand-700 hover:text-brand-700"
                  >
                    <span>Review Services &amp; Process</span>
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
