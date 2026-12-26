import {
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Eye,
  Globe,
  HardDrive,
  MessageCircle,
  MonitorSmartphone,
  PhoneCall,
  RefreshCw,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { fetchAdminAnalyticsOverview } from '../../lib/adminApi';
import type { LeadChannel, RankedMetric } from '../../lib/types';
import { useAsyncQuery } from '../../lib/useAsyncQuery';
import { StatusNotice } from '../StatusNotice';
import { ADMIN_BTN_SECONDARY, ADMIN_CARD_CLASS, ADMIN_SKELETON_CLASS } from './adminUi';

const RANGE_OPTIONS: readonly (7 | 30 | 90)[] = [7, 30, 90];

interface AnalyticsOverviewProps {
  onOpenLeads: (channel: LeadChannel) => void;
  onOpenMedia: () => void;
}

function MetricBarList({
  items,
  emptyLabel,
  accentClass = 'bg-brand-700',
}: {
  items: RankedMetric[];
  emptyLabel: string;
  accentClass?: string;
}) {
  if (items.length === 0) {
    return <p className="py-4 text-xs text-stone-500">{emptyLabel}</p>;
  }

  const totalCount = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <ul className="space-y-3">
      {items.map((item) => {
        const sharePct = totalCount > 0 ? Math.round((item.count / totalCount) * 100) : 0;
        const barWidth = Math.max(4, sharePct);
        return (
          <li key={`${item.label}-${item.secondary ?? ''}`}>
            <div className="flex items-baseline justify-between gap-3 text-xs">
              <div className="min-w-0">
                <p className="truncate font-medium text-stone-800">{item.label}</p>
                {item.secondary && (
                  <p className="truncate text-[10.5px] text-stone-400">{item.secondary}</p>
                )}
              </div>
              <span className="shrink-0 font-semibold text-stone-900">
                {item.count.toLocaleString()}{' '}
                <span className="font-normal text-stone-400">({sharePct}%)</span>
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-xs bg-travertine">
              <div
                className={`h-full transition-all duration-500 ${accentClass}`}
                style={{ width: `${barWidth}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** First-party Website Traffic, Engagement & Conversion Dashboard for Admin Portal. */
export function AnalyticsOverview({ onOpenLeads, onOpenMedia }: AnalyticsOverviewProps) {
  const [rangeDays, setRangeDays] = useState<7 | 30 | 90>(30);
  const [inspectedIso, setInspectedIso] = useState<string | null>(null);

  const { data, error, loading, retry } = useAsyncQuery(
    `admin:analytics:${rangeDays}`,
    (signal) => fetchAdminAnalyticsOverview(rangeDays, signal)
  );

  const totalPendingLeads = data
    ? data.leads.newConsultations + data.leads.newEmailInquiries
    : 0;
  const totalEngagementIntents = data
    ? data.traffic.whatsappClicks + data.traffic.callClicks + data.traffic.emailClicks
    : 0;

  const dailySeries = data?.dailySeries ?? [];
  const maxDailyViews = Math.max(1, ...dailySeries.map((point) => point.pageViews));
  const inspectedDay =
    dailySeries.find((day) => day.isoDate === inspectedIso) ??
    dailySeries[dailySeries.length - 1] ??
    null;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Masthead + Range Switcher */}
      <div className="flex flex-col justify-between gap-4 border-b border-sand-border pb-4 sm:flex-row sm:items-end">
        <div>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-700">
            First-Party Telemetry &amp; Conversion
          </span>
          <h2 className="mt-1 font-display text-2xl font-semibold text-stone-900">
            Website Traffic &amp; Engagement
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Live page views, project portfolio interest, WhatsApp &amp; phone intent clicks, and popup conversion.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center justify-between gap-2.5 sm:w-auto sm:justify-end">
          <div className="flex border border-sand-border bg-white">
            {RANGE_OPTIONS.map((days) => {
              const active = rangeDays === days;
              return (
                <button
                  key={days}
                  type="button"
                  onClick={() => {
                    setRangeDays(days);
                    setInspectedIso(null);
                  }}
                  className={`cursor-pointer border-r border-sand-border px-3 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] transition-colors last:border-r-0 sm:px-3.5 ${
                    active
                      ? 'bg-brand-950 text-white'
                      : 'text-stone-600 hover:bg-travertine/60 hover:text-stone-900'
                  }`}
                >
                  {days}d
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={retry}
            className={ADMIN_BTN_SECONDARY}
            aria-label="Refresh traffic statistics"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className={`h-28 ${ADMIN_SKELETON_CLASS}`} />
          ))}
        </div>
      ) : error || !data ? (
        <StatusNotice
          variant="error"
          title="Unable to Load Site Statistics"
          message={error ?? 'Analytics summary is temporarily unavailable.'}
          onRetry={retry}
        />
      ) : (
        <>
          {/* 4 Headline KPI Tiles */}
          <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5`}>
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-500">
                <span>Page Views ({data.rangeDays}d)</span>
                <Eye className="h-4 w-4 text-brand-700" />
              </div>
              <p className="mt-2 font-display text-3xl font-semibold text-stone-900 sm:text-4xl">
                {data.traffic.totalPageViews.toLocaleString()}
              </p>
              <p className="mt-1.5 text-xs text-stone-500">
                Today:{' '}
                <span className="font-semibold text-stone-800">
                  {data.traffic.todayPageViews.toLocaleString()} views
                </span>{' '}
                ({data.traffic.todayUniqueVisitors} visitors)
              </p>
            </div>

            <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5`}>
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-500">
                <span>Unique Daily Visits</span>
                <Users className="h-4 w-4 text-brand-700" />
              </div>
              <p className="mt-2 font-display text-3xl font-semibold text-stone-900 sm:text-4xl">
                {data.traffic.uniqueVisitors.toLocaleString()}
              </p>
              <p className="mt-1.5 text-xs text-stone-500">
                {data.deviceBreakdown[0]?.device ?? 'Mobile'}:{' '}
                <span className="font-semibold text-stone-800">
                  {data.deviceBreakdown[0]?.percent ?? 0}%
                </span>{' '}
                &middot; {data.deviceBreakdown[1]?.device ?? 'Desktop'}:{' '}
                <span className="font-semibold text-stone-800">
                  {data.deviceBreakdown[1]?.percent ?? 0}%
                </span>
              </p>
            </div>

            <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5`}>
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-500">
                <span>WhatsApp &amp; Call Clicks</span>
                <MessageCircle className="h-4 w-4 text-brand-700" />
              </div>
              <p className="mt-2 font-display text-3xl font-semibold text-stone-900 sm:text-4xl">
                {totalEngagementIntents.toLocaleString()}
              </p>
              <p className="mt-1.5 text-xs text-stone-500">
                WhatsApp:{' '}
                <span className="font-semibold text-stone-800">
                  {data.traffic.whatsappClicks}
                </span>{' '}
                &middot; Calls:{' '}
                <span className="font-semibold text-stone-800">{data.traffic.callClicks}</span>{' '}
                &middot; Email:{' '}
                <span className="font-semibold text-stone-800">{data.traffic.emailClicks}</span>
              </p>
            </div>

            <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5`}>
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-500">
                <span>Popup Conversion</span>
                <CheckCircle2 className="h-4 w-4 text-brand-700" />
              </div>
              <p className="mt-2 font-display text-3xl font-semibold text-brand-800 sm:text-4xl">
                {data.traffic.popupConversionRatePercent}%
              </p>
              <p className="mt-1.5 text-xs text-stone-500">
                {data.traffic.popupShownCount} shown &rarr;{' '}
                <span className="font-semibold text-stone-800">
                  {data.traffic.popupSubmittedCount} submitted
                </span>{' '}
                ({data.traffic.popupDismissedCount} dismissed)
              </p>
            </div>
          </div>

          {/* Daily Page Views & Engagement Timeline */}
          <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-border pb-4">
              <div>
                <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-stone-900 sm:text-xl">
                  <BarChart3 className="h-4 w-4 shrink-0 text-brand-700" />
                  <span>Daily Traffic &amp; Intent Activity (PKT)</span>
                </h3>
                <p className="mt-0.5 text-xs text-stone-500">
                  Hover or tap any day bar to inspect views, unique visitors, contact clicks, and leads.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-stone-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 bg-brand-950" />
                  Page Views
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 bg-brand-600" />
                  Clicks + Leads
                </span>
              </div>
            </div>

            <div className="mt-5 sm:mt-6">
              <div className="overflow-x-auto pb-1">
                <div className={dailySeries.length > 45 ? 'min-w-[520px] sm:min-w-0' : 'w-full'}>
                  <div
                    className={`flex h-40 items-end border-b border-sand-border pb-1 sm:h-44 ${
                      dailySeries.length > 45 ? 'gap-0.5 sm:gap-1' : 'gap-1 sm:gap-1.5'
                    }`}
                  >
                    {dailySeries.map((day) => {
                      const viewPct =
                        day.pageViews > 0
                          ? Math.max(8, Math.round((day.pageViews / maxDailyViews) * 100))
                          : 2;
                      const actionsCount = day.engagementClicks + day.leadsCount;
                      const actionPct =
                        actionsCount > 0
                          ? Math.min(
                              viewPct,
                              Math.max(8, Math.round((actionsCount / maxDailyViews) * 100))
                            )
                          : 0;
                      const isInspected = inspectedDay?.isoDate === day.isoDate;
                      const tooltip = `${day.dateLabel}: ${day.pageViews} views · ${day.uniqueVisitors} unique · ${day.engagementClicks} clicks · ${day.leadsCount} leads`;

                      return (
                        <button
                          key={day.isoDate}
                          type="button"
                          title={tooltip}
                          aria-label={tooltip}
                          onClick={() => setInspectedIso(day.isoDate)}
                          className="group relative flex h-full flex-1 cursor-pointer flex-col items-center justify-end focus:outline-none"
                        >
                          <div
                            className={`relative flex h-full w-full max-w-[22px] items-end overflow-hidden bg-travertine/40 ${
                              isInspected ? 'ring-1 ring-brand-700' : ''
                            }`}
                          >
                            <div
                              className={`w-full transition-colors ${
                                isInspected
                                  ? 'bg-brand-800'
                                  : 'bg-brand-950/85 group-hover:bg-brand-800'
                              }`}
                              style={{ height: `${viewPct}%` }}
                            />
                            {actionPct > 0 && (
                              <div
                                className="absolute inset-x-0 bottom-0 bg-brand-500"
                                style={{ height: `${actionPct}%` }}
                              />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {dailySeries.length > 0 && (
                    <div className="mt-2 flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.14em] text-stone-400">
                      <span>{dailySeries[0].dateLabel}</span>
                      <span>{dailySeries[Math.floor(dailySeries.length / 2)].dateLabel}</span>
                      <span>{dailySeries[dailySeries.length - 1].dateLabel}</span>
                    </div>
                  )}
                </div>
              </div>

              {inspectedDay && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-sand-border bg-brand-50/75 px-3 py-2 text-xs text-stone-700">
                  <span className="font-semibold text-stone-900">{inspectedDay.dateLabel}</span>
                  <span>
                    <strong className="text-stone-900">{inspectedDay.pageViews}</strong> views
                    &middot; <strong className="text-stone-900">{inspectedDay.uniqueVisitors}</strong>{' '}
                    unique &middot;{' '}
                    <strong className="text-stone-900">{inspectedDay.engagementClicks}</strong> clicks
                    &middot; <strong className="text-brand-800">{inspectedDay.leadsCount}</strong>{' '}
                    leads
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Row 2: Top Routes & Top Viewed Projects | Engagement Clicks & Consultation Funnel */}
          <div className="grid gap-5 sm:gap-6 lg:grid-cols-2">
            <div className={`${ADMIN_CARD_CLASS} space-y-6 p-4 sm:p-6`}>
              <div>
                <h3 className="font-display text-xl font-semibold text-stone-900">
                  Top Viewed Pages
                </h3>
                <p className="mt-0.5 text-xs text-stone-500">
                  Public routes visited most over the last {data.rangeDays} days.
                </p>
                <div className="mt-4">
                  <MetricBarList
                    items={data.topPages}
                    emptyLabel="No page views recorded yet—browse public pages on the site to collect live stats."
                  />
                </div>
              </div>

              <div className="border-t border-sand-border pt-5">
                <h4 className="font-display text-lg font-semibold text-stone-900">
                  Most-Viewed Portfolio Projects
                </h4>
                <p className="mt-0.5 text-xs text-stone-500">
                  Individual build dossiers opened by visitors.
                </p>
                <div className="mt-4">
                  <MetricBarList
                    items={data.topProjects}
                    emptyLabel="No project detail views recorded yet."
                    accentClass="bg-brand-950"
                  />
                </div>
              </div>
            </div>

            <div className={`${ADMIN_CARD_CLASS} space-y-6 p-4 sm:p-6`}>
              <div>
                <h3 className="flex items-center gap-2 font-display text-xl font-semibold text-stone-900">
                  <PhoneCall className="h-4 w-4 text-brand-700" />
                  <span>WhatsApp, Call &amp; Contact Clicks</span>
                </h3>
                <p className="mt-0.5 text-xs text-stone-500">
                  Widget opens: <strong className="text-stone-800">{data.traffic.whatsappMenuOpens}</strong>{' '}
                  &middot; Outbound number clicks below.
                </p>
                <div className="mt-4">
                  <MetricBarList
                    items={data.engagementTargets}
                    emptyLabel="No WhatsApp, call, or direct email clicks recorded yet."
                  />
                </div>
              </div>

              <div className="border-t border-sand-border pt-5">
                <h4 className="font-display text-lg font-semibold text-stone-900">
                  Scroll Popup Funnel
                </h4>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center sm:gap-3">
                  <div className="rounded-sm border border-sand-border bg-brand-50/75 p-2.5 sm:p-3">
                    <span className="block text-[9px] font-semibold uppercase tracking-[0.1em] text-stone-500 sm:text-[9.5px] sm:tracking-[0.16em]">
                      Shown
                    </span>
                    <span className="mt-1 block font-display text-xl font-semibold text-stone-900 sm:text-2xl">
                      {data.traffic.popupShownCount}
                    </span>
                  </div>
                  <div className="rounded-sm border border-brand-600/35 bg-brand-100/75 p-2.5 sm:p-3">
                    <span className="block text-[9px] font-semibold uppercase tracking-[0.1em] text-brand-800 sm:text-[9.5px] sm:tracking-[0.16em]">
                      Submitted
                    </span>
                    <span className="mt-1 block font-display text-xl font-semibold text-brand-900 sm:text-2xl">
                      {data.traffic.popupSubmittedCount}
                    </span>
                  </div>
                  <div className="rounded-sm border border-sand-border bg-travertine/55 p-2.5 sm:p-3">
                    <span className="block text-[9px] font-semibold uppercase tracking-[0.1em] text-stone-500 sm:text-[9.5px] sm:tracking-[0.16em]">
                      Dismissed
                    </span>
                    <span className="mt-1 block font-display text-xl font-semibold text-stone-700 sm:text-2xl">
                      {data.traffic.popupDismissedCount}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 3: Devices & Sources | Punjab Demand & Lead Action Shortcuts */}
          <div className="grid gap-5 sm:gap-6 lg:grid-cols-3">
            <div className={`${ADMIN_CARD_CLASS} space-y-5 p-4 sm:p-6`}>
              <div>
                <h3 className="flex items-center gap-2 font-display text-xl font-semibold text-stone-900">
                  <MonitorSmartphone className="h-4 w-4 text-brand-700" />
                  <span>Devices &amp; Referrers</span>
                </h3>
                <div className="mt-4 space-y-3">
                  {data.deviceBreakdown.map((dev) => (
                    <div key={dev.device}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-stone-800">{dev.device}</span>
                        <span className="font-semibold text-stone-900">
                          {dev.percent}% ({dev.count})
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-xs bg-travertine">
                        <div
                          className="h-full bg-brand-700 transition-all duration-500"
                          style={{ width: `${dev.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-sand-border pt-4">
                <h4 className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-stone-600">
                  <Globe className="h-3.5 w-3.5 text-brand-700" />
                  <span>Traffic Sources</span>
                </h4>
                <div className="mt-3">
                  <MetricBarList
                    items={data.topSources}
                    emptyLabel="No referrer data yet."
                    accentClass="bg-brand-950"
                  />
                </div>
              </div>
            </div>

            <div className={`${ADMIN_CARD_CLASS} space-y-5 p-4 sm:p-6`}>
              <div>
                <h3 className="font-display text-xl font-semibold text-stone-900">
                  Consultation Cities
                </h3>
                <p className="mt-0.5 text-xs text-stone-500">Cities submitted via Free Consultations.</p>
                <div className="mt-4">
                  <MetricBarList
                    items={data.topCities}
                    emptyLabel="No lead cities submitted yet."
                  />
                </div>
              </div>

              <div className="border-t border-sand-border pt-4">
                <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-stone-600">
                  Project Scopes Requested
                </h4>
                <div className="mt-3">
                  <MetricBarList
                    items={data.topScopes}
                    emptyLabel="No scopes submitted yet."
                    accentClass="bg-brand-950"
                  />
                </div>
              </div>
            </div>

            <div className={`${ADMIN_CARD_CLASS} flex flex-col justify-between space-y-5 p-4 sm:p-6`}>
              <div>
                <h3 className="font-display text-xl font-semibold text-stone-900">
                  Inbox &amp; CMS Health
                </h3>
                <p className="mt-0.5 text-xs text-stone-500">
                  {totalPendingLeads > 0
                    ? `${totalPendingLeads} new inquiry awaiting follow-up.`
                    : 'All incoming inquiries have been followed up.'}
                </p>

                <div className="mt-4 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenLeads('CONSULTATION_POPUP')}
                    className="flex w-full cursor-pointer items-center justify-between rounded-sm border border-sand-border bg-brand-50/75 px-4 py-3 text-left transition-colors hover:border-brand-700"
                  >
                    <div>
                      <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">
                        Free Consultations
                      </span>
                      <span className="mt-0.5 block text-xs font-medium text-stone-800">
                        {data.leads.newConsultations} New &middot; {data.leads.contactedConsultations}{' '}
                        Contacted &middot; {data.leads.verifiedConsultations} Verified
                      </span>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-brand-700" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenLeads('CONTACT_EMAIL')}
                    className="flex w-full cursor-pointer items-center justify-between rounded-sm border border-sand-border bg-brand-50/75 px-4 py-3 text-left transition-colors hover:border-brand-700"
                  >
                    <div>
                      <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">
                        Email Inquiries
                      </span>
                      <span className="mt-0.5 block text-xs font-medium text-stone-800">
                        {data.leads.newEmailInquiries} New &middot; {data.leads.totalEmailInquiries} Total
                      </span>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-brand-700" />
                  </button>
                </div>
              </div>

              <div className="border-t border-sand-border pt-4 text-xs text-stone-600">
                <div className="flex items-center justify-between py-1">
                  <span>Published Projects</span>
                  <strong className="text-stone-900">
                    {data.inventory.publishedProjects} / {data.inventory.totalProjects}
                  </strong>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span>Published Team Members</span>
                  <strong className="text-stone-900">{data.inventory.publishedTeamMembers}</strong>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span>Featured Home Reviews</span>
                  <strong className="text-stone-900">{data.inventory.featuredTestimonials}</strong>
                </div>
                <button
                  type="button"
                  onClick={onOpenMedia}
                  className="mt-2 flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 rounded-sm border border-sand-border bg-travertine/55 px-3 py-2 text-xs transition-colors hover:border-brand-700"
                >
                  <span className="inline-flex items-center gap-1.5 font-medium text-stone-700">
                    <HardDrive className="h-3.5 w-3.5 text-brand-700" />
                    WebP Media Storage
                  </span>
                  <span className="font-semibold text-stone-900">
                    {data.inventory.mediaStorageMb} MB ({data.inventory.unusedMediaAssets} unused)
                  </span>
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
