import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { trackSiteEvent } from '../lib/analytics';
import { ApiError, submitLead } from '../lib/api';
import { parsePakistanMobilePhone, sanitizePakistanPhoneInput } from '../lib/pakistanPhone';
import { findExactPunjabCity } from '../lib/punjabCities';
import { CONSULTATION_POPUP_STORAGE_KEY, ONE_HOUR_MS, setTimedToken } from '../lib/timedStorage';
import { useTurnstileWidget } from '../lib/useTurnstileWidget';
import { PunjabCityCombobox } from './PunjabCityCombobox';

const PROJECT_TYPES = [
  'Home Build',
  'Grey Structure',
  'Commercial',
  'Renovation',
] as const;

const FIELD_INPUT_CLASS =
  'mt-1.5 w-full rounded-none border border-sand-border bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none transition-colors placeholder:text-stone-400 focus:border-brand-700';

const FIELD_LABEL_CLASS =
  'block text-[10.5px] font-semibold tracking-[0.18em] text-stone-600 uppercase';

interface FreeConsultationFormProps {
  variant: 'popup' | 'page';
  active?: boolean;
  headingId?: string;
  onDismiss?: () => void;
  onSubmitted?: () => void;
}

/**
 * Shared WhatsApp / Phone Free Consultation callback form backing both the Home popup
 * and the dedicated `/consultation` page so validation, Punjab city scoping, and
 * `CONSULTATION_POPUP` CRM routing behave identically in both places.
 */
