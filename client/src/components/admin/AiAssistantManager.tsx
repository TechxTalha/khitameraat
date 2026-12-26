import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  FileText,
  History,
  MessageSquare,
  Save,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  fetchAdminAiSettings,
  getAdminAiSessionDetail,
  listAdminAiSessions,
  updateAdminAiSettings,
} from '../../lib/adminApi';
import { ApiError } from '../../lib/api';
import type { AiSessionDetail, AiSettingsUpdateInput } from '../../lib/types';
import { useAsyncQuery } from '../../lib/useAsyncQuery';
import { StatusNotice } from '../StatusNotice';
import {
  ADMIN_BTN_DANGER,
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
  ADMIN_SUCCESS_BANNER,
  formatAdminLabel,
} from './adminUi';

const RECOMMENDED_TRAINING_TEMPLATE = `=== COMPANY PROFILE ===
Name: KHI Tameraat (PVT) LTD
Established: 2010
Head Office: Office # 431, Block D, Satellite Town, Rawalpindi, Punjab, Pakistan
Working Hours: Monday - Saturday, 9:00 AM - 6:00 PM PKT (Sunday site visits by appointment)
Direct Phone & WhatsApp: +92 312 1955286 (Primary Desk) | +92 311 1144888 (Project Support)
Email (formal tenders, collaborations, documents): info@khitameraat.com
Service Region: All across Punjab (Rawalpindi, Lahore, Faisalabad, Multan, Sargodha, Sialkot, Gujranwala, Bahawalpur, Chakwal, Jhelum, Attock, Narowal, and 230+ towns) plus Islamabad.

=== SERVICES & ENGINEERING STANDARDS ===
1. Residential & Commercial Construction (Grey Structure & Full Turnkey):
   - Plot Sizes: 5 Marla, 7 Marla, 10 Marla, 1 Kanal, 2+ Kanal residences, farmhouses, educational campuses, and commercial plazas.
   - Structural Standards: Verified 60-grade deformed steel reinforcement, lab-tested concrete pours, Class-A kiln brick masonry, damp-proof course & basement waterproofing, concealed PPRC plumbing, and organized electrical/MEP conduits.
   - Supervision: Dedicated resident civil engineer stationed on site daily with clear stage milestones.
2. Renovation & Remodeling:
   - Structural alterations, modern exterior elevation uplifts, custom woodwork/millwork, kitchen & bath remodeling, and concealed MEP upgrades.
3. Architectural, Structural & 3D Design + Approvals:
   - Custom floor planning, photorealistic 3D interior & exterior renders, structural working drawings, itemized BOQ costing schedules, and CDA, RDA, DHA, Bahria Town & TMA submission drawings.

=== FREQUENT CLIENT QUESTIONS (FAQ) ===
Q: Do you share exact per-sq-ft rates on chat?
A: Material rates and structural quantities vary by plot size, basement/soil condition, and selected finishes, so our civil engineers review each plot first and prepare an accurate itemized BOQ free of charge.

Q: How do overseas Pakistanis work with KHI Tameraat?
A: Overseas clients receive weekly photo/video progress updates, scheduled WhatsApp briefings with the resident engineer, milestone payment transparency, and verified BOQ documentation.`;

