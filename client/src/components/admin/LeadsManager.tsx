import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Pencil,
  Phone,
  Trash2,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  deleteAdminLead,
  exportVerifiedConsultationsCsv,
  listAdminLeads,
  updateAdminLeadStatus,
} from '../../lib/adminApi';
import { ApiError } from '../../lib/api';
import { toWhatsAppDigits } from '../../lib/pakistanPhone';
import type { LeadChannel, LeadRecord, LeadStatus } from '../../lib/types';
import { useAsyncQuery } from '../../lib/useAsyncQuery';
import { StatusNotice } from '../StatusNotice';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_ERROR_BANNER,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_MODAL_BACKDROP,
  ADMIN_MODAL_HEADER,
  ADMIN_MODAL_PANEL,
  ADMIN_SKELETON_CLASS,
  formatAdminLabel,
} from './adminUi';

const STATUS_BADGE: Record<LeadStatus, string> = {
  NEW: 'border border-amber-300/70 bg-amber-50 text-amber-900',
  CONTACTED: 'border border-brand-600/35 bg-brand-100 text-brand-900',
  VERIFIED: 'border border-emerald-600/40 bg-emerald-50 text-emerald-900',
  ARCHIVED: 'border border-sand-border bg-travertine text-stone-700',
};

const CHANNEL_TABS: readonly {
  id: LeadChannel;
  label: string;
  subtitle: string;
}[] = [
  {
    id: 'CONSULTATION_POPUP',
    label: 'Free Consultations',
    subtitle: 'Phone / WhatsApp callbacks submitted from Home. Mark real prospects as Verified with response notes, or delete invalid entries.',
  },
  {
    id: 'CONTACT_EMAIL',
    label: 'Email Inquiries',
    subtitle: 'Written project queries and partnership proposals sent from the Contact page email form.',
  },
];

const CONSULTATION_STATUS_FILTERS: readonly { value: string; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'NEW', label: 'New' },
  { value: 'CONTACTED', label: 'Contacted' },
  { value: 'VERIFIED', label: 'Verified' },
];

const EMAIL_STATUS_FILTERS: readonly { value: string; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'NEW', label: 'New' },
  { value: 'CONTACTED', label: 'Contacted' },
  { value: 'ARCHIVED', label: 'Archived' },
];

const DEFAULT_CUSTOM_REPLY =
  'Our engineering team has reviewed your inquiry and would be happy to guide you on plot plans, grey structure, and realistic cost estimates. When would you be available for a quick call?';

function resolveChannel(rawChannel: string | null): LeadChannel {
  return rawChannel === 'CONTACT_EMAIL' ? 'CONTACT_EMAIL' : 'CONSULTATION_POPUP';
}

function buildWhatsAppReplyMessage(lead: LeadRecord, customReply: string): string {
  const details = [
    `Name: ${lead.name}`,
    lead.serviceType ? `Scope: ${lead.serviceType}` : null,
    lead.location ? `City: ${lead.location}` : null,
    lead.phone ? `Phone: ${lead.phone}` : null,
    lead.email ? `Email: ${lead.email}` : null,
    lead.message ? `Note: ${lead.message}` : null,
  ].filter(Boolean);

  const sections = [
    `Assalam-o-Alaikum ${lead.name},`,
    'Thank you for connecting with KHI Tameraat (Architects & Civil Engineers).',
    `*Your Submitted Details:*\n${details.join('\n')}`,
  ];

  const cleanReply = customReply.trim();
  if (cleanReply) {
    sections.push(cleanReply);
  }

  sections.push('Regards,\nKHI Tameraat Engineering Desk');
  return sections.join('\n\n');
}

