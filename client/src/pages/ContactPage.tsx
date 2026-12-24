import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { PageHeaderBackdrop } from '../components/PageHeaderBackdrop';
import { PageMeta } from '../components/PageMeta';
import { ApiError, submitLead } from '../lib/api';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY ?? '').trim();

const SERVICE_OPTIONS = [
  'Residential Construction',
  'Commercial Construction',
  'Renovation & Remodeling',
  'Architectural & 3D Design',
  'Consultation / BOQ Estimate',
] as const;

const STUDIO_CHANNELS = [
  {
    icon: Phone,
    title: 'Direct Phone Lines',
    primary: '+92 312 1955286',
    secondary: '+92 311 1144888',
    href: 'tel:+923121955286',
  },
  {
    icon: Mail,
    title: 'Studio Email',
    primary: 'info@khitameraat.com',
    secondary: 'Consultations, BOQs & architectural sets',
    href: 'mailto:info@khitameraat.com',
  },
  {
    icon: MapPin,
    title: 'Head Office',
    primary: 'Office # 431, Block D',
    secondary: 'Satellite Town, Rawalpindi',
    href: null,
  },
  {
    icon: Clock,
    title: 'Visiting Hours',
    primary: 'Mon – Sat · 9:00 AM – 6:00 PM',
    secondary: 'Sunday: Closed (Site Visits by Appt)',
    href: null,
  },
] as const;

