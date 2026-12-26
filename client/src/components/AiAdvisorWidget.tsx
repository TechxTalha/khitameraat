import { MessageSquareText, RotateCcw, Send, X } from 'lucide-react';
import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { trackSiteEvent } from '../lib/analytics';
import { ApiError, fetchAiPublicConfig, sendAiChatMessage } from '../lib/api';
import type { AiAction } from '../lib/types';
import { useAsyncQuery } from '../lib/useAsyncQuery';
import { AiDynamicActionCard } from './AiDynamicActionCard';

const DEFAULT_WELCOME =
  'Assalam-o-Alaikum! Ask our studio advisor about residential or commercial builds, Grey Structure vs Turnkey, renovation, or 3D design across Punjab — in English or Roman Urdu.';

const DEFAULT_PROMPTS = [
  'How does Grey Structure work?',
  '10 Marla ghar banana hai Rawalpindi mein',
  'Show completed projects',
];

const CHAT_SESSION_STORAGE_KEY = 'khitameraat_ai_chat_session_v1';
const CHAT_MESSAGES_STORAGE_KEY = 'khitameraat_ai_chat_messages_v1';
export const FLOATING_DRAWER_EVENT = 'khi:floating-drawer-open';

interface LocalChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  actions?: AiAction[];
  suggestedPrompts?: string[];
}

function renderFormattedText(content: string): ReactNode {
  const lines = content.split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <Fragment key={lineIdx}>
        {parts.map((part, idx) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
              <strong key={idx} className="font-semibold text-stone-950">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <Fragment key={idx}>{part}</Fragment>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </Fragment>
    );
  });
}

function loadStoredSessionId(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    return window.sessionStorage.getItem(CHAT_SESSION_STORAGE_KEY) || undefined;
  } catch {
    return undefined;
  }
}

function loadStoredMessages(): LocalChatMessage[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(CHAT_MESSAGES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LocalChatMessage[];
    return Array.isArray(parsed) ? parsed.slice(-24) : [];
  } catch {
    return [];
  }
}

/**
 * Standalone warm architectural chat advisor widget (kept completely separate from WhatsApp).
 */
