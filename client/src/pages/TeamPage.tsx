import { ArrowRight, HeartHandshake, Lightbulb, ShieldCheck, User, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { StatusNotice } from '../components/StatusNotice';
import { fetchTeam, mediaUrl } from '../lib/api';
import type { Department, TeamMember } from '../lib/types';
import { useAsyncQuery } from '../lib/useAsyncQuery';

const DEPARTMENT_TABS: { value: 'ALL' | Department; label: string }[] = [
  { value: 'ALL', label: 'All Practice' },
  { value: 'LEADERSHIP', label: 'Leadership' },
  { value: 'MANAGEMENT', label: 'Management' },
  { value: 'ENGINEERING', label: 'Engineering' },
];

const DEPARTMENT_LABELS: Record<Department, string> = {
  LEADERSHIP: 'Executive Board',
  MANAGEMENT: 'Project Management',
  ENGINEERING: 'Construction Engineering',
  DESIGN: 'Architectural Design',
};

const CORE_VALUES = [
  {
    roman: 'I.',
    title: 'Excellence',
    text: 'Disciplined craftsmanship standards across steel reinforcement, curing, masonry, and interior finishes.',
    icon: ShieldCheck,
  },
  {
    roman: 'II.',
    title: 'Integrity',
    text: 'Honest itemized costing, verified material sourcing, and transparent site communication.',
    icon: HeartHandshake,
  },
  {
    roman: 'III.',
    title: 'Innovation',
    text: 'Climate-conscious planning, 3D pre-visualization, and structured construction workflows.',
    icon: Lightbulb,
  },
  {
    roman: 'IV.',
    title: 'Teamwork',
    text: 'Principals, architects, resident engineers, and skilled trades united on every build.',
    icon: Users,
  },
] as const;

function TeamPortraitCard({
  member,
  featured = false,
}: {
  member: TeamMember;
  featured?: boolean;
}) {
  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-3xl border bg-white transition duration-500 hover:-translate-y-1 hover:shadow-xl ${
        featured ? 'border-brand-700/30 shadow-md' : 'border-sand-border shadow-xs'
      }`}
    >
      <div
        className={`relative w-full overflow-hidden bg-travertine ${
          featured ? 'aspect-[3/3.4]' : 'aspect-[4/4.2]'
        }`}
      >
        {member.photo ? (
          <img
            src={mediaUrl(member.photo.url)}
            alt={member.photo.altText ?? member.name}
            loading="lazy"
            className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-stone-400">
            <User className="h-14 w-14" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/25 to-transparent" />
      </div>

      <div className="flex flex-1 flex-col p-7">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-brand-700 uppercase">
          {DEPARTMENT_LABELS[member.department] ?? member.department}
        </p>
        <h3 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-stone-900">
          {member.name}
        </h3>
        <p className="mt-0.5 text-xs font-semibold text-stone-500">{member.roleTitle}</p>
        {member.bio && (
          <p className="mt-3.5 text-sm leading-relaxed text-stone-600">{member.bio}</p>
        )}
      </div>
    </article>
  );
}

export function TeamPage() {
  const [activeDept, setActiveDept] = useState<'ALL' | Department>('ALL');

  const query = useAsyncQuery('team-roster', (signal) => fetchTeam(undefined, signal));
  const members = useMemo(() => query.data ?? [], [query.data]);

  const filtered = useMemo(() => {
    if (activeDept === 'ALL') return members;
    return members.filter((m) => m.department === activeDept);
  }, [members, activeDept]);

  const leadership = filtered.filter((m) => m.department === 'LEADERSHIP');
  const operations = filtered.filter((m) => m.department !== 'LEADERSHIP');

  return (
    <div className="bg-brand-50">
      <PageMeta
        title="Practice & Leadership"
        description="Meet the leadership executives, civil engineers, and project managers driving KHI Tameraat (PVT) LTD."
        canonicalPath="/team"
      />

      {/* Sculptural Split Masthead */}
      <section className="border-b border-sand-border bg-travertine py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold tracking-[0.2em] text-brand-700 uppercase">
                Practice &amp; Leadership
              </p>
              <h1 className="mt-3 font-display text-4xl leading-[1.05] font-semibold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.35rem]">
                The Engineers &amp; Leaders Behind{' '}
                <span className="italic font-medium text-brand-700">Every Structure.</span>
              </h1>
            </div>
            <p className="text-sm leading-relaxed text-stone-600 sm:text-base lg:col-span-4">
              Registered civil engineers, operations directors, and experienced project managers
              dedicated to structural integrity and client transparency.
            </p>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="border-b border-sand-border bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2">
            {DEPARTMENT_TABS.map((tab) => {
              const active = activeDept === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setActiveDept(tab.value)}
                  className={`rounded-full px-5 py-2.5 text-xs font-semibold tracking-wider uppercase transition ${
                    active
                      ? 'bg-brand-700 text-white shadow-sm'
                      : 'border border-sand-border bg-brand-50 text-stone-700 hover:border-brand-700/40'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          {members.length > 0 && (
            <span className="text-xs font-medium text-stone-500">
              Showing {filtered.length} of {members.length} Specialists
            </span>
          )}
        </div>
      </section>

      {/* Team Directory */}
      <section className="mx-auto max-w-7xl space-y-16 px-4 py-16 sm:px-6 lg:px-8">
        {query.loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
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
            title="Could not load team directory"
            message={query.error}
            onRetry={query.retry}
          />
        )}

        {!query.loading && !query.error && filtered.length === 0 && (
          <StatusNotice
            variant="empty"
            title="No team members in this filter"
            message="Switch tabs to view leadership, project management, and engineering personnel."
          />
        )}

        {!query.loading && leadership.length > 0 && (
          <div>
            <div className="mb-8 border-b border-sand-border pb-4">
              <p className="text-xs font-semibold tracking-[0.2em] text-brand-700 uppercase">
                Principal Executives
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-stone-900 sm:text-[2.25rem]">
                Executive Leadership
              </h2>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {leadership.map((member) => (
                <TeamPortraitCard key={member.id} member={member} featured />
              ))}
            </div>
          </div>
        )}

        {!query.loading && operations.length > 0 && (
          <div>
            <div className="mb-8 border-b border-sand-border pb-4">
              <p className="text-xs font-semibold tracking-[0.2em] text-brand-700 uppercase">
                Site Operations &amp; Delivery
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-stone-900 sm:text-[2.25rem]">
                Management &amp; Construction Engineers
              </h2>
            </div>
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
              {operations.map((member) => (
                <TeamPortraitCard key={member.id} member={member} />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Deep Earthy Timber Operating Ethos */}
      <section className="bg-brand-950 py-20 text-stone-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-brand-400 uppercase">
                Studio Principles
              </p>
              <h2 className="mt-2 font-display text-4xl font-semibold text-white">
                Our Operating Ethos
              </h2>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-semibold tracking-widest text-brand-950 uppercase transition hover:bg-brand-100"
            >
              Work With Our Team
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title}
                  className="rounded-3xl border border-white/12 bg-brand-900/70 p-7"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-2xl italic text-brand-400">
                      {val.roman}
                    </span>
                    <Icon className="h-5 w-5 text-brand-300" />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold text-white">
                    {val.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-300">{val.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
