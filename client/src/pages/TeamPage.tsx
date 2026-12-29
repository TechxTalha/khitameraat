import {
  ArrowUpRight,
  HeartHandshake,
  Lightbulb,
  Phone,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CompanyCharterStage } from '../components/CompanyCharterStage';
import { PageHeaderBackdrop } from '../components/PageHeaderBackdrop';
import { PageMeta } from '../components/PageMeta';
import { StatusNotice } from '../components/StatusNotice';
import { fetchTeam, fetchTeamRoles, mediaUrl } from '../lib/api';
import { ABOUT_PAGE_JSONLD } from '../lib/seo';
import type { TeamMember } from '../lib/types';
import { useAsyncQuery } from '../lib/useAsyncQuery';
import { useGsapReveal } from '../lib/useGsapReveal';

function humanizeRoleCode(code: string): string {
  return code
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

const CORE_VALUES = [
  {
    tag: 'Construction Rigor',
    title: 'Excellence',
    text: 'Disciplined craftsmanship standards across steel reinforcement, curing, masonry, and interior finishes.',
    icon: ShieldCheck,
  },
  {
    tag: 'Itemized Clarity',
    title: 'Integrity',
    text: 'Honest itemized costing, verified material sourcing, and transparent site communication.',
    icon: HeartHandshake,
  },
  {
    tag: 'Climate & 3D Craft',
    title: 'Innovation',
    text: 'Climate-conscious planning, 3D pre-visualization, and structured construction workflows.',
    icon: Lightbulb,
  },
  {
    tag: 'Unified Supervision',
    title: 'Collaboration',
    text: 'Principals, architects, resident engineers, and skilled trades aligned on every build.',
    icon: Users,
  },
] as const;

function LinkedInMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="h-3.5 w-3.5 shrink-0"
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function LinkedInBadge({ href, memberName }: { href: string; memberName: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`LinkedIn profile of ${memberName}`}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-sand-border bg-white/90 px-3 py-1.5 text-[10px] font-semibold tracking-[0.15em] text-stone-700 uppercase transition-colors hover:border-brand-700 hover:bg-brand-700 hover:text-white"
    >
      <LinkedInMark />
      <span>LinkedIn</span>
      <ArrowUpRight className="h-3 w-3" />
    </a>
  );
}

