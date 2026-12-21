import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PageMeta } from '../components/PageMeta';
import { ProjectCard } from '../components/ProjectCard';
import { StatusNotice } from '../components/StatusNotice';
import { fetchProjects } from '../lib/api';
import { useAsyncQuery } from '../lib/useAsyncQuery';

const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'RESIDENTIAL', label: 'Residential' },
  { value: 'COMMERCIAL', label: 'Commercial' },
  { value: 'RENOVATION', label: 'Renovation' },
  { value: 'DESIGN', label: 'Design' },
] as const;

const STATUSES = [
  { value: '', label: 'All Statuses' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'UPCOMING', label: 'Upcoming' },
] as const;

export function ProjectsPage() {
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [page, setPage] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput);
      setPage(0);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const queryKey = `projects:${category}:${status}:${debouncedQuery}:${page}`;
  const { data, error, loading, retry } = useAsyncQuery(queryKey, (signal) =>
    fetchProjects(
      {
        category: category || undefined,
        status: status || undefined,
        q: debouncedQuery || undefined,
        page,
        size: 9,
      },
      signal
    )
  );

  return (
    <div>
      <PageMeta
        title="Projects"
        description="Browse completed, ongoing, and upcoming residential & commercial construction projects by KHI Tameraat."
        canonicalPath="/projects"
      />

      <section className="bg-brand-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-display text-xs font-semibold tracking-widest text-brand-300 uppercase">
            Our Portfolio
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold sm:text-5xl">Featured Builds</h1>
          <p className="mt-4 max-w-2xl text-base text-stone-300">
            Explore residential houses, commercial complexes, and design-build commissions served
            with compressed WebP galleries.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.label}
                type="button"
                onClick={() => {
                  setCategory(cat.value);
                  setPage(0);
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  category === cat.value
                    ? 'bg-brand-800 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <select
              aria-label="Filter by project status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(0);
              }}
              className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm text-stone-800 focus:border-brand-700 focus:outline-none"
            >
              {STATUSES.map((st) => (
                <option key={st.label} value={st.value}>
                  {st.label}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search location or title..."
                aria-label="Search projects"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pr-4 pl-9 text-sm text-stone-900 placeholder:text-stone-400 focus:border-brand-700 focus:bg-white focus:outline-none sm:w-64"
              />
            </div>
          </div>
        </div>

        <div className="mt-8">
          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-80 animate-pulse rounded-2xl border border-stone-200 bg-stone-200/70"
                />
              ))}
            </div>
          ) : error ? (
            <StatusNotice
              variant="error"
              title="Unable to Load Projects"
              message={error}
              onRetry={retry}
            />
          ) : !data || data.content.length === 0 ? (
            <StatusNotice
              variant="empty"
              title="No Matching Projects Found"
              message="No published projects matched your current filters. Try clearing filters or check back soon."
            />
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {data.content.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>

              {data.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={page === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    className="rounded-full border border-stone-300 bg-white px-5 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Previous
                  </button>
                  <span className="text-xs font-medium text-stone-600">
                    Page {data.page + 1} of {data.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={data.last}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-full border border-stone-300 bg-white px-5 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