export function FreeConsultationForm({
  variant,
  active = true,
  headingId,
  onDismiss,
  onSubmitted,
}: FreeConsultationFormProps) {
  const isPopup = variant === 'popup';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [city, setCity] = useState('');
  const [citySubmitAttempted, setCitySubmitAttempted] = useState(false);
  const [projectType, setProjectType] = useState<string>(PROJECT_TYPES[0]);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedSummary, setSubmittedSummary] = useState<{
    name: string;
    phone: string;
    city: string;
  } | null>(null);

  const cityInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const turnstile = useTurnstileWidget({
    active: active && !submittedSummary,
    size: isPopup ? 'compact' : 'normal',
  });

  const phoneParse = parsePakistanMobilePhone(phone);
  const showPhoneInvalid = phoneTouched && !phoneParse.valid;

  const handlePhoneChange = (e: ChangeEvent<HTMLInputElement>) => {
    const sanitized = sanitizePakistanPhoneInput(e.target.value);
    setPhone(sanitized);
    if (errorMsg) {
      setErrorMsg(null);
    }
  };

  const handlePhoneBlur = () => {
    if (!phone.trim()) return;
    setPhoneTouched(true);
    if (phoneParse.valid) {
      setPhone(phoneParse.nationalFormatted);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const resolvedCity = findExactPunjabCity(city)?.name ?? '';
    setPhoneTouched(true);
    setCitySubmitAttempted(true);

    if (!cleanName) {
      setErrorMsg('Please enter your name.');
      return;
    }

    if (!resolvedCity) {
      setErrorMsg('Please select a city from the Punjab dropdown list.');
      cityInputRef.current?.focus();
      return;
    }

    if (!phoneParse.valid) {
      setErrorMsg(phoneParse.error ?? 'Please enter a valid Pakistani mobile number.');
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
        serviceType: `Free Consultation · ${projectType}`,
        channel: 'CONSULTATION_POPUP',
        turnstileToken: turnstile.token || undefined,
      });

      setTimedToken(CONSULTATION_POPUP_STORAGE_KEY, ONE_HOUR_MS);
      if (isPopup) {
        trackSiteEvent('POPUP_SUBMITTED', { targetLabel: `Free Consultation · ${projectType}` });
      }
      onSubmitted?.();
      setSubmittedSummary({
        name: cleanName,
        phone: phoneParse.internationalFormatted,
        city: resolvedCity,
      });
      setName('');
      setPhone('');
      setPhoneTouched(false);
      setCity('');
      setCitySubmitAttempted(false);
      turnstile.reset();
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : 'Unable to send right now. Please call or WhatsApp our engineers on +92 312 1955286.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedSummary) {
    return (
      <div className="relative z-10 py-6 text-center sm:py-8">
        <div className="mx-auto inline-flex h-13 w-13 items-center justify-center rounded-none border border-brand-600/35 bg-brand-100/80 text-brand-700">
          <CheckCircle2 className="h-6 w-6" />
        </div>

        <p className="mt-5 text-[10.5px] font-semibold tracking-[0.22em] text-brand-700 uppercase">
          Free Consultation Scheduled
        </p>

        <h3 className="mt-2 font-display text-2xl font-semibold text-stone-900 sm:text-3xl">
          Our Engineers Will Contact You
        </h3>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-stone-600">
          Thank you, <span className="font-semibold text-stone-900">{submittedSummary.name}</span>.
          Our civil engineer covering{' '}
          <span className="font-semibold text-stone-900">{submittedSummary.city}</span> will call or
          WhatsApp you on{' '}
          <span className="font-semibold text-brand-800">{submittedSummary.phone}</span> shortly to
          guide you personally.
        </p>

        {isPopup && onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            className="mt-7 inline-flex cursor-pointer items-center gap-2 rounded-none border-b-2 border-b-brand-600/80 bg-brand-950 px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:bg-brand-800"
          >
            <span>Return to Website</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-brand-300" />
          </button>
        ) : (
          <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setSubmittedSummary(null)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-none border-b-2 border-b-brand-600/80 bg-brand-950 px-6 py-3 text-xs font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:bg-brand-800"
            >
              <span>Submit Another Request</span>
            </button>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 border-b border-stone-400 pb-0.5 font-display text-lg italic text-stone-900 transition-colors hover:border-brand-700 hover:text-brand-700"
            >
              <span>Inspect Completed Builds</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-brand-700" />
            </Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="relative z-10 flex h-full flex-col justify-between">
      <div>
        {isPopup ? (
          <>
            <div className="inline-flex items-center gap-2 bg-brand-700 px-3 py-1 text-white">
              <svg
                viewBox="0 0 18 14"
                fill="none"
                aria-hidden="true"
                className="h-3.5 w-4 shrink-0 text-brand-200"
              >
                <path d="M1.5 13V6.5L9 1.5L16.5 6.5V13" stroke="currentColor" strokeWidth="1.4" />
                <line x1="9" y1="5" x2="9" y2="13" stroke="currentColor" strokeWidth="1.2" />
              </svg>
              <span className="text-[10px] font-bold tracking-[0.22em] uppercase">
                Free Consultation
              </span>
            </div>

            <h2
              id={headingId}
              className="mt-3 font-display text-[1.7rem] leading-[1.08] font-semibold tracking-tight text-stone-900 sm:text-[2.05rem] md:pr-8 lg:text-[2.25rem]"
            >
              Plan Your Build With <br className="hidden sm:inline" />
              <span className="italic font-medium text-brand-700">Our Civil Engineers.</span>
            </h2>

            <p className="mt-2 text-[13.5px] leading-relaxed text-stone-600 sm:text-sm">
              Leave your details for personal advice on floor plans, grey structure, and realistic
              build costs.
            </p>
          </>
        ) : (
          <div className="border-b border-sand-border pb-4">
            <p className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-brand-700 uppercase">
              <span className="h-1.5 w-1.5 rotate-45 bg-brand-700" aria-hidden="true" />
              WhatsApp &amp; Phone &middot; Free Callback
            </p>
            <h2
              id={headingId}
              className="mt-1.5 font-display text-2xl leading-[1.08] font-semibold tracking-tight text-stone-900 sm:text-3xl"
            >
              Request Free{' '}
              <span className="italic font-medium text-brand-700">Consultation.</span>
            </h2>
            <p className="mt-1.5 text-xs text-stone-600 sm:text-sm">
              Provide your name, Punjab city, and WhatsApp or phone number—our civil engineers will
              reach out personally to guide you at zero cost.
            </p>
          </div>
        )}

        {errorMsg && (
          <p className="mt-3.5 border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-900">
            {errorMsg}
          </p>
        )}

        <div className="mt-4 space-y-3.5 sm:mt-5 sm:space-y-4">
          <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4">
            <div>
              <label htmlFor={`${variant}-consultation-name`} className={FIELD_LABEL_CLASS}>
                Your Name *
              </label>
              <input
                id={`${variant}-consultation-name`}
                type="text"
                autoComplete="name"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className={FIELD_INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor={`${variant}-consultation-city`} className={FIELD_LABEL_CLASS}>
                Your City *
              </label>
              <PunjabCityCombobox
                id={`${variant}-consultation-city`}
                value={city}
                onChange={(selectedCity) => {
                  setCity(selectedCity);
                  if (selectedCity) setCitySubmitAttempted(false);
                }}
                onInteraction={() => {
                  if (errorMsg) setErrorMsg(null);
                }}
                hasError={citySubmitAttempted && !city}
                inputRef={cityInputRef}
                placeholder="Search city in Punjab..."
              />
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <label htmlFor={`${variant}-consultation-phone`} className={FIELD_LABEL_CLASS}>
                Phone / WhatsApp *
              </label>
              {phoneParse.valid && (
                <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-brand-700">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  <span>{phoneParse.internationalFormatted}</span>
                </span>
              )}
            </div>

            <div
              className={`mt-1.5 flex items-stretch border bg-white transition-colors ${
                showPhoneInvalid
                  ? 'border-red-400 focus-within:border-red-600'
                  : 'border-sand-border focus-within:border-brand-700'
              }`}
            >
              <span
                aria-hidden="true"
                className="inline-flex shrink-0 select-none items-center border-r border-sand-border bg-travertine/75 px-3 text-sm font-semibold tracking-wide text-stone-800"
              >
                +92
              </span>
              <input
                ref={phoneInputRef}
                id={`${variant}-consultation-phone`}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                required
                value={phone}
                onChange={handlePhoneChange}
                onBlur={handlePhoneBlur}
                placeholder="319 1234567"
                aria-invalid={showPhoneInvalid ? 'true' : undefined}
                aria-describedby={`${variant}-consultation-phone-hint`}
                className="w-full min-w-0 bg-transparent px-3.5 py-2.5 text-sm text-stone-900 outline-none placeholder:text-stone-400"
              />
            </div>

            <p
              id={`${variant}-consultation-phone-hint`}
              className={`mt-1 text-[11px] ${showPhoneInvalid ? 'text-red-700' : 'text-stone-500'}`}
            >
              {showPhoneInvalid
                ? phoneParse.error
                : 'Starts with 3XX or 03XX (e.g., 319 1234567 or 0319 1234567)'}
            </p>
          </div>

          <div>
            <span className={FIELD_LABEL_CLASS}>
              Project Type <span className="font-normal text-stone-400">&middot; Tap One</span>
            </span>
            <div
              role="radiogroup"
              aria-label="Project type"
              className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-4"
            >
              {PROJECT_TYPES.map((option) => {
                const selected = projectType === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setProjectType(option)}
                    className={`cursor-pointer rounded-none border px-2 py-2.5 text-center text-xs whitespace-nowrap transition-colors ${
                      selected
                        ? 'border-brand-950 bg-brand-950 font-semibold text-white shadow-[inset_0_2px_0_0_#76b335]'
                        : 'border-sand-border bg-white font-medium text-stone-700 hover:border-brand-700/60 hover:text-stone-950'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {turnstile.enabled && <div ref={turnstile.containerRef} className="pt-1" />}
        </div>
      </div>

      <div className="mt-5 sm:mt-6">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-none border-b-2 border-b-brand-500/80 bg-brand-950 px-4 py-3.5 text-[11px] font-semibold tracking-[0.15em] text-white uppercase transition-colors hover:border-b-brand-400 hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60 sm:gap-2.5 sm:px-6 sm:text-xs sm:tracking-[0.2em]"
        >
          <span>{submitting ? 'Submitting...' : 'Request Free Consultation'}</span>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
        </button>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-[11.5px] text-stone-500 sm:mt-3.5 sm:text-xs">
          <span>Personal guidance from our engineers</span>
          {isPopup && onDismiss ? (
            <button
              type="button"
              onClick={onDismiss}
              className="shrink-0 cursor-pointer border-b border-transparent font-medium text-stone-600 transition-colors hover:border-stone-500 hover:text-stone-900"
            >
              Maybe later
            </button>
          ) : (
            <span className="shrink-0 text-stone-500">Free WhatsApp / Phone follow-up</span>
          )}
        </div>
      </div>
    </form>
  );
}
