import { useState } from 'react';
import { PageMeta } from '../components/PageMeta';
import { StatusNotice } from '../components/StatusNotice';
import { fetchTeam, mediaUrl } from '../lib/api';
import type { Department } from '../lib/types';
import { useAsyncQuery } from '../lib/useAsyncQuery';

const DEPARTMENTS: Array<{ value: '' | Department; label: string }> = [
  { value: '', label: 'All Team' },
  { value: 'LEADERSHIP', label: 'Leadership' },
  { value: 'MANAGEMENT', label: 'Management' },
  { value: 'ENGINEERING', label: 'Engineering' },
  { value: 'DESIGN', label: 'Design' },
];

const DEPARTMENT_LABELS: Record<Department, string> = {
  LEADERSHIP: 'Leadership',
  MANAGEMENT: 'Management',
  ENGINEERING: 'Engineering',
  DESIGN: 'Design',
};

function initialsFor(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function TeamPage() {
  const [department, setDepartment] = useState<'' | Department>('');
  const { data: members, error, loading, retry } = useAsyncQuery(
    `team:${department}`,
    (signal) => fetchTeam(department || undefined, signal)
  );

  const list = members ?? [];

  return (
    <div>
      <PageMeta
        title="Our Team"
        description="Meet the leadership, civil engineers, project managers, and architects driving KHI Tameraat (PVT) LTD."
        canonicalPath="/team"
      />

      <section className="bg-brand-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-display text-xs font-semibold tracking-widest text-brand-300 uppercase">
            People Behind Every Build
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold sm:text-5xl">Our Team</h1>
          <p className="mt-4 max-w-2xl text-base text-stone-300">
            Dedicated leadership, structural engineers, architects, and site supervisors ensuring
            timely, uncompromising delivery.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-2">
          {DEPARTMENTS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => setDepartment(item.value)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                department === item.value
                  ? 'bg-brand-800 text-white'
                  : 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-72 animate-pulse rounded-2xl border border-stone-200 bg-stone-200/70"
                />
              ))}
            </div>
          ) : error ? (
            <StatusNotice
              variant="error"
              title="Unable to Load Team"
              message={error}
              onRetry={retry}
            />
          ) : list.length === 0 ? (
            <StatusNotice
              variant="empty"
              title="No Team Profiles Published"
              message="Team profiles added through the admin portal will appear here automatically."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((member) => (
                <article
                  key={member.id}
                  className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-brand-900">
                    {member.photo ? (
                      <img
                        src={mediaUrl(member.photo.thumbUrl)}
                        width={member.photo.thumbWidth}
                        height={member.photo.thumbHeight}
                        alt={member.photo.altText ?? member.name}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-800 to-brand-950 font-display text-3xl font-bold text-brand-300">
                        {initialsFor(member.name)}
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <span className="inline-block rounded-full bg-brand-100 px-3 py-0.5 text-[11px] font-semibold text-brand-900">
                      {DEPARTMENT_LABELS[member.department]}
                    </span>
                    <h2 className="mt-3 font-display text-lg font-semibold text-stone-900">
                      {member.name}
                    </h2>
                    <p className="text-sm font-medium text-brand-700">{member.roleTitle}</p>
                    {member.bio && (
                      <p className="mt-3 text-sm leading-relaxed text-stone-600">{member.bio}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