const SOCIAL_CHANNELS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/khitameraat/' },
  { label: 'Instagram', href: 'https://www.instagram.com/khitameraat' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@khi.tameraat' },
  { label: 'Facebook', href: 'https://www.facebook.com/share/14Ubg4LPtra/' },
] as const;

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceType, setServiceType] = useState<string>(SERVICE_OPTIONS[0]);
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !turnstileRef.current) return;

    const renderWidget = () => {
      if (!window.turnstile || !turnstileRef.current || widgetIdRef.current) return;
      widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        callback: (token) => setTurnstileToken(token),
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      });
    };

    if (window.turnstile) {
      renderWidget();
      return;
    }

    const scriptId = 'cf-turnstile-script';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    script.addEventListener('load', renderWidget);

    return () => {
      script?.removeEventListener('load', renderWidget);
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setFieldErrors({});
    setSubmittedMsg(null);

    try {
      const response = await submitLead({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        serviceType,
        location: location.trim() || undefined,
        message: message.trim(),
        turnstileToken: turnstileToken || undefined,
      });

      setSubmittedMsg(response.message);
      setName('');
      setEmail('');
      setPhone('');
      setLocation('');
      setMessage('');
      setTurnstileToken('');
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setErrorMsg('Unable to submit your inquiry right now. Please call or WhatsApp us.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-brand-50">
      <PageMeta
        title="Contact & Studio Inquiry"
        description="Contact KHI Tameraat (PVT) LTD in Satellite Town, Rawalpindi for residential construction, commercial projects, renovation, and architectural design."
        canonicalPath="/contact"
      />

      {/* Sculptural Split Masthead */}
      <section className="relative overflow-hidden border-b border-sand-border bg-travertine py-14 sm:py-20">
        <PageHeaderBackdrop variant="contact" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold tracking-[0.2em] text-brand-700 uppercase">
                Studio Inquiries
              </p>
              <h1 className="mt-3 font-display text-4xl leading-[1.05] font-semibold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.35rem]">
                Begin Your{' '}
                <span className="italic font-medium text-brand-700">Project Conversation.</span>
              </h1>
            </div>
            <p className="text-sm leading-relaxed text-stone-600 sm:text-base lg:col-span-4">
              Share your plot measurements, location, and architectural aspirations. Our leadership
              desk prepares clear timelines and estimates.
            </p>
          </div>
        </div>
      </section>

      {/* Main Two-Column Consultation Desk */}
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Minimalist Architectural Form Card */}
        <div className="rounded-3xl border border-sand-border bg-white p-8 shadow-sm sm:p-11 lg:col-span-7">
          <p className="text-xs font-semibold tracking-[0.2em] text-brand-700 uppercase">
            Direct Brief
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-stone-900 sm:text-4xl">
            Send Your Project Specifications
          </h2>
          <p className="mt-2 text-sm text-stone-600">
            Reviewed directly by our engineering team in Satellite Town, Rawalpindi.
          </p>

          {submittedMsg && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-brand-600/30 bg-brand-100/70 p-4 text-sm text-brand-900">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
              <p>{submittedMsg}</p>
            </div>
          )}

          {errorMsg && (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
              <p className="font-semibold">{errorMsg}</p>
              {Object.keys(fieldErrors).length > 0 && (
                <ul className="mt-2 list-disc pl-5 text-xs">
                  {Object.entries(fieldErrors).map(([field, msg]) => (
                    <li key={field}>
                      {field}: {msg}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="lead-name"
                  className="block text-[11px] font-semibold tracking-wider text-stone-600 uppercase"
                >
                  Full Name *
                </label>
                <input
                  id="lead-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="mt-2 w-full rounded-xl border border-sand-border bg-brand-50 px-4 py-3.5 text-sm text-stone-900 outline-none transition focus:border-brand-700 focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="lead-email"
                  className="block text-[11px] font-semibold tracking-wider text-stone-600 uppercase"
                >
                  Email Address *
                </label>
                <input
                  id="lead-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-2 w-full rounded-xl border border-sand-border bg-brand-50 px-4 py-3.5 text-sm text-stone-900 outline-none transition focus:border-brand-700 focus:bg-white"
                />
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="lead-phone"
                  className="block text-[11px] font-semibold tracking-wider text-stone-600 uppercase"
                >
                  Phone / WhatsApp *
                </label>
                <input
                  id="lead-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 300 0000000"
                  className="mt-2 w-full rounded-xl border border-sand-border bg-brand-50 px-4 py-3.5 text-sm text-stone-900 outline-none transition focus:border-brand-700 focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="lead-service"
                  className="block text-[11px] font-semibold tracking-wider text-stone-600 uppercase"
                >
                  Service Discipline
                </label>
                <select
                  id="lead-service"
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-sand-border bg-brand-50 px-4 py-3.5 text-sm text-stone-900 outline-none transition focus:border-brand-700 focus:bg-white"
                >
                  {SERVICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="lead-location"
                className="block text-[11px] font-semibold tracking-wider text-stone-600 uppercase"
              >
                Plot City &amp; Sector / Size
              </label>
              <input
                id="lead-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., 10 Marla in DHA Islamabad / Satellite Town / Faisalabad"
                className="mt-2 w-full rounded-xl border border-sand-border bg-brand-50 px-4 py-3.5 text-sm text-stone-900 outline-none transition focus:border-brand-700 focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="lead-message"
                className="block text-[11px] font-semibold tracking-wider text-stone-600 uppercase"
              >
                Project Brief *
              </label>
              <textarea
                id="lead-message"
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share whether you need grey structure, turnkey residential construction, renovation, or 3D design..."
                className="mt-2 w-full rounded-xl border border-sand-border bg-brand-50 px-4 py-3.5 text-sm text-stone-900 outline-none transition focus:border-brand-700 focus:bg-white"
              />
            </div>

            {TURNSTILE_SITE_KEY && <div ref={turnstileRef} />}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-700 px-8 py-4 text-xs font-semibold tracking-widest text-white uppercase shadow-md transition hover:bg-brand-800 disabled:opacity-60 sm:w-auto"
            >
              {submitting ? 'Submitting...' : 'Submit Inquiry'}
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Deep Timber Studio Directory Rail */}
        <aside className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl bg-brand-950 p-8 text-white shadow-xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-brand-400 uppercase">
              Practice Address
            </p>
            <h2 className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <span className="font-display text-3xl font-semibold tracking-[0.07em] text-white">
                KHI TAMERAAT
              </span>
              <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.24em] text-brand-400">
                (PVT) LTD
              </span>
            </h2>
            <p className="mt-1 text-xs font-medium text-stone-400">
              Building Dreams, Creating Realities
            </p>

            <div className="mt-7 space-y-4">
              {STUDIO_CHANNELS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 rounded-2xl border border-white/10 bg-brand-900/65 p-4"
                  >
                    <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-brand-400">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold tracking-wider text-brand-400 uppercase">
                        {item.title}
                      </p>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="mt-0.5 block text-sm font-bold text-white hover:text-brand-300"
                        >
                          {item.primary}
                        </a>
                      ) : (
                        <p className="mt-0.5 text-sm font-bold text-white">{item.primary}</p>
                      )}
                      <p className="mt-0.5 text-xs text-stone-300">{item.secondary}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-7 border-t border-white/10 pt-5">
              <p className="text-[11px] font-semibold tracking-wider text-stone-400 uppercase">
                Connect Online
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {SOCIAL_CHANNELS.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-white/15 px-4 py-1.5 text-xs font-medium text-stone-200 transition hover:border-brand-400 hover:bg-brand-700 hover:text-white"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-sand-border bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
              <span className="text-xs font-semibold tracking-wider text-stone-800 uppercase">
                Satellite Town Office Map
              </span>
              <a
                href="https://www.google.com/maps?q=33.640507,73.072166"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-brand-700 hover:underline"
              >
                Open Maps &rarr;
              </a>
            </div>
            <iframe
              src="https://www.google.com/maps?q=33.640507,73.072166&hl=en&z=15&output=embed"
              width="100%"
              height="270"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="KHI Tameraat Head Office Satellite Town Rawalpindi"
            />
          </div>
        </aside>
      </section>
    </div>
  );
}