export function AiAdvisorWidget() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  const [sessionId, setSessionId] = useState<string | undefined>(loadStoredSessionId);
  const [messages, setMessages] = useState<LocalChatMessage[]>(loadStoredMessages);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const threadEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const aiConfigQuery = useAsyncQuery('public:ai-config', (signal) => fetchAiPublicConfig(signal));
  const aiConfig = aiConfigQuery.data;
  const aiEnabled = aiConfig ? aiConfig.enabled : true;

  useEffect(() => {
    const handleSiblingOpen = (ev: Event) => {
      const detail = (ev as CustomEvent<string>).detail;
      if (detail && detail !== 'ai') {
        setOpen(false);
      }
    };
    window.addEventListener(FLOATING_DRAWER_EVENT, handleSiblingOpen);
    return () => window.removeEventListener(FLOATING_DRAWER_EVENT, handleSiblingOpen);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if (sessionId) {
        window.sessionStorage.setItem(CHAT_SESSION_STORAGE_KEY, sessionId);
      } else {
        window.sessionStorage.removeItem(CHAT_SESSION_STORAGE_KEY);
      }
      window.sessionStorage.setItem(CHAT_MESSAGES_STORAGE_KEY, JSON.stringify(messages.slice(-24)));
    } catch {
      // ignore storage errors
    }
  }, [sessionId, messages]);

  useEffect(() => {
    if (open) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, messages, sending]);

  if (!aiEnabled) {
    return null;
  }

  const handleToggleOpen = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        window.dispatchEvent(new CustomEvent(FLOATING_DRAWER_EVENT, { detail: 'ai' }));
        trackSiteEvent('AI_CHAT_OPEN', { targetLabel: pathname });
      }
      return next;
    });
  };

  const handleResetChat = () => {
    setSessionId(undefined);
    setMessages([]);
    setChatError(null);
    inputRef.current?.focus();
  };

  const dispatchMessage = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || sending) return;

    const userMsg: LocalChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: clean,
    };

    setMessages((prev) => [...prev, userMsg]);
    setDraft('');
    setChatError(null);
    setSending(true);
    trackSiteEvent('AI_CHAT_MESSAGE', { targetLabel: pathname });

    try {
      const res = await sendAiChatMessage({
        sessionId,
        message: clean,
        currentPage: pathname,
      });

      setSessionId(res.sessionId);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          actions: res.actions,
          suggestedPrompts: res.suggestedPrompts,
        },
      ]);
    } catch (err) {
      setChatError(
        err instanceof ApiError
          ? err.message
          : 'Unable to reach our studio advisor right now. You can use WhatsApp right below.'
      );
    } finally {
      setSending(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void dispatchMessage(draft);
  };

  const lastAssistantMsg = [...messages].reverse().find((m) => m.role === 'assistant');
  const starterPrompts =
    aiConfig && aiConfig.starterPrompts.length > 0 ? aiConfig.starterPrompts : DEFAULT_PROMPTS;
  const quickSuggestions =
    messages.length === 0 ? starterPrompts : (lastAssistantMsg?.suggestedPrompts ?? []);

  return (
    <div className="relative">
      {open && (
        <div
          role="dialog"
          aria-label="KHI Tameraat Project Advisor"
          className="fixed right-3 bottom-[4.5rem] z-50 flex h-[min(76dvh,550px)] w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-2xl border border-sand-border bg-brand-50 shadow-[0_28px_70px_-16px_rgba(24,32,25,0.34)] sm:right-5 sm:bottom-[5.25rem] sm:w-[390px]"
        >
          {/* Warm Editorial Studio Header */}
          <div className="flex items-center justify-between gap-2 border-b border-sand-border bg-white px-4 py-3.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sand-border bg-travertine/70 font-display text-sm font-semibold text-brand-900">
                KT
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-brand-700">KHI Tameraat Studio</p>
                <p className="truncate font-display text-base font-semibold leading-tight text-stone-950">
                  {aiConfig?.assistantName ?? 'Project & Build Advisor'}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetChat}
                  title="New conversation"
                  aria-label="Start new conversation"
                  className="cursor-pointer rounded-full p-1.5 text-stone-500 transition-colors hover:bg-travertine hover:text-stone-900"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close project advisor"
                className="cursor-pointer rounded-full p-1.5 text-stone-500 transition-colors hover:bg-travertine hover:text-stone-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Conversation Thread */}
          <div className="flex-1 space-y-3 overflow-y-auto px-3.5 py-4 sm:px-4">
            <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-sand-border bg-white px-3.5 py-2.5 text-[13px] leading-relaxed text-stone-800 shadow-2xs">
              <p>{aiConfig?.welcomeMessage ?? DEFAULT_WELCOME}</p>
            </div>

            {messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-brand-950 px-3.5 py-2.5 text-[13px] leading-relaxed text-white shadow-2xs">
                      {msg.content}
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="space-y-2">
                  <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-sand-border bg-white px-3.5 py-2.5 text-[13px] leading-relaxed text-stone-800 shadow-2xs">
                    {renderFormattedText(msg.content)}
                  </div>

                  {msg.actions && msg.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {msg.actions.map((action, idx) => (
                        <AiDynamicActionCard
                          key={`${msg.id}-act-${idx}`}
                          action={action}
                          chatSessionId={sessionId}
                          onNavigate={() => setOpen(false)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {sending && (
              <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-sand-border bg-white px-3.5 py-2.5 text-xs text-stone-500">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-700" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-700 [animation-delay:120ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-700 [animation-delay:240ms]" />
              </div>
            )}

            {chatError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900">
                {chatError}
              </div>
            )}

            {quickSuggestions.length > 0 && !sending && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {quickSuggestions.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void dispatchMessage(prompt)}
                    className="cursor-pointer rounded-full border border-sand-border bg-white px-3 py-1.5 text-left text-xs text-stone-700 transition-colors hover:border-brand-700 hover:bg-travertine/50 hover:text-stone-950"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            <div ref={threadEndRef} />
          </div>

          {/* Clean Composer */}
          <form
            onSubmit={handleFormSubmit}
            className="flex items-center gap-2 border-t border-sand-border bg-white px-3 py-2.5"
          >
            <input
              ref={inputRef}
              type="text"
              maxLength={1200}
              value={draft}
              disabled={sending}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write your question (English or Roman Urdu)..."
              aria-label="Ask project advisor"
              className="min-w-0 flex-1 rounded-full border border-sand-border bg-brand-50/70 px-3.5 py-2 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-brand-700 focus:bg-white disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              aria-label="Send message"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-brand-950 text-white transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Send className="h-4 w-4 text-brand-300" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}

      {/* Standalone Editorial Chat Trigger */}
      <button
        type="button"
        onClick={handleToggleOpen}
        aria-label={open ? 'Close Project Advisor' : 'Open Project Advisor Chat'}
        aria-expanded={open}
        className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border border-sand-border bg-white px-4 text-stone-900 shadow-[0_12px_28px_-8px_rgba(24,32,25,0.28)] transition hover:scale-[1.03] hover:border-brand-700 hover:bg-brand-50 focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 focus:outline-none"
      >
        {open ? (
          <>
            <X className="h-4 w-4 text-stone-600" aria-hidden="true" />
            <span className="text-xs font-medium">Close</span>
          </>
        ) : (
          <>
            <MessageSquareText className="h-4 w-4 text-brand-700" aria-hidden="true" />
            <span className="text-xs font-semibold tracking-tight text-stone-900">
              Ask Advisor
            </span>
          </>
        )}
      </button>
    </div>
  );
}
