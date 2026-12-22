import { Search, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { PageMeta } from '../components/PageMeta';
import { ProjectCard } from '../components/ProjectCard';
import { StatusNotice } from '../components/StatusNotice';
import { fetchProjects } from '../lib/api';
import type { ProjectCategory, ProjectStatus } from '../lib/types';
import { useAsyncQuery } from '../lib/useAsyncQuery';

const CATEGORIES: { value: '' | ProjectCategory; label: string }[] = [
  { value: '', label: 'All Work' },
  { value: 'RESIDENTIAL', label: 'Residential' },
  { value: 'COMMERCIAL', label: 'Commercial' },
  { value: 'RENOVATION', label: 'Renovation' },
  { value: 'DESIGN', label: 'Design' },
];

const STATUSES: { value: '' | ProjectStatus; label: string }[] = [
  { value: '', label: 'All Statuses' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'UPCOMING', label: 'Upcoming' },
];

export function ProjectsPage() {
  const [category, setCategory] = useState<'' | ProjectCategory>('');
  const [status, setStatus] = useState<'' | ProjectStatus>('');
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [page, setPage] = useState(0);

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

  return (
    <div className="bg-brand-50">
      <PageMeta
        title="Portfolio & Built Projects"
        description="Explore completed residential houses, educational complexes, and architectural builds delivered by KHI Tameraat across Islamabad, Rawalpindi, Faisalabad, and Narowal."
        canonicalPath="/projects"
      />

      {/* Sculptural Split Masthead */}
      <section className="border-b border-sand-border bg-travertine py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-brand-700 uppercase">
                Exhibition &amp; Archive
              </p>
              <h1 className="mt-3 font-display text-4xl leading-[1.05] font-semibold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.35rem]">
                Our Built{' '}
                <span className="italic font-medium text-brand-700">Portfolio</span>
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base">
                Every completed home and institutional campus tells a story of structural rigor,
                natural proportion, and faithful execution across Pakistan.
              </p>
            </div>
            {query.data && (
              <div className="rounded-3xl border border-sand-border bg-white px-7 py-5 shadow-xs">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
                  Curated Commission Count
                </p>
                <p className="mt-1 font-display text-4xl font-bold text-brand-700">
                  {query.data.totalElements}{' '}
                  <span className="text-lg font-medium italic text-stone-600">Works</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="border-b border-sand-border bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => {
              const active = category === c.value;
              return (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => {
                    setCategory(c.value);
                    setPage(0);
                  }}
                  className={`rounded-full px-5 py-2.5 text-xs font-semibold tracking-wider uppercase transition ${
                    active
                      ? 'bg-brand-700 text-white shadow-sm'
                      : 'border border-sand-border bg-brand-50 text-stone-700 hover:border-brand-700/40 hover:text-brand-700'
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-sand-border bg-brand-50 px-4 py-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-brand-700" />
              <select
                aria-label="Filter by project status"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as '' | ProjectStatus);
                  setPage(0);
                }}
                className="bg-transparent text-xs font-semibold text-stone-800 outline-none"
              >
                {STATUSES.map((s) => (
                  <option key={s.label} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAppliedSearch(searchInput.trim());
                setPage(0);
              }}
              className="flex items-center overflow-hidden rounded-full border border-sand-border bg-brand-50 pr-1.5 pl-4 transition focus-within:border-brand-700"
            >
              <Search className="h-3.5 w-3.5 text-stone-400" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="City or plot size..."
                className="w-40 bg-transparent px-2.5 py-2 text-xs text-stone-900 outline-none placeholder:text-stone-400 sm:w-52"
              />
              <button
                type="submit"
                className="rounded-full bg-brand-700 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-800"
              >
                Find
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Portfolio Exhibition Grid */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {query.loading && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-96 animate-pulse rounded-3xl border border-sand-border bg-white"
              />
            ))}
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
          <StatusNotice
            variant="empty"
            title="No matching projects"
            message="Adjust your category filter or search term to explore all KHI Tameraat builds."
          />
        )}

        {!query.loading && !query.error && items.length > 0 && (
          <>
            <div className="space-y-8">
              {page === 0 && !category && !status && !appliedSearch && items[0] && (
                <ProjectCard project={items[0]} featuredLayout />
              )}

              <div className="grid gap-8 md:grid-cols-2">
                {(page === 0 && !category && !status && !appliedSearch
                  ? items.slice(1)
                  : items
                ).map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            </div>

            {totalPages > 1 && (
              <div className="mt-14 flex items-center justify-center gap-4 text-xs">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="rounded-full border border-stone-300 bg-white px-6 py-2.5 font-semibold text-stone-800 transition hover:border-brand-700 disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="font-medium text-stone-600">
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={query.data?.last ?? true}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-full border border-stone-300 bg-white px-6 py-2.5 font-semibold text-stone-800 transition hover:border-brand-700 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
