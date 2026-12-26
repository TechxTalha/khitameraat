import { ArrowUpRight, CheckCircle2, MessageCircle, PhoneCall, Send } from 'lucide-react';
import { useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { trackSiteEvent } from '../lib/analytics';
import { ApiError, submitLead } from '../lib/api';
import { parsePakistanMobilePhone, sanitizePakistanPhoneInput } from '../lib/pakistanPhone';
import { findExactPunjabCity } from '../lib/punjabCities';
import { CONSULTATION_POPUP_STORAGE_KEY, ONE_HOUR_MS, setTimedToken } from '../lib/timedStorage';
import type { AiAction } from '../lib/types';
import { PunjabCityCombobox } from './PunjabCityCombobox';

const SCOPE_OPTIONS = ['Home Build', 'Grey Structure', 'Commercial', 'Renovation'] as const;

interface AiDynamicActionCardProps {
  action: AiAction;
  chatSessionId?: string;
  onNavigate?: () => void;
}

function InlineChatCallbackCard({
  action,
  chatSessionId,
}: {
  action: AiAction;
  chatSessionId?: string;
}) {
  const cityFieldId = useId();
  const [expanded, setExpanded] = useState(false);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [citySubmitted, setCitySubmitted] = useState(false);
  const [phone, setPhone] = useState('');
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [scope, setScope] = useState<string>(
    SCOPE_OPTIONS.includes((action.prefillScope ?? '') as (typeof SCOPE_OPTIONS)[number])
      ? (action.prefillScope as string)
      : SCOPE_OPTIONS[0]
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedPhone, setConfirmedPhone] = useState<string | null>(null);

  const cityInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const phoneParse = parsePakistanMobilePhone(phone);

  const handlePhoneChange = (e: ChangeEvent<HTMLInputElement>) => {
    setPhone(sanitizePakistanPhoneInput(e.target.value));
    if (errorMsg) setErrorMsg(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const resolvedCity = findExactPunjabCity(city)?.name ?? '';
    setCitySubmitted(true);
    setPhoneTouched(true);

    if (!cleanName) {
      setErrorMsg('Enter your name.');
      return;
    }
    if (!resolvedCity) {
      setErrorMsg('Select a city from the Punjab dropdown.');
      cityInputRef.current?.focus();
      return;
    }
    if (!phoneParse.valid) {
      setErrorMsg(phoneParse.error ?? 'Enter a valid Pakistani +92 mobile number.');
      phoneInputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      await submitLead({
        name: cleanName,
        phone: phoneParse.internationalFormatted,
        location: resolvedCity,
        serviceType: `Free Consultation · ${scope}`,
        channel: 'CONSULTATION_POPUP',
        chatSessionId,
      });
      setTimedToken(CONSULTATION_POPUP_STORAGE_KEY, ONE_HOUR_MS);
      trackSiteEvent('AI_CHAT_LEAD', { targetLabel: `AI Callback · ${scope}` });
      setConfirmedPhone(phoneParse.internationalFormatted);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : 'Unable to submit right now. Call +92 312 1955286 directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedPhone) {
    return (
      <div className="w-full rounded-xl border border-emerald-600/30 bg-emerald-50/90 p-3 text-xs text-emerald-950">
        <div className="flex items-center gap-2 font-semibold">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
          <span>Callback Request Received</span>
        </div>
        <p className="mt-1 leading-relaxed text-emerald-900">
          Our civil engineer covering <strong>{city}</strong> will contact you on{' '}
          <strong>{confirmedPhone}</strong> shortly.
        </p>
      </div>
    );
  }

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={() => setExpanded(true)}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-brand-950 px-3.5 py-1.5 text-xs font-medium text-white shadow-2xs transition-colors hover:bg-brand-800"
      >
        <PhoneCall className="h-3.5 w-3.5 text-brand-300" aria-hidden="true" />
        <span>{action.label}</span>
      </button>
    );
  }

  const showPhoneInvalid = phoneTouched && !phoneParse.valid;

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full space-y-2.5 rounded-xl border border-sand-border bg-white p-3.5 text-xs shadow-xs"
    >
      <div className="flex items-center justify-between gap-2 border-b border-sand-border pb-2">
        <span className="font-display text-sm font-semibold text-stone-950">
          {action.label}
        </span>
        <button
          type="button"
          onClick={() => setExpanded(false)}
          className="cursor-pointer text-[11px] font-medium text-stone-500 hover:text-stone-900"
        >
          Close
        </button>
      </div>

      {errorMsg && (
        <p className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] text-red-900">
          {errorMsg}
        </p>
      )}

      <div>
        <label className="block text-[11px] font-medium text-stone-600">Your Name *</label>
        <input
          type="text"
          required
          maxLength={120}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Usman Tariq"
          className="mt-1 w-full rounded-md border border-sand-border bg-brand-50/40 px-2.5 py-1.5 text-xs text-stone-900 outline-none focus:border-brand-700 focus:bg-white"
        />
      </div>

      <div>
        <label htmlFor={cityFieldId} className="block text-[11px] font-medium text-stone-600">
          City in Punjab *
        </label>
        <PunjabCityCombobox
          id={cityFieldId}
          value={city}
          onChange={(val) => {
            setCity(val);
            if (val) setCitySubmitted(false);
          }}
          hasError={citySubmitted && !city}
          inputRef={cityInputRef}
          placeholder="Search city (Rawalpindi, Lahore...)"
        />
      </div>

      <div>
        <label className="block text-[11px] font-medium text-stone-600">Phone / WhatsApp *</label>
        <div
          className={`mt-1 flex items-stretch overflow-hidden rounded-md border bg-white ${
            showPhoneInvalid ? 'border-red-400' : 'border-sand-border focus-within:border-brand-700'
          }`}
        >
          <span className="inline-flex shrink-0 items-center border-r border-sand-border bg-travertine/70 px-2.5 text-xs font-semibold text-stone-700">
            +92
          </span>
          <input
            ref={phoneInputRef}
            type="tel"
            inputMode="numeric"
            required
            value={phone}
            onChange={handlePhoneChange}
            onBlur={() => setPhoneTouched(true)}
            placeholder="319 1234567"
            className="w-full min-w-0 bg-transparent px-2.5 py-1.5 text-xs text-stone-900 outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {SCOPE_OPTIONS.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => setScope(opt)}
            className={`cursor-pointer rounded-md border px-2 py-1.5 text-center text-[11px] font-medium transition-colors ${
              scope === opt
                ? 'border-brand-950 bg-brand-950 text-white'
                : 'border-sand-border bg-brand-50/40 text-stone-700 hover:border-brand-700'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md bg-brand-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-brand-800 disabled:opacity-60"
      >
        <Send className="h-3.5 w-3.5" />
        <span>{submitting ? 'Sending...' : 'Request Free Call'}</span>
      </button>
    </form>
  );
}

/** Renders restrained, tactile inline action pills inside an assistant reply. */
export function AiDynamicActionCard({
  action,
  chatSessionId,
  onNavigate,
}: AiDynamicActionCardProps) {
  if (action.type === 'CALLBACK_FORM') {
    return <InlineChatCallbackCard action={action} chatSessionId={chatSessionId} />;
  }

  if (action.type === 'WHATSAPP_SUPPORT') {
    const digits = (action.target ?? '923121955286').replace(/\D/g, '') || '923121955286';
    const textParam = action.whatsappMessage
      ? `?text=${encodeURIComponent(action.whatsappMessage)}`
      : '';
    return (
      <a
        href={`https://wa.me/${digits}${textParam}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          trackSiteEvent('WHATSAPP_CLICK', {
            targetLabel: `AI Chat · ${action.label}`,
          })
        }
        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700/25 bg-emerald-50 px-3.5 py-1.5 text-xs font-medium text-emerald-950 transition-colors hover:bg-emerald-700 hover:text-white"
      >
        <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{action.label}</span>
      </a>
    );
  }

  if (action.type === 'CALL_SUPPORT') {
    const telHref = `tel:${action.target ?? '+923121955286'}`;
    return (
      <a
        href={telHref}
        onClick={() =>
          trackSiteEvent('CALL_CLICK', {
            targetLabel: `AI Chat · ${action.label}`,
          })
        }
        className="inline-flex items-center gap-1.5 rounded-full border border-sand-border bg-white px-3.5 py-1.5 text-xs font-medium text-stone-800 transition-colors hover:border-brand-700 hover:bg-brand-50"
      >
        <PhoneCall className="h-3.5 w-3.5 shrink-0 text-brand-700" aria-hidden="true" />
        <span>{action.label}</span>
      </a>
    );
  }

  if (action.type === 'NAVIGATE_PAGE' && action.target) {
    return (
      <Link
        to={action.target}
        onClick={onNavigate}
        className="inline-flex items-center gap-1 rounded-full border border-sand-border bg-white px-3.5 py-1.5 text-xs font-medium text-stone-800 transition-colors hover:border-brand-700 hover:bg-brand-50"
      >
        <span>{action.label}</span>
        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-brand-700" aria-hidden="true" />
      </Link>
    );
  }

  return null;
}
