import { Mail, MapPin, Phone, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { deleteAdminLead, listAdminLeads, updateAdminLeadStatus } from '../../lib/adminApi';
import { ApiError } from '../../lib/api';
import type { LeadStatus } from '../../lib/types';
import { useAsyncQuery } from '../../lib/useAsyncQuery';
import { StatusNotice } from '../StatusNotice';

const STATUS_BADGE: Record<LeadStatus, string> = {
  NEW: 'bg-amber-100 text-amber-900',
  CONTACTED: 'bg-emerald-100 text-emerald-900',
  ARCHIVED: 'bg-stone-200 text-stone-700',
};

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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-stone-900">Lead Inquiries</h2>
          <p className="text-xs text-stone-500">
            Track incoming project quotes submitted via the Contact page.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { value: '', label: 'All' },
            { value: 'NEW', label: 'New' },
            { value: 'CONTACTED', label: 'Contacted' },
            { value: 'ARCHIVED', label: 'Archived' },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setFilterStatus(item.value);
                setPage(0);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                filterStatus === item.value
                  ? 'bg-brand-800 text-white'
                  : 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-stone-200" />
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
              <article
                key={lead.id}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-semibold text-stone-900">
                        {lead.name}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          STATUS_BADGE[lead.status]
                        }`}
                      >
                        {lead.status}
                      </span>
                      {lead.serviceType && (
                        <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-[11px] font-medium text-brand-900">
                          {lead.serviceType}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap gap-4 text-xs text-stone-600">
                      <a href={`tel:${lead.phone}`} className="inline-flex items-center gap-1 hover:text-brand-800">
                        <Phone className="h-3.5 w-3.5 text-brand-700" />
                        {lead.phone}
                      </a>
                      <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1 hover:text-brand-800">
                        <Mail className="h-3.5 w-3.5 text-brand-700" />
                        {lead.email}
                      </a>
                      {lead.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-brand-700" />
                          {lead.location}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Change status for ${lead.name}`}
                      value={lead.status}
                      onChange={(e) => void handleStatusChange(lead.id, e.target.value as LeadStatus)}
                      className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-800"
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => void handleDelete(lead.id)}
                      aria-label={`Delete inquiry from ${lead.name}`}
                      className="rounded-xl border border-red-200 p-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 rounded-xl bg-stone-50 p-3.5 text-sm leading-relaxed text-stone-700">
                  {lead.message}
                </p>
              </article>
            ))}
          </div>

          {data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="rounded-full border border-stone-300 px-4 py-1.5 text-xs font-medium disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-stone-600">
                Page {data.page + 1} of {data.totalPages}
              </span>
              <button
                type="button"
                disabled={data.last}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-full border border-stone-300 px-4 py-1.5 text-xs font-medium disabled:opacity-40"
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