function formatTimestamp(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const EMPTY_FORM: AiSettingsUpdateInput = {
  enabled: true,
  assistantName: 'KHI Engineering Advisor',
  welcomeMessage: '',
  systemInstructions: '',
  trainingData: '',
  starterPrompts: ['', '', '', ''],
  modelName: 'gpt-4o-mini',
  temperature: 0.3,
};

function settingsToFormState(s: {
  enabled: boolean;
  assistantName: string;
  welcomeMessage: string;
  systemInstructions: string;
  trainingData: string;
  starterPrompts: string[];
  modelName: string;
  temperature: number;
}): AiSettingsUpdateInput {
  const prompts = [...(s.starterPrompts ?? [])];
  while (prompts.length < 4) prompts.push('');
  return {
    enabled: s.enabled,
    assistantName: s.assistantName,
    welcomeMessage: s.welcomeMessage,
    systemInstructions: s.systemInstructions,
    trainingData: s.trainingData,
    starterPrompts: prompts.slice(0, 4),
    modelName: s.modelName,
    temperature: s.temperature,
  };
}

/**
 * Full-page Admin AI Engineering Advisor trainer, prompt/toggle controls, and visitor transcript viewer.
 */
export function AiAssistantManager() {
  const [subTab, setSubTab] = useState<'training' | 'logs'>('training');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [draft, setDraft] = useState<AiSettingsUpdateInput | null>(null);
  const [confirmTemplateOpen, setConfirmTemplateOpen] = useState(false);

  const [sessionsPage, setSessionsPage] = useState(0);
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null);
  const [sessionDetail, setSessionDetail] = useState<AiSessionDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const settingsQuery = useAsyncQuery('admin:ai-settings', (signal) => fetchAdminAiSettings(signal));
  const sessionsQuery = useAsyncQuery(
    `admin:ai-sessions:${sessionsPage}`,
    (signal) => listAdminAiSessions(sessionsPage, 20, signal),
    subTab === 'logs'
  );

  const form = draft ?? (settingsQuery.data ? settingsToFormState(settingsQuery.data) : EMPTY_FORM);
  const dirty = draft !== null;

  const updateForm = <K extends keyof AiSettingsUpdateInput>(
    field: K,
    value: AiSettingsUpdateInput[K]
  ) => {
    setDraft((prev) => ({
      ...(prev ?? (settingsQuery.data ? settingsToFormState(settingsQuery.data) : EMPTY_FORM)),
      [field]: value,
    }));
    setSaveSuccess(null);
    setSaveError(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(null);
    setSaveError(null);

    try {
      const cleanPrompts = form.starterPrompts.map((p) => p.trim()).filter(Boolean);
      const updated = await updateAdminAiSettings({
        ...form,
        starterPrompts: cleanPrompts,
      });
      setSaveSuccess(
        `AI training data and settings saved (${formatTimestamp(updated.updatedAt) || 'just now'}). Changes are live immediately.`
      );
      setDraft(null);
      settingsQuery.retry();
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : 'Unable to save AI assistant settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleInsertTemplate = () => {
    if (form.trainingData.trim().length > 0) {
      setConfirmTemplateOpen(true);
      return;
    }
    updateForm('trainingData', RECOMMENDED_TRAINING_TEMPLATE);
  };

  const handleConfirmOverwriteTemplate = () => {
    updateForm('trainingData', RECOMMENDED_TRAINING_TEMPLATE);
    setConfirmTemplateOpen(false);
  };

  const handleOpenSession = async (id: number) => {
    setSelectedSessionId(id);
    setDetailLoading(true);
    setDetailError(null);
    try {
      const detail = await getAdminAiSessionDetail(id);
      setSessionDetail(detail);
    } catch (err) {
      setDetailError(err instanceof ApiError ? err.message : 'Unable to load chat transcript.');
    } finally {
      setDetailLoading(false);
    }
  };

  const settings = settingsQuery.data;
  const trainingLines = form.trainingData ? form.trainingData.split('\n').length : 0;
  const trainingChars = form.trainingData.length;

  return (
    <div className="space-y-6">
      {/* Masthead + Mode Switch */}
      <div className="flex flex-col justify-between gap-4 border-b border-sand-border pb-4 lg:flex-row lg:items-end">
        <div>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-700">
            OpenAI Advisor &amp; Knowledge Base
          </span>
          <h2 className="mt-1 font-display text-2xl font-semibold text-stone-900">
            AI Engineering Assistant
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Train your live website assistant with KHI Tameraat specifications, workflows, and FAQs, or inspect recent client transcripts.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between lg:justify-end">
          {settings && (
            <span
              className={`inline-flex items-center justify-center gap-1.5 rounded-sm border px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                settings.apiKeyConfigured
                  ? 'border-emerald-600/35 bg-emerald-50 text-emerald-900'
                  : 'border-amber-300 bg-amber-50 text-amber-950'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {settings.apiKeyConfigured
                ? 'OpenAI Connected'
                : 'OpenAI Key Not Set (Offline Answers)'}
            </span>
          )}

          <div className="grid w-full grid-cols-2 border border-sand-border bg-white sm:inline-flex sm:w-auto">
            <button
              type="button"
              onClick={() => setSubTab('training')}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 border-r border-sand-border px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                subTab === 'training'
                  ? 'bg-brand-950 text-white'
                  : 'text-stone-600 hover:bg-travertine/60 hover:text-stone-900'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Training Data</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('logs')}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                subTab === 'logs'
                  ? 'bg-brand-950 text-white'
                  : 'text-stone-600 hover:bg-travertine/60 hover:text-stone-900'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              <span>Chat Logs</span>
            </button>
          </div>
        </div>
      </div>

      {subTab === 'training' ? (
        settingsQuery.loading ? (
          <div className={`h-96 ${ADMIN_SKELETON_CLASS}`} />
        ) : settingsQuery.error ? (
          <StatusNotice
            variant="error"
            title="Unable to Load AI Settings"
            message={settingsQuery.error}
            onRetry={settingsQuery.retry}
          />
        ) : (
          <form onSubmit={handleSave} className="space-y-6">
            {saveSuccess && <div className={ADMIN_SUCCESS_BANNER}>{saveSuccess}</div>}
            {saveError && <div className={ADMIN_ERROR_BANNER}>{saveError}</div>}

            {/* Guardrail Policy Notice */}
            <div className="flex items-start gap-3 rounded-sm border border-brand-700/25 bg-brand-100/50 px-4 py-3 text-xs text-brand-950">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
              <div>
                <p className="font-semibold">
                  Built-In Engineering Policy &amp; Dynamic Support Actions Active
                </p>
                <p className="mt-0.5 leading-relaxed text-stone-700">
                  The assistant automatically combines your training text below with live published Projects &amp; Team records, supports English &amp; Roman Urdu, never quotes price figures, and renders live WhatsApp / Callback cards whenever visitors ask for rates or real engineer support.
                </p>
              </div>
            </div>

            {/* Configuration Strip */}
            <div className={`${ADMIN_CARD_CLASS} space-y-5 p-4 sm:p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sand-border pb-4">
                <label className="inline-flex cursor-pointer items-center gap-3 text-sm font-semibold text-stone-900">
                  <input
                    type="checkbox"
                    checked={form.enabled}
                    onChange={(e) => updateForm('enabled', e.target.checked)}
                    className="h-4 w-4 accent-brand-700"
                  />
                  <span>Show AI Chat Assistant on Public Website</span>
                </label>

                <button type="submit" disabled={saving} className={ADMIN_BTN_PRIMARY}>
                  <Save className="h-3.5 w-3.5 text-brand-300" />
                  <span>{saving ? 'Saving...' : dirty ? 'Save Changes' : 'Save Settings'}</span>
                </button>
              </div>

              <div>
                <label htmlFor="ai-assistant-name" className={ADMIN_LABEL_CLASS}>
                  Assistant Display Name *
                </label>
                <input
                  id="ai-assistant-name"
                  type="text"
                  required
                  maxLength={80}
                  value={form.assistantName}
                  onChange={(e) => updateForm('assistantName', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div>
                  <label htmlFor="ai-welcome-msg" className={ADMIN_LABEL_CLASS}>
                    Welcome Message (Shown First Inside Chat) *
                  </label>
                  <textarea
                    id="ai-welcome-msg"
                    rows={3}
                    required
                    maxLength={600}
                    value={form.welcomeMessage}
                    onChange={(e) => updateForm('welcomeMessage', e.target.value)}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="ai-system-instructions" className={ADMIN_LABEL_CLASS}>
                    System Behavior &amp; Tone Instructions *
                  </label>
                  <textarea
                    id="ai-system-instructions"
                    rows={3}
                    required
                    maxLength={8000}
                    value={form.systemInstructions}
                    onChange={(e) => updateForm('systemInstructions', e.target.value)}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <span className={ADMIN_LABEL_CLASS}>
                  Starter Quick-Ask Chips (Shown Above Empty Chat Input)
                </span>
                <div className="mt-1.5 grid gap-2.5 sm:grid-cols-2">
                  {form.starterPrompts.map((prompt, idx) => (
                    <input
                      key={idx}
                      type="text"
                      maxLength={160}
                      placeholder={`Starter question #${idx + 1}`}
                      value={prompt}
                      onChange={(e) => {
                        const next = [...form.starterPrompts];
                        next[idx] = e.target.value;
                        updateForm('starterPrompts', next);
                      }}
                      className="w-full rounded-sm border border-sand-border bg-brand-50/75 px-3.5 py-2 text-xs text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-brand-700 focus:bg-white"
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* FULL-PAGE TRAINING DATA WORKSPACE */}
            <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-6`}>
              <div className="flex flex-col justify-between gap-3 border-b border-sand-border pb-4 sm:flex-row sm:items-end">
                <div>
                  <span className="block text-[9.5px] font-semibold uppercase tracking-[0.22em] text-brand-700">
                    Full-Page Knowledge Editor
                  </span>
                  <h3 className="mt-0.5 font-display text-xl font-semibold text-stone-900">
                    Company Training Data &amp; Practice Knowledge Base
                  </h3>
                  <p className="mt-0.5 text-xs text-stone-500">
                    Write or paste everything the AI should know about KHI Tameraat: material specifications, workflows, CDA/RDA/DHA requirements, timelines, overseas client process, and FAQs.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[11px] font-medium text-stone-500">
                    {trainingLines} lines &middot; {trainingChars.toLocaleString()} chars
                  </span>
                  <button
                    type="button"
                    onClick={handleInsertTemplate}
                    className={ADMIN_BTN_SECONDARY}
                  >
                    Load Template
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="ai-training-data-full" className="sr-only">
                  Full-page AI training data knowledge base
                </label>
                <textarea
                  id="ai-training-data-full"
                  required
                  maxLength={120000}
                  value={form.trainingData}
                  onChange={(e) => updateForm('trainingData', e.target.value)}
                  placeholder="Enter full KHI Tameraat training documentation, engineering rules, FAQs, areas served, grey structure vs turnkey specs, etc..."
                  className="min-h-[460px] w-full resize-y rounded-sm border border-sand-border bg-brand-50/45 p-4 font-mono text-[13px] leading-relaxed text-stone-900 outline-none transition focus:border-brand-700 focus:bg-white sm:min-h-[540px] lg:min-h-[600px]"
                />
              </div>

              <div className="mt-4 flex flex-col items-start justify-between gap-3 border-t border-sand-border pt-4 sm:flex-row sm:items-center">
                <p className="text-xs text-stone-500">
                  {settings?.updatedAt
                    ? `Last saved: ${formatTimestamp(settings.updatedAt)}`
                    : 'Not yet customized from default migration.'}
                </p>

                <button type="submit" disabled={saving} className={ADMIN_BTN_PRIMARY}>
                  <Save className="h-3.5 w-3.5 text-brand-300" />
                  <span>{saving ? 'Saving Training Data...' : 'Save Training Data & Settings'}</span>
                </button>
              </div>
            </div>
          </form>
        )
      ) : sessionsQuery.loading ? (
        <div className={`h-72 ${ADMIN_SKELETON_CLASS}`} />
      ) : sessionsQuery.error ? (
        <StatusNotice
          variant="error"
          title="Unable to Load Chat Logs"
          message={sessionsQuery.error}
          onRetry={sessionsQuery.retry}
        />
      ) : !sessionsQuery.data || sessionsQuery.data.content.length === 0 ? (
        <StatusNotice
          variant="empty"
          title="No AI Chat Conversations Yet"
          message="Visitor conversations from the public Ask Advisor widget will appear here with intents and linked consultation leads."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left Pane: Recent Visitor Sessions */}
          <div className="space-y-3 lg:col-span-5">
            {sessionsQuery.data.content.map((session) => {
              const selected = selectedSessionId === session.id;
              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => void handleOpenSession(session.id)}
                  className={`w-full cursor-pointer rounded-sm border p-4 text-left transition-colors ${
                    selected
                      ? 'border-brand-700 bg-white ring-1 ring-brand-700/30'
                      : 'border-sand-border bg-white hover:border-brand-600'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {session.lastIntent && (
                        <span className="rounded-sm bg-brand-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-800">
                          {formatAdminLabel(session.lastIntent)}
                        </span>
                      )}
                      {session.leadId && (
                        <span className="inline-flex items-center gap-1 rounded-sm border border-emerald-600/35 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-900">
                          <CheckCircle2 className="h-3 w-3" />
                          Lead #{session.leadId}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-stone-400">
                      {session.messageCount} msgs
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-sm font-medium text-stone-900">
                    {session.summary || 'General inquiry'}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500">
                    <span>Page: {session.lastPagePath || '/'}</span>
                    <span>{formatTimestamp(session.updatedAt)}</span>
                  </div>
                </button>
              );
            })}

            {sessionsQuery.data.totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={sessionsPage === 0}
                  onClick={() => setSessionsPage((p) => Math.max(0, p - 1))}
                  className={ADMIN_BTN_SECONDARY}
                >
                  Previous
                </button>
                <span className="text-xs font-medium text-stone-600">
                  {sessionsQuery.data.page + 1} / {sessionsQuery.data.totalPages}
                </span>
                <button
                  type="button"
                  disabled={sessionsQuery.data.last}
                  onClick={() => setSessionsPage((p) => p + 1)}
                  className={ADMIN_BTN_SECONDARY}
                >
                  Next
                </button>
              </div>
            )}
          </div>

          {/* Right Pane: Full Conversation Transcript */}
          <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-6 lg:col-span-7`}>
            {!selectedSessionId ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center text-center text-stone-500">
                <MessageSquare className="h-7 w-7 text-brand-700" />
                <p className="mt-3 font-display text-lg font-semibold text-stone-900">
                  Select a Chat Session
                </p>
                <p className="mt-1 max-w-xs text-xs">
                  Click any conversation on the left to inspect visitor questions, AI replies, and dynamic actions shown.
                </p>
              </div>
            ) : detailLoading ? (
              <div className={`h-64 ${ADMIN_SKELETON_CLASS}`} />
            ) : detailError || !sessionDetail ? (
              <StatusNotice
                variant="error"
                title="Unable to Load Transcript"
                message={detailError ?? 'Session detail unavailable.'}
              />
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand-border pb-3">
                  <div>
                    <span className="block text-[9.5px] font-semibold uppercase tracking-[0.2em] text-brand-700">
                      Session Transcript
                    </span>
                    <h3 className="font-display text-lg font-semibold text-stone-900">
                      {sessionDetail.summary || 'Visitor Conversation'}
                    </h3>
                  </div>
                  {sessionDetail.leadId && (
                    <span className="inline-flex items-center gap-1 rounded-sm border border-emerald-600/35 bg-emerald-50 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-emerald-900">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Linked Lead #{sessionDetail.leadId}
                    </span>
                  )}
                </div>

                <div className="max-h-[540px] space-y-3 overflow-y-auto pr-1">
                  {sessionDetail.messages.map((msg) => {
                    const isUser = msg.role === 'USER';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[90%] rounded-sm border px-3.5 py-2.5 text-sm leading-relaxed sm:max-w-[85%] ${
                            isUser
                              ? 'border-brand-950 bg-brand-950 text-white'
                              : 'border-sand-border bg-brand-50/75 text-stone-800'
                          }`}
                        >
                          <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] opacity-70">
                            {!isUser && <Bot className="h-3 w-3 text-brand-700" />}
                            <span>{isUser ? 'Visitor' : 'AI Assistant'}</span>
                            <span>&middot;</span>
                            <span>{formatTimestamp(msg.createdAt)}</span>
                          </div>
                          <p className="whitespace-pre-wrap">{msg.content}</p>

                          {!isUser && msg.actions && msg.actions.length > 0 && (
                            <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-sand-border/80 pt-2">
                              {msg.actions.map((act, idx) => (
                                <span
                                  key={`${act.type}-${idx}`}
                                  className="rounded-sm border border-brand-700/30 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-800"
                                >
                                  {act.type}: {act.label}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {confirmTemplateOpen && (
        <div
          className={ADMIN_MODAL_BACKDROP}
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-template-title"
        >
          <div className={`${ADMIN_MODAL_PANEL} max-w-md`}>
            <div className={ADMIN_MODAL_HEADER}>
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-amber-100 text-amber-800">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-800">
                    Overwrite Warning
                  </p>
                  <h3
                    id="confirm-template-title"
                    className="font-display text-lg font-semibold leading-tight text-stone-900"
                  >
                    Replace Existing Training Data?
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setConfirmTemplateOpen(false)}
                aria-label="Cancel template load"
                className="cursor-pointer rounded-sm p-1 text-stone-400 transition-colors hover:bg-white hover:text-stone-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 p-4 sm:p-6">
              <p className="text-sm leading-relaxed text-stone-700">
                You already have training data entered ({trainingLines}{' '}
                {trainingLines === 1 ? 'line' : 'lines'} &middot; {trainingChars.toLocaleString()}{' '}
                chars). Loading the starter template will overwrite it, and your{' '}
                <strong className="font-semibold text-stone-950">
                  previous training data will be lost
                </strong>
                .
              </p>
              <p className="rounded-sm border border-sand-border bg-brand-50/75 px-3 py-2 text-xs text-stone-600">
                Changes stay only in the editor box until you click Save Training Data &amp; Settings.
              </p>

              <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setConfirmTemplateOpen(false)}
                  className={ADMIN_BTN_SECONDARY}
                >
                  Keep Current Data
                </button>
                <button
                  type="button"
                  onClick={handleConfirmOverwriteTemplate}
                  className={ADMIN_BTN_DANGER}
                >
                  Replace &amp; Load Template
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