/** Framed portrait matte shared consistently across every team member layout. */
function PortraitPlate({
  member,
  aspectClass,
}: {
  member: TeamMember;
  aspectClass: string;
}) {
  return (
    <div className="border border-sand-border bg-white p-2 shadow-[0_22px_50px_-24px_rgba(24,32,25,0.2)] transition-shadow duration-500 group-hover:shadow-[0_26px_58px_-20px_rgba(24,32,25,0.26)] sm:p-2.5">
      <div className={`relative w-full overflow-hidden bg-brand-950 ${aspectClass}`}>
        {member.photo ? (
          <img
            src={mediaUrl(member.photo.url)}
            width={member.photo.width}
            height={member.photo.height}
            alt={member.photo.altText ?? member.name}
            loading="lazy"
            className="h-full w-full object-cover object-[50%_18%] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-travertine text-stone-400">
            <User className="h-14 w-14" />
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-brand-950/32 to-transparent"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3.5 left-3.5 h-3 w-3 border-t border-l border-white/60"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3.5 right-3.5 h-3 w-3 border-t border-r border-white/60"
        />
      </div>
    </div>
  );
}

/** Staggered vertical architectural gallery plinth used for 3, 4, or 5+ member rows. */
function VerticalMemberPlinth({
  member,
  staggerClass = '',
  compact = false,
}: {
  member: TeamMember;
  staggerClass?: string;
  compact?: boolean;
}) {
  return (
    <article className={`group animate-review-fade flex flex-col ${staggerClass}`}>
      <PortraitPlate
        member={member}
        aspectClass={compact ? 'aspect-[4/4.3]' : 'aspect-[4/4.35] lg:aspect-[3/3.6]'}
      />

      <div className="relative mt-5 flex flex-1 flex-col pt-4">
        <span aria-hidden="true" className="absolute top-0 left-0 h-px w-full bg-sand-border" />
        <span
          aria-hidden="true"
          className="absolute top-0 left-0 h-[2px] w-11 origin-left bg-brand-700 transition-all duration-500 ease-out group-hover:w-full"
        />

        <p className="text-[10.5px] font-semibold tracking-[0.18em] text-brand-700 uppercase xl:tracking-[0.2em]">
          {member.roleTitle}
        </p>

        <h3
          className={`mt-1.5 font-display leading-[1.12] font-semibold tracking-tight text-stone-900 transition-colors group-hover:text-brand-800 ${
            compact
              ? 'text-[1.4rem] sm:text-[1.5rem] lg:text-[1.35rem] xl:text-[1.55rem]'
              : 'text-[1.6rem] sm:text-[1.68rem] lg:text-[1.78rem]'
          }`}
        >
          {member.name}
        </h3>

        {member.bio && (
          <p className="mt-2.5 text-sm leading-relaxed text-stone-600">{member.bio}</p>
        )}

        {member.linkedinUrl && (
          <div className="mt-4 pt-0.5">
            <LinkedInBadge href={member.linkedinUrl} memberName={member.name} />
          </div>
        )}
      </div>
    </article>
  );
}

/** Responsive horizontal plinth split that stacks gracefully inside 2-col iPad grids so text never narrows. */
function HorizontalMemberPlinth({ member }: { member: TeamMember }) {
  return (
    <article className="group animate-review-fade grid items-center gap-6 sm:grid-cols-12 sm:gap-7 md:grid-cols-1 lg:grid-cols-12 lg:gap-7">
      <div className="sm:col-span-5 md:col-span-1 lg:col-span-5">
        <PortraitPlate member={member} aspectClass="aspect-[4/4.35]" />
      </div>

      <div className="relative pt-4 sm:col-span-7 sm:pt-5 md:col-span-1 lg:col-span-7 lg:pt-5">
        <span aria-hidden="true" className="absolute top-0 left-0 h-px w-full bg-sand-border" />
        <span
          aria-hidden="true"
          className="absolute top-0 left-0 h-[2px] w-12 origin-left bg-brand-700 transition-all duration-500 ease-out group-hover:w-full"
        />

        <p className="text-[10.5px] font-semibold tracking-[0.2em] text-brand-700 uppercase">
          {member.roleTitle}
        </p>

        <h3 className="mt-2 font-display text-[1.65rem] leading-[1.1] font-semibold tracking-tight text-stone-900 transition-colors group-hover:text-brand-800 sm:text-[1.85rem]">
          {member.name}
        </h3>

        {member.bio && (
          <p className="mt-3 text-sm leading-relaxed text-stone-600">{member.bio}</p>
        )}

        {member.linkedinUrl && (
          <div className="mt-5">
            <LinkedInBadge href={member.linkedinUrl} memberName={member.name} />
          </div>
        )}
      </div>
    </article>
  );
}

/** Open unboxed 12-column architectural monograph feature when a division is led by a single specialist. */
function SingleSpecialistFeature({
  member,
  divisionLabel,
}: {
  member: TeamMember;
  divisionLabel: string;
}) {
  return (
    <article className="group animate-review-fade grid items-center gap-8 md:grid-cols-12 lg:gap-12">
      <div className="md:col-span-5 lg:col-span-4">
        <PortraitPlate member={member} aspectClass="aspect-[4/4.4]" />
      </div>

      <div className="relative pt-5 md:col-span-7 lg:col-span-8 lg:pl-4">
        <span aria-hidden="true" className="absolute top-0 left-0 h-px w-full bg-sand-border lg:left-4 lg:w-[calc(100%-1rem)]" />
        <span
          aria-hidden="true"
          className="absolute top-0 left-0 h-[2px] w-14 origin-left bg-brand-700 transition-all duration-500 ease-out group-hover:w-full lg:left-4 lg:group-hover:w-[calc(100%-1rem)]"
        />

        <svg
          viewBox="0 0 220 160"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute top-4 right-0 hidden w-44 text-sand-border/75 lg:block"
        >
          <circle cx="130" cy="80" r="56" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="130" cy="80" r="32" stroke="currentColor" strokeWidth="1" />
          <line x1="130" y1="10" x2="130" y2="150" stroke="currentColor" strokeWidth="1" />
          <line x1="60" y1="80" x2="200" y2="80" stroke="currentColor" strokeWidth="1" />
        </svg>

        <div className="relative z-10 lg:pr-24">
          <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.22em] text-brand-700 uppercase">
            <span className="h-1.5 w-1.5 rotate-45 bg-brand-700" aria-hidden="true" />
            <span>
              {divisionLabel} &middot; {member.roleTitle}
            </span>
          </p>

          <h3 className="mt-3 font-display text-3xl leading-[1.08] font-semibold tracking-tight text-stone-900 transition-colors group-hover:text-brand-800 sm:text-4xl lg:text-[2.45rem]">
            {member.name}
          </h3>

          {member.bio && (
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-[15.5px]">
              {member.bio}
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-sand-border pt-5 text-xs">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <div>
                <span className="block text-[9.5px] font-semibold tracking-[0.18em] text-stone-400 uppercase">
                  Practice Division
                </span>
                <span className="mt-1 block font-medium text-stone-800">{divisionLabel}</span>
              </div>
              <div className="border-l border-sand-border pl-6">
                <span className="block text-[9.5px] font-semibold tracking-[0.18em] text-stone-400 uppercase">
                  Portfolio Scope
                </span>
                <span className="mt-1 block font-medium text-stone-800">All Across Punjab</span>
              </div>
            </div>

            {member.linkedinUrl && (
              <LinkedInBadge href={member.linkedinUrl} memberName={member.name} />
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function TeamPage() {
  const scopeRef = useRef<HTMLDivElement>(null);
  const [activeDept, setActiveDept] = useState<string>('ALL');

  useGsapReveal(scopeRef);

  const query = useAsyncQuery('team-roster', (signal) => fetchTeam(undefined, signal));
  const rolesQuery = useAsyncQuery('team-roles', (signal) => fetchTeamRoles(signal));
  const members = useMemo(() => query.data ?? [], [query.data]);

  const roleLabelByCode = useMemo(() => {
    const map = new Map<string, string>();
    for (const role of rolesQuery.data ?? []) {
      map.set(role.code, role.label);
    }
    return map;
  }, [rolesQuery.data]);

  const roleTabs = useMemo(() => {
    const activeCodes = new Set(members.map((m) => m.department));
    const ordered: { value: string; label: string }[] = [{ value: 'ALL', label: 'All Practice' }];
    const seen = new Set<string>();

    for (const role of rolesQuery.data ?? []) {
      if (activeCodes.has(role.code)) {
        ordered.push({ value: role.code, label: role.label });
        seen.add(role.code);
      }
    }
    for (const m of members) {
      if (!seen.has(m.department)) {
        ordered.push({ value: m.department, label: humanizeRoleCode(m.department) });
        seen.add(m.department);
      }
    }
    return ordered;
  }, [members, rolesQuery.data]);

  const filtered = useMemo(() => {
    if (activeDept === 'ALL') return members;
    return members.filter((m) => m.department === activeDept);
  }, [members, activeDept]);

  const leadership = filtered.filter((m) => m.department === 'LEADERSHIP');

  const divisionSections = useMemo(() => {
    const nonLeadership = filtered.filter((m) => m.department !== 'LEADERSHIP');
    const byCode = new Map<string, TeamMember[]>();
    for (const member of nonLeadership) {
      const list = byCode.get(member.department) ?? [];
      list.push(member);
      byCode.set(member.department, list);
    }

    const orderedSections: { code: string; label: string; members: TeamMember[] }[] = [];
    const seen = new Set<string>();

    for (const role of rolesQuery.data ?? []) {
      if (role.code === 'LEADERSHIP') continue;
      const list = byCode.get(role.code);
      if (list && list.length > 0) {
        orderedSections.push({ code: role.code, label: role.label, members: list });
        seen.add(role.code);
      }
    }

    for (const [code, list] of byCode.entries()) {
      if (!seen.has(code) && list.length > 0) {
        orderedSections.push({
          code,
          label: roleLabelByCode.get(code) ?? humanizeRoleCode(code),
          members: list,
        });
      }
    }

    return orderedSections;
  }, [filtered, rolesQuery.data, roleLabelByCode]);

  return (
    <div ref={scopeRef} className="overflow-x-clip bg-brand-50">
      <PageMeta
        title="About Us"
        description="Discover KHI Tameraat (PVT) LTD — our vision, mission, goal, leadership directors, and engineering practice shaping Pakistan."
        canonicalPath="/about"
        ogImage="/images/execution-architecture.webp"
        ogImageAlt="KHI Tameraat leadership, engineering charter, and architectural studio practice"
        jsonLd={ABOUT_PAGE_JSONLD}
      />

      {/* Flagship Company Masthead */}
      <section className="relative overflow-hidden border-b border-sand-border bg-travertine py-12 sm:py-16 lg:py-20">
        <PageHeaderBackdrop variant="team" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-6 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <p
                data-hero-stagger
                className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.15em] text-brand-700 uppercase sm:text-[11px] sm:tracking-[0.22em]"
              >
                <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-brand-700" aria-hidden="true" />
                About KHI Tameraat (PVT) LTD &middot; Est. 2010
              </p>
              <h1
                data-hero-stagger
                className="mt-3 font-display text-4xl leading-[1.04] font-semibold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.35rem]"
              >
                Shaping a Better Pakistan,{' '}
                <span className="italic font-medium text-brand-700">
                  Space by Enduring Space.
                </span>
              </h1>
            </div>

            <div data-hero-stagger className="lg:col-span-5">
              <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
                Founded in 2010, KHI Tameraat unites architectural foresight, disciplined civil
                engineering, and transparent execution across private residences, campuses, and
                commercial landmarks all across Punjab &amp; Islamabad.
              </p>

              <div className="mt-5 grid grid-cols-3 border-t border-sand-border pt-4 text-xs">
                <div className="pr-2">
                  <span className="block font-display text-lg font-bold text-stone-900 sm:text-xl">
                    2010
                  </span>
                  <span className="text-[11px] text-stone-500">Founded</span>
                </div>
                <div className="border-l border-sand-border px-3">
                  <span className="block font-display text-lg font-bold text-brand-700 sm:text-xl">
                    100+
                  </span>
                  <span className="text-[11px] text-stone-500">Built Works</span>
                </div>
                <div className="border-l border-sand-border pl-3">
                  <span className="block font-display text-lg font-bold text-stone-900 sm:text-xl">
                    30+
                  </span>
                  <span className="text-[11px] text-stone-500">Field Engineers</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Animated Company Charter: Vision, Mission & Goal */}
      <CompanyCharterStage />

      {/* Unnumbered Serif Role Selector Strip */}
      <section aria-label="Filter company leadership and practice divisions" className="border-b border-sand-border bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
            <div
              role="tablist"
              aria-label="Practice role divisions"
              className="flex flex-wrap items-center gap-x-5 gap-y-1 sm:gap-x-6 lg:gap-x-7"
            >
              {roleTabs.map((tab) => {
                const active = activeDept === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveDept(tab.value)}
                    className="group relative inline-flex shrink-0 cursor-pointer items-center gap-2 py-2 text-left whitespace-nowrap transition-colors sm:py-2.5"
                  >
                    <span
                      className={`h-1.5 w-1.5 rotate-45 transition-all duration-300 ${
                        active
                          ? 'scale-100 bg-brand-700'
                          : 'scale-75 bg-sand-border group-hover:scale-100 group-hover:bg-brand-700/60'
                      }`}
                      aria-hidden="true"
                    />
                    <span
                      className={`font-display text-[1.06rem] tracking-tight transition-colors sm:text-lg xl:text-[1.2rem] ${
                        active
                          ? 'font-semibold text-stone-900'
                          : 'font-medium text-stone-500 group-hover:text-stone-900'
                      }`}
                    >
                      {tab.label}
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

            {activeDept !== 'ALL' && (
              <button
                type="button"
                onClick={() => setActiveDept('ALL')}
                className="self-start cursor-pointer border-b border-stone-400 pb-0.5 text-[10.5px] font-semibold tracking-[0.18em] text-stone-800 uppercase transition-colors hover:border-brand-700 hover:text-brand-700 lg:self-auto lg:shrink-0"
              >
                Show All Practice
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Loading / Error / Empty */}
      {query.loading && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[460px] animate-pulse border border-sand-border bg-white" />
            ))}
          </div>
        </section>
      )}

      {query.error && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <StatusNotice
            variant="error"
            title="Could not load practice directory"
            message={query.error}
            onRetry={query.retry}
          />
        </section>
      )}

      {!query.loading && !query.error && filtered.length === 0 && (
        <section className="mx-auto max-w-7xl space-y-5 px-4 py-14 sm:px-6 lg:px-8">
          <StatusNotice
            variant="empty"
            title="No specialists listed in this division"
            message="Select another division tab to view our active directors and engineers."
          />
          {activeDept !== 'ALL' && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setActiveDept('ALL')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-brand-950 px-6 py-3 text-xs font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:bg-brand-800"
              >
                Show All Practice
              </button>
            </div>
          )}
        </section>
      )}

      {/* ACT I: Founding Executive Leadership — Open Staggered Architectural Plinths */}
      {!query.loading && !query.error && leadership.length > 0 && (
        <section className="bg-brand-50 py-14 sm:py-18 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 border-b border-sand-border pb-6 lg:flex-row lg:items-end">
              <div>
                <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.22em] text-brand-700 uppercase">
                  <span className="h-1.5 w-1.5 rotate-45 bg-brand-700" aria-hidden="true" />
                  Principal Board &middot; Guiding The Practice
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl lg:text-[2.6rem]">
                  Executive{' '}
                  <span className="italic font-medium text-brand-700">Leadership.</span>
                </h2>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-stone-600 sm:text-sm">
                Founding directors personally overseeing design strategy, structural execution, and
                technical rigor on every residential and commercial commission.
              </p>
            </div>

            <div
              className={`mt-11 grid gap-x-6 gap-y-12 ${
                leadership.length === 1
                  ? 'max-w-md'
                  : leadership.length === 2
                    ? 'md:grid-cols-2 lg:gap-x-12'
                    : 'md:grid-cols-3 lg:gap-x-10'
              }`}
            >
              {leadership.map((member, idx) => {
                const stagger =
                  leadership.length >= 3 && idx % 3 === 1
                    ? 'lg:mt-8'
                    : leadership.length >= 3 && idx % 3 === 2
                      ? 'lg:mt-3'
                      : '';
                return (
                  <VerticalMemberPlinth
                    key={member.id}
                    member={member}
                    staggerClass={stagger}
                  />
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ACT II: Practice Divisions — Consistent Unboxed Plinth Exhibitions Adapted Cleanly per Role Size */}
      {!query.loading &&
        !query.error &&
        divisionSections.map((section, sectionIdx) => {
          const surfaceClass =
            (leadership.length > 0 ? sectionIdx % 2 === 0 : sectionIdx % 2 === 1)
              ? 'bg-travertine/55'
              : 'bg-brand-50';

          return (
            <section
              key={section.code}
              className={`border-t border-sand-border py-14 sm:py-18 lg:py-20 ${surfaceClass}`}
            >
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col justify-between gap-4 border-b border-sand-border pb-6 lg:flex-row lg:items-end">
                  <div>
                    <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.22em] text-brand-700 uppercase">
                      <span className="h-1.5 w-1.5 rotate-45 bg-brand-700" aria-hidden="true" />
                      Practice Division
                    </p>
                    <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl lg:text-[2.6rem]">
                      {section.label}
                    </h2>
                  </div>
                </div>

                <div className="mt-11">
                  {section.members.length === 1 && (
                    <SingleSpecialistFeature
                      member={section.members[0]}
                      divisionLabel={section.label}
                    />
                  )}

                  {section.members.length === 2 && (
                    <div className="grid gap-10 md:grid-cols-2 lg:gap-12">
                      {section.members.map((member) => (
                        <HorizontalMemberPlinth key={member.id} member={member} />
                      ))}
                    </div>
                  )}

                  {section.members.length === 4 && (
                    <div className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-7">
                      {section.members.map((member, idx) => (
                        <VerticalMemberPlinth
                          key={member.id}
                          member={member}
                          compact
                          staggerClass={idx % 2 === 1 ? 'lg:mt-8' : ''}
                        />
                      ))}
                    </div>
                  )}

                  {(section.members.length === 3 || section.members.length >= 5) && (
                    <div className="grid gap-x-6 gap-y-12 md:grid-cols-3 lg:gap-x-10">
                      {section.members.map((member, idx) => {
                        const stagger =
                          idx % 3 === 1 ? 'lg:mt-8' : idx % 3 === 2 ? 'lg:mt-3' : '';
                        return (
                          <VerticalMemberPlinth
                            key={member.id}
                            member={member}
                            staggerClass={stagger}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        })}

      {/* Deep Earthy Timber Operating Ethos */}
      <section className="relative overflow-hidden border-t border-white/10 bg-brand-950 py-16 text-stone-100 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden select-none"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 72% 58% at 50% 42%, rgba(142, 201, 63, 0.08) 0%, rgba(24, 32, 25, 0) 72%)',
            }}
          />
          <svg
            viewBox="0 0 1600 620"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full opacity-[0.065]"
          >
            <g stroke="#DCE8D5" strokeWidth="1">
              <line x1="0" y1="90" x2="1600" y2="90" strokeDasharray="4 10" />
              <line x1="0" y1="530" x2="1600" y2="530" strokeDasharray="4 10" />
              <line x1="800" y1="0" x2="800" y2="620" strokeDasharray="4 8" />
            </g>
            <g stroke="#ADD86C" strokeWidth="1.2">
              <circle cx="800" cy="310" r="210" strokeDasharray="5 8" />
              <circle cx="800" cy="310" r="125" />
              <rect x="480" y="135" width="640" height="350" />
            </g>
          </svg>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            data-reveal
            className="flex flex-col justify-between gap-4 border-b border-white/12 pb-6 sm:flex-row sm:items-end"
          >
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.24em] text-brand-400 uppercase">
                <span className="h-1.5 w-1.5 rotate-45 bg-brand-400" aria-hidden="true" />
                Studio Principles &middot; Practice Charter
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.55rem]">
                Our Operating{' '}
                <span className="italic font-normal text-brand-400">Ethos.</span>
              </h2>
            </div>

            <Link
              to="/services"
              className="group inline-flex shrink-0 items-center gap-2 self-start pb-0.5 font-display text-xl italic text-brand-300 transition-colors hover:text-white sm:self-auto"
            >
              <span>Explore Services &amp; Process</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <div
            data-reveal
            className="mt-10 grid gap-px border border-white/12 bg-white/12 sm:grid-cols-2 lg:grid-cols-4"
          >
            {CORE_VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title}
                  className="group relative flex flex-col justify-between bg-brand-950 p-7 transition-colors duration-300 hover:bg-brand-900/65"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[10px] font-semibold tracking-[0.2em] text-brand-400 uppercase">
                        {val.tag}
                      </span>
                      <Icon className="h-4.5 w-4.5 shrink-0 text-brand-300" />
                    </div>

                    <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight text-white">
                      {val.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-stone-300">{val.text}</p>
                  </div>

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-brand-400 transition-transform duration-300 group-hover:scale-x-100"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Architectural Commission Invitation Bridging Into Dark Footer */}
      <section
        data-reveal
        className="border-t border-sand-border bg-travertine/65 py-14 sm:py-16 lg:py-18"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-9 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] text-brand-700 uppercase">
                <span className="h-1.5 w-1.5 rotate-45 bg-brand-700" aria-hidden="true" />
                Direct Studio Desk &middot; All Across Punjab
              </p>
              <h2 className="mt-2.5 font-display text-3xl leading-[1.08] font-semibold tracking-tight text-stone-900 sm:text-4xl lg:text-[2.6rem]">
                Collaborate Directly With Our{' '}
                <span className="italic font-medium text-brand-700">Engineering Directors.</span>
              </h2>
              <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-stone-600 sm:text-[15.5px]">
                Meet our principals and project managers for plot feasibility reviews, structural
                consulting, and transparent turnkey timelines.
              </p>

              <div className="mt-7 grid max-w-xl grid-cols-3 border-t border-sand-border pt-5">
                <div className="pr-2 sm:pr-3">
                  <span className="block font-display text-base font-bold text-stone-900 sm:text-xl">
                    30+
                  </span>
                  <span className="mt-0.5 block text-[10.5px] font-medium text-stone-600 sm:text-[11px]">
                    Field Engineers
                  </span>
                </div>
                <div className="border-l border-sand-border px-2 sm:px-4">
                  <span className="block font-display text-base font-bold whitespace-nowrap text-brand-700 sm:text-xl">
                    15+ Yrs
                  </span>
                  <span className="mt-0.5 block text-[10.5px] font-medium text-stone-600 sm:text-[11px]">
                    Active Practice
                  </span>
                </div>
                <div className="border-l border-sand-border pl-2 sm:pl-4">
                  <span className="block font-display text-base font-bold text-stone-900 sm:text-xl">
                    100+
                  </span>
                  <span className="mt-0.5 block text-[10.5px] font-medium text-stone-600 sm:text-[11px]">
                    Built Works
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="border border-sand-border bg-white p-6 shadow-[0_18px_44px_-24px_rgba(24,32,25,0.16)] sm:p-7">
                <div className="flex items-start justify-between gap-4 border-b border-sand-border pb-4">
                  <div>
                    <span className="block text-[10px] font-semibold tracking-[0.2em] text-brand-700 uppercase">
                      Satellite Town Atelier
                    </span>
                    <p className="mt-1 font-display text-xl font-semibold text-stone-900">
                      Partner With KHI Tameraat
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
                  <span>Arrange Studio Meeting</span>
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
                    to="/projects"
                    className="group inline-flex items-center gap-1 border-b border-stone-400 pb-0.5 font-display text-[17px] italic whitespace-nowrap text-stone-900 transition-colors hover:border-brand-700 hover:text-brand-700"
                  >
                    <span>Inspect Built Portfolio</span>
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
