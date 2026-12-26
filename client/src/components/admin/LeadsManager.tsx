import { Mail, MapPin, Phone, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { deleteAdminLead, listAdminLeads, updateAdminLeadStatus } from '../../lib/adminApi';
import { ApiError } from '../../lib/api';
import type { LeadStatus } from '../../lib/types';
import { useAsyncQuery } from '../../lib/useAsyncQuery';
import { StatusNotice } from '../StatusNotice';
import {
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_ERROR_BANNER,
  ADMIN_SKELETON_CLASS,
  formatAdminLabel,
} from './adminUi';

const STATUS_BADGE: Record<LeadStatus, string> = {
  NEW: 'border border-amber-300/70 bg-amber-50 text-amber-900',
  CONTACTED: 'border border-brand-600/35 bg-brand-100 text-brand-900',
  ARCHIVED: 'border border-sand-border bg-travertine text-stone-700',
};

const FILTER_OPTIONS: readonly { value: string; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'NEW', label: 'New' },
  { value: 'CONTACTED', label: 'Contacted' },
  { value: 'ARCHIVED', label: 'Archived' },
];

/** Incoming client inquiry inbox with status workflow and pagination. */
export function LeadsManager() {
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [page, setPage] = useState(0);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, error, loading, retry } = useAsyncQuery(
    `admin:leads:${filterStatus}:${page}`,
    (signal) => listAdminLeads(filterStatus || undefined, page, 20, signal)
  );

  const handleStatusChange = async (id: number, status: LeadStatus) => {
    setActionError(null);
    try {
      await updateAdminLeadStatus(id, status);
      retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to update lead status.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this lead inquiry?')) return;
    setActionError(null);
    try {
      await deleteAdminLead(id);
      retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to delete lead.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sand-border pb-4">
        <div>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-700">
            Contact Form Inbox
          </span>
          <h2 className="mt-1 font-display text-2xl font-semibold text-stone-900">
            Lead Inquiries
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Track incoming project quotes submitted via the Contact page.
          </p>
        </div>

        <div className="flex flex-wrap border border-sand-border bg-white">
          {FILTER_OPTIONS.map((item) => {
            const active = filterStatus === item.value;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setFilterStatus(item.value);
                  setPage(0);
                }}
                className={`border-r border-sand-border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors last:border-r-0 ${
                  active
                    ? 'bg-brand-950 text-white'
                    : 'text-stone-600 hover:bg-travertine/60 hover:text-stone-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {actionError && <div className={ADMIN_ERROR_BANNER}>{actionError}</div>}

      {loading ? (
        <div className={`h-48 ${ADMIN_SKELETON_CLASS}`} />
      ) : error ? (
        <StatusNotice variant="error" title="Unable to Load Leads" message={error} onRetry={retry} />
      ) : !data || data.content.length === 0 ? (
        <StatusNotice
          variant="empty"
          title="No Lead Inquiries"
          message="Incoming contact requests will appear here once submitted."
        />
      ) : (
        <>
          <div className="space-y-4">
            {data.content.map((lead) => (
              <article key={lead.id} className={`${ADMIN_CARD_CLASS} p-5 sm:p-6`}>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start sm:gap-6">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-xl font-semibold leading-tight text-stone-900">
                      {lead.name}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <span
                        className={`shrink-0 rounded-sm px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                          STATUS_BADGE[lead.status]
                        }`}
                      >
                        {formatAdminLabel(lead.status)}
                      </span>
                      {lead.serviceType && (
                        <span className="shrink-0 rounded-sm border border-sand-border bg-brand-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-800">
                          {lead.serviceType}
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-stone-600">
                      <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1.5 hover:text-brand-800">
                        <Mail className="h-3.5 w-3.5 text-brand-700" />
                        {lead.email}
                      </a>
                      {lead.phone && (
                        <a href={`tel:${lead.phone}`} className="inline-flex items-center gap-1.5 hover:text-brand-800">
                          <Phone className="h-3.5 w-3.5 text-brand-700" />
                          {lead.phone}
                        </a>
                      )}
                      {lead.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-brand-700" />
                          {lead.location}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <select
                      aria-label={`Change status for ${lead.name}`}
                      value={lead.status}
                      onChange={(e) => void handleStatusChange(lead.id, e.target.value as LeadStatus)}
                      className="rounded-sm border border-sand-border bg-brand-50/75 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-800 outline-none focus:border-brand-700"
                    >
                      <option value="NEW">New</option>
                      <option value="CONTACTED">Contacted</option>
                      <option value="ARCHIVED">Archived</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => void handleDelete(lead.id)}
                      aria-label={`Delete inquiry from ${lead.name}`}
                      className="rounded-sm border border-red-200 bg-white p-2 text-red-700 transition-colors hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="mt-4 border-l-2 border-brand-700/70 bg-travertine/45 px-4 py-3 text-sm leading-relaxed text-stone-700">
                  {lead.message}
                </p>
              </article>
            ))}
          </div>

          {data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className={ADMIN_BTN_SECONDARY}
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
                className={ADMIN_BTN_SECONDARY}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