function formatSubmittedAt(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Admin lead management split into isolated channels: Free Consultations (with Verified
 * comment workflow + CSV export and WhatsApp reply composer) and Email Inquiries.
 */
export function LeadsManager() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeChannel = resolveChannel(searchParams.get('channel'));
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [page, setPage] = useState(0);
  const [actionError, setActionError] = useState<string | null>(null);
  const [exportingCsv, setExportingCsv] = useState(false);

  const [replyLead, setReplyLead] = useState<LeadRecord | null>(null);
  const [customReply, setCustomReply] = useState<string>(DEFAULT_CUSTOM_REPLY);
  const [markContacted, setMarkContacted] = useState<boolean>(true);
  const [copiedReply, setCopiedReply] = useState<boolean>(false);

  const [verifyLead, setVerifyLead] = useState<LeadRecord | null>(null);
  const [verifyComment, setVerifyComment] = useState<string>('');
  const [verifyCommentError, setVerifyCommentError] = useState<string | null>(null);
  const [savingVerify, setSavingVerify] = useState(false);

  const { data, error, loading, retry } = useAsyncQuery(
    `admin:leads:${activeChannel}:${filterStatus}:${page}`,
    (signal) => listAdminLeads(activeChannel, filterStatus || undefined, page, 20, signal)
  );

  const isConsultationChannel = activeChannel === 'CONSULTATION_POPUP';
  const statusFilterOptions = isConsultationChannel ? CONSULTATION_STATUS_FILTERS : EMAIL_STATUS_FILTERS;

  const selectChannel = (channel: LeadChannel) => {
    setSearchParams({ tab: 'leads', channel }, { replace: true });
    setFilterStatus('');
    setPage(0);
    setReplyLead(null);
    setVerifyLead(null);
  };

  const openVerifyModal = (lead: LeadRecord) => {
    setVerifyLead(lead);
    setVerifyComment(lead.adminComment ?? '');
    setVerifyCommentError(null);
    setActionError(null);
  };

  const closeVerifyModal = () => {
    if (savingVerify) return;
    setVerifyLead(null);
    setVerifyCommentError(null);
  };

  const handleStatusSelection = async (lead: LeadRecord, nextStatus: LeadStatus) => {
    if (isConsultationChannel && nextStatus === 'VERIFIED') {
      openVerifyModal(lead);
      return;
    }

    setActionError(null);
    try {
      await updateAdminLeadStatus(lead.id, nextStatus);
      retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to update status.');
    }
  };

  const handleVerifySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!verifyLead) return;

    const cleanComment = verifyComment.trim();
    if (!cleanComment) {
      setVerifyCommentError('Please enter a verification comment holding the client response details.');
      return;
    }

    setSavingVerify(true);
    setVerifyCommentError(null);
    try {
      await updateAdminLeadStatus(verifyLead.id, 'VERIFIED', cleanComment);
      setVerifyLead(null);
      retry();
    } catch (err) {
      setVerifyCommentError(err instanceof ApiError ? err.message : 'Unable to mark consultation as verified.');
    } finally {
      setSavingVerify(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this inquiry permanently?')) return;
    setActionError(null);
    try {
      await deleteAdminLead(id);
      retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to delete lead.');
    }
  };

  const handleExportVerifiedCsv = async () => {
    setExportingCsv(true);
    setActionError(null);
    try {
      const { blob, filename } = await exportVerifiedConsultationsCsv();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to export Verified CSV.');
    } finally {
      setExportingCsv(false);
    }
  };

  const openWhatsAppComposer = (lead: LeadRecord) => {
    setReplyLead(lead);
    setCustomReply(DEFAULT_CUSTOM_REPLY);
    setMarkContacted(lead.status === 'NEW');
    setCopiedReply(false);
    setActionError(null);
  };

  const closeWhatsAppComposer = () => {
    setReplyLead(null);
    setCopiedReply(false);
  };

  const activeWaDigits = replyLead ? toWhatsAppDigits(replyLead.phone) : null;
  const formattedWhatsAppDraft = replyLead ? buildWhatsAppReplyMessage(replyLead, customReply) : '';

  const handleCopyDraft = async () => {
    if (!formattedWhatsAppDraft) return;
    try {
      await navigator.clipboard.writeText(formattedWhatsAppDraft);
      setCopiedReply(true);
      window.setTimeout(() => setCopiedReply(false), 2000);
    } catch {
      setActionError('Unable to copy automatically. Please copy from the preview box.');
    }
  };

  const handleSendViaWhatsApp = async () => {
    if (!replyLead || !activeWaDigits) return;
    const targetUrl = `https://wa.me/${activeWaDigits}?text=${encodeURIComponent(formattedWhatsAppDraft)}`;
    window.open(targetUrl, '_blank', 'noopener,noreferrer');

    if (markContacted && replyLead.status === 'NEW') {
      try {
        await updateAdminLeadStatus(replyLead.id, 'CONTACTED');
        retry();
      } catch (err) {
        setActionError(err instanceof ApiError ? err.message : 'Unable to update status.');
      }
    }
    closeWhatsAppComposer();
  };

  const activeChannelMeta = CHANNEL_TABS.find((t) => t.id === activeChannel) ?? CHANNEL_TABS[0];

  return (
    <div className="space-y-6">
      {/* Segregated Lead Channels — Free Consultations vs Email Inquiries */}
      <div className="flex flex-col gap-4 border-b border-sand-border pb-5">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center lg:gap-4">
          <div className="grid w-full grid-cols-2 border border-sand-border bg-white sm:inline-flex sm:w-auto">
            {CHANNEL_TABS.map((tab) => {
              const selected = tab.id === activeChannel;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => selectChannel(tab.id)}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 border-r border-sand-border px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors last:border-r-0 sm:gap-2 sm:px-5 sm:text-[11px] sm:tracking-[0.16em] ${
                    selected
                      ? 'bg-brand-950 text-white'
                      : 'text-stone-600 hover:bg-travertine/70 hover:text-stone-900'
                  }`}
                >
                  {tab.id === 'CONSULTATION_POPUP' ? (
                    <Phone className={`h-3.5 w-3.5 shrink-0 ${selected ? 'text-brand-300' : 'text-brand-700'}`} />
                  ) : (
                    <Mail className={`h-3.5 w-3.5 shrink-0 ${selected ? 'text-brand-300' : 'text-brand-700'}`} />
                  )}
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <div className="grid w-full grid-cols-4 border border-sand-border bg-white sm:flex sm:w-auto">
              {statusFilterOptions.map((item) => {
                const active = filterStatus === item.value;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setFilterStatus(item.value);
                      setPage(0);
                    }}
                    className={`cursor-pointer border-r border-sand-border px-2 py-2 text-center text-[9.5px] font-semibold uppercase tracking-[0.12em] transition-colors last:border-r-0 sm:px-3.5 sm:text-[10px] sm:tracking-[0.16em] ${
                      active
                        ? 'bg-brand-700 text-white'
                        : 'text-stone-600 hover:bg-travertine/60 hover:text-stone-900'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {isConsultationChannel && (
              <button
                type="button"
                disabled={exportingCsv}
                onClick={() => void handleExportVerifiedCsv()}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-sm border border-brand-700/40 bg-white px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-brand-800 transition-colors hover:bg-brand-950 hover:text-white disabled:cursor-not-allowed disabled:opacity-55 sm:w-auto"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                <span>{exportingCsv ? 'Exporting...' : 'Export Verified CSV'}</span>
              </button>
            )}
          </div>
        </div>

        <div>
          <h2 className="font-display text-2xl font-semibold text-stone-900">
            {activeChannelMeta.label}
          </h2>
          <p className="mt-0.5 text-xs text-stone-500">{activeChannelMeta.subtitle}</p>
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
          title={
            isConsultationChannel
              ? filterStatus === 'VERIFIED'
                ? 'No Verified Consultations Yet'
                : 'No Free Consultation Requests'
              : 'No Email Inquiries'
          }
          message={
            isConsultationChannel
              ? 'Callback details submitted through the Home Free Consultation popup will appear here.'
              : 'Email messages submitted via the Contact page will appear here.'
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {data.content.map((lead) => {
              const waDigits = isConsultationChannel ? toWhatsAppDigits(lead.phone) : null;
              const submittedLabel = formatSubmittedAt(lead.createdAt);
              const selectValue =
                isConsultationChannel && lead.status === 'ARCHIVED' ? 'VERIFIED' : lead.status;

              return (
                <article key={lead.id} className={`${ADMIN_CARD_CLASS} p-4 sm:p-6`}>
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start sm:gap-6">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-xl font-semibold leading-tight text-stone-900">
                        {lead.name}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-sm px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                            STATUS_BADGE[selectValue]
                          }`}
                        >
                          {selectValue === 'VERIFIED' && <CheckCircle2 className="h-3 w-3" />}
                          <span>{formatAdminLabel(selectValue)}</span>
                        </span>
                        {lead.serviceType && (
                          <span className="shrink-0 rounded-sm border border-sand-border bg-brand-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-800">
                            {lead.serviceType}
                          </span>
                        )}
                        {submittedLabel && (
                          <span className="text-[11px] text-stone-400">
                            {submittedLabel}
                          </span>
                        )}
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-stone-600">
                        {lead.phone && (
                          <a
                            href={`tel:${lead.phone.replace(/\s+/g, '')}`}
                            className="inline-flex items-center gap-1.5 hover:text-brand-800"
                          >
                            <Phone className="h-3.5 w-3.5 text-brand-700" />
                            {lead.phone}
                          </a>
                        )}
                        {lead.email && (
                          <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1.5 hover:text-brand-800">
                            <Mail className="h-3.5 w-3.5 text-brand-700" />
                            {lead.email}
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

                    <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
                      {isConsultationChannel && waDigits && (
                        <button
                          type="button"
                          onClick={() => openWhatsAppComposer(lead)}
                          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-sm border border-brand-700/35 bg-brand-100/80 px-3 py-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] whitespace-nowrap text-brand-900 transition-colors hover:bg-brand-700 hover:text-white sm:flex-none sm:text-[11px] sm:tracking-[0.14em]"
                        >
                          <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>Reply on WhatsApp</span>
                        </button>
                      )}
                      {activeChannel === 'CONTACT_EMAIL' && lead.email && (
                        <a
                          href={`mailto:${lead.email}?subject=${encodeURIComponent(`Re: ${lead.serviceType ?? 'KHI Tameraat Inquiry'}`)}`}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm border border-sand-border bg-white px-3 py-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] whitespace-nowrap text-stone-700 transition-colors hover:border-brand-700 hover:text-brand-800 sm:flex-none sm:text-[11px] sm:tracking-[0.14em]"
                        >
                          <Mail className="h-3.5 w-3.5 shrink-0 text-brand-700" />
                          <span>Reply Email</span>
                        </a>
                      )}
                      <select
                        aria-label={`Change status for ${lead.name}`}
                        value={selectValue}
                        onChange={(e) => void handleStatusSelection(lead, e.target.value as LeadStatus)}
                        className="rounded-sm border border-sand-border bg-brand-50/75 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-800 outline-none focus:border-brand-700"
                      >
                        <option value="NEW">New</option>
                        <option value="CONTACTED">Contacted</option>
                        {isConsultationChannel ? (
                          <option value="VERIFIED">Verified</option>
                        ) : (
                          <option value="ARCHIVED">Archived</option>
                        )}
                      </select>
                      <button
                        type="button"
                        onClick={() => void handleDelete(lead.id)}
                        title="Delete inquiry"
                        aria-label={`Delete inquiry from ${lead.name}`}
                        className="cursor-pointer rounded-sm border border-red-200 bg-white p-2 text-red-700 transition-colors hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {lead.message && (
                    <p className="mt-4 border-l-2 border-brand-700/70 bg-travertine/45 px-4 py-3 text-sm leading-relaxed text-stone-700">
                      {lead.message}
                    </p>
                  )}

                  {isConsultationChannel && lead.adminComment && (
                    <div className="mt-4 flex flex-col items-start justify-between gap-3 border-l-2 border-emerald-600/70 bg-emerald-50/60 px-3.5 py-3 sm:flex-row sm:gap-4 sm:px-4">
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-800">
                          Verification Response Note
                        </p>
                        <p className="mt-1 break-words text-sm leading-relaxed text-stone-800">
                          {lead.adminComment}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openVerifyModal(lead)}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-sm border border-emerald-600/30 bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-800 transition-colors hover:bg-emerald-700 hover:text-white"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Edit Note</span>
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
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

      {/* Verify Free Consultation & Record Response Comment Modal */}
      {verifyLead && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="verify-lead-title"
          className={ADMIN_MODAL_BACKDROP}
          onClick={closeVerifyModal}
        >
          <form
            onSubmit={handleVerifySubmit}
            onClick={(e) => e.stopPropagation()}
            className={`${ADMIN_MODAL_PANEL} max-w-lg`}
          >
            <div className={ADMIN_MODAL_HEADER}>
              <div>
                <span className="block text-[9.5px] font-semibold uppercase tracking-[0.22em] text-brand-700">
                  Consultation Verification
                </span>
                <h3 id="verify-lead-title" className="mt-0.5 font-display text-xl font-semibold text-stone-900">
                  Mark Verified &mdash; {verifyLead.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeVerifyModal}
                aria-label="Close verification modal"
                className="rounded-sm border border-sand-border bg-white p-1.5 text-stone-500 transition-colors hover:text-stone-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
              <div className="flex flex-wrap gap-x-5 gap-y-1.5 rounded-sm border border-sand-border bg-brand-50/75 px-3.5 py-3 text-xs text-stone-700 sm:px-4">
                {verifyLead.phone && (
                  <span>
                    <strong className="text-stone-900">Phone:</strong> {verifyLead.phone}
                  </span>
                )}
                {verifyLead.location && (
                  <span>
                    <strong className="text-stone-900">City:</strong> {verifyLead.location}
                  </span>
                )}
                {verifyLead.serviceType && (
                  <span>
                    <strong className="text-stone-900">Scope:</strong> {verifyLead.serviceType}
                  </span>
                )}
              </div>

              <div>
                <label htmlFor="verify-admin-comment" className={ADMIN_LABEL_CLASS}>
                  Verification Comment / Response Data *
                </label>
                <textarea
                  id="verify-admin-comment"
                  rows={4}
                  required
                  maxLength={4000}
                  value={verifyComment}
                  onChange={(e) => {
                    setVerifyComment(e.target.value);
                    if (verifyCommentError) setVerifyCommentError(null);
                  }}
                  placeholder="Record response details from your call or WhatsApp chat (e.g., plot size, budget, timeline, next follow-up)..."
                  className={ADMIN_INPUT_CLASS}
                />
                {verifyCommentError && (
                  <p className="mt-1.5 text-xs font-medium text-red-700">{verifyCommentError}</p>
                )}
                <p className="mt-1.5 text-[11px] text-stone-500">
                  Saved on this verified record and included in the Verified Consultations CSV export.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-sand-border bg-brand-50/75 px-4 py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:gap-3 sm:px-6 sm:py-4">
              <button
                type="button"
                disabled={savingVerify}
                onClick={closeVerifyModal}
                className={ADMIN_BTN_SECONDARY}
              >
                Cancel
              </button>
              <button type="submit" disabled={savingVerify} className={ADMIN_BTN_PRIMARY}>
                <CheckCircle2 className="h-4 w-4 text-brand-300" />
                <span>{savingVerify ? 'Saving...' : 'Mark as Verified'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Pre-filled Admin WhatsApp Reply Composer Modal */}
      {replyLead && activeWaDigits && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-reply-title"
          className={ADMIN_MODAL_BACKDROP}
          onClick={closeWhatsAppComposer}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`${ADMIN_MODAL_PANEL} max-w-xl`}
          >
            <div className={ADMIN_MODAL_HEADER}>
              <div>
                <span className="block text-[9.5px] font-semibold uppercase tracking-[0.22em] text-brand-700">
                  Direct Client Follow-Up
                </span>
                <h3 id="wa-reply-title" className="mt-0.5 font-display text-xl font-semibold text-stone-900">
                  Reply on WhatsApp &mdash; {replyLead.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeWhatsAppComposer}
                aria-label="Close WhatsApp reply composer"
                className="rounded-sm border border-sand-border bg-white p-1.5 text-stone-500 transition-colors hover:text-stone-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
              <div className="flex flex-wrap gap-x-5 gap-y-1.5 rounded-sm border border-sand-border bg-brand-50/75 px-3.5 py-3 text-xs text-stone-700 sm:px-4">
                <span>
                  <strong className="text-stone-900">Phone:</strong> {replyLead.phone}
                </span>
                {replyLead.location && (
                  <span>
                    <strong className="text-stone-900">City:</strong> {replyLead.location}
                  </span>
                )}
                {replyLead.serviceType && (
                  <span>
                    <strong className="text-stone-900">Scope:</strong> {replyLead.serviceType}
                  </span>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="wa-custom-reply" className={ADMIN_LABEL_CLASS}>
                    Your Custom Reply
                  </label>
                  <button
                    type="button"
                    onClick={() => setCustomReply('')}
                    className="cursor-pointer text-[10.5px] font-medium text-stone-500 underline-offset-2 hover:text-stone-900 hover:underline"
                  >
                    Clear custom text
                  </button>
                </div>
                <textarea
                  id="wa-custom-reply"
                  rows={3}
                  value={customReply}
                  onChange={(e) => setCustomReply(e.target.value)}
                  placeholder="Write your personalized engineering guidance or schedule request..."
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className={ADMIN_LABEL_CLASS}>Pre-filled WhatsApp Message Preview</span>
                  <button
                    type="button"
                    onClick={() => void handleCopyDraft()}
                    className="inline-flex cursor-pointer items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-brand-700 hover:text-brand-900"
                  >
                    {copiedReply ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Text</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="mt-1.5 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-sm border border-sand-border bg-travertine/55 p-3.5 font-sans text-xs leading-relaxed text-stone-800">
                  {formattedWhatsAppDraft}
                </pre>
              </div>

              {replyLead.status === 'NEW' && (
                <label className="flex cursor-pointer items-center gap-2.5 text-xs text-stone-700">
                  <input
                    type="checkbox"
                    checked={markContacted}
                    onChange={(e) => setMarkContacted(e.target.checked)}
                    className="h-4 w-4 accent-brand-700"
                  />
                  <span>Automatically mark inquiry status as Contacted when opening WhatsApp</span>
                </label>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-sand-border bg-brand-50/75 px-4 py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:gap-3 sm:px-6 sm:py-4">
              <button type="button" onClick={closeWhatsAppComposer} className={ADMIN_BTN_SECONDARY}>
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleSendViaWhatsApp()}
                className={ADMIN_BTN_PRIMARY}
              >
                <MessageCircle className="h-4 w-4 text-brand-300" />
                <span>Open in WhatsApp</span>
                <ExternalLink className="h-3.5 w-3.5 text-brand-300" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
