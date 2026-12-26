import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { PageHeaderBackdrop } from '../components/PageHeaderBackdrop';
import { PageMeta } from '../components/PageMeta';
import { ApiError, submitLead } from '../lib/api';
import { useGsapReveal } from '../lib/useGsapReveal';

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

const INQUIRY_TOPICS = [
  'General Query / Build Advice',
  'Collaboration / Partnership',
  'Residential Construction',
  'Commercial Plaza / Institutional',
  'Renovation & Remodeling',
  'Architectural & 3D Design',
] as const;

const COLLABORATION_PILLARS = [
  {
    tag: 'Client Queries & Advice',
    title: 'Early Guidance & Clarity',
    detail:
      'Ask quick questions regarding plot feasibility, rough construction budgets, by-laws, or phased planning before committing.',
  },
  {
    tag: 'Industry Collaboration',
    title: 'Partnerships & Trade Introductions',
    detail:
      'Open to architects, structural consultants, verified material suppliers, and institutional tender collaborations across Punjab.',
  },
  {
    tag: 'Satellite Town Desk',
    title: 'In-Person Atelier Briefings',
    detail:
      'Visit Office # 431, Block D in Satellite Town Monday through Saturday to review working drawings and material finishes with our team.',
  },
] as const;

const SOCIAL_CHANNELS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/khitameraat/' },
  { label: 'Instagram', href: 'https://www.instagram.com/khitameraat' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@khi.tameraat' },
  { label: 'Facebook', href: 'https://www.facebook.com/share/14Ubg4LPtra/' },
] as const;

const INPUT_CLASS =
  'mt-1.5 w-full rounded-sm border border-sand-border bg-brand-50/55 px-3.5 py-2.5 text-sm text-stone-900 outline-none transition-colors placeholder:text-stone-400 focus:border-brand-700 focus:bg-white';

const LABEL_CLASS =
  'block text-[10.5px] font-semibold tracking-[0.18em] text-stone-600 uppercase';

export function ContactPage() {
  const scopeRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [serviceType, setServiceType] = useState<string>(INQUIRY_TOPICS[0]);
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);

  useGsapReveal(scopeRef);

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
        serviceType,
        location: location.trim() || undefined,
        message: message.trim(),
        turnstileToken: turnstileToken || undefined,
      });

      setSubmittedMsg(response.message);
      setName('');
      setEmail('');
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
        setErrorMsg('Unable to send your email right now. Please write directly to info@khitameraat.com or call us.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={scopeRef} className="overflow-x-clip bg-brand-50">
      <PageMeta
        title="Contact & Studio Inquiry"
        description="Reach KHI Tameraat (PVT) LTD in Satellite Town, Rawalpindi for general construction queries, collaborations, architectural advice, or turnkey consultations."
        canonicalPath="/contact"
      />

      {/* Sculptural Split Masthead */}
      <section className="relative overflow-hidden border-b border-sand-border bg-travertine py-11 sm:py-15 lg:py-18">
        <PageHeaderBackdrop variant="contact" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-6 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-8">
              <p
                data-hero-stagger
                className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.14em] text-brand-700 uppercase sm:text-[11px] sm:tracking-[0.22em]"
              >
                <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-brand-700" aria-hidden="true" />
                Queries &amp; Collaborations &middot; Rawalpindi
              </p>
              <h1
                data-hero-stagger
                className="mt-3 font-display text-4xl leading-[1.04] font-semibold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.35rem]"
              >
                Start a Studio{' '}
                <span className="italic font-medium text-brand-700">Conversation.</span>
              </h1>
            </div>

            <div data-hero-stagger className="lg:col-span-4">
              <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
                Have a construction query, collaboration idea, or design question? Message our team
                directly or reach our engineers immediately by phone.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Hairline Direct Coordinates Ledger */}
      <section aria-label="Studio contact coordinates" className="border-b border-sand-border bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-px border-x border-sand-border bg-sand-border sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-brand-700 uppercase">
                <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Phone &amp; WhatsApp Desk</span>
              </div>
              <div className="mt-2.5 space-y-0.5">
                <a
                  href="tel:+923121955286"
                  className="block font-display text-[1.12rem] font-semibold whitespace-nowrap text-stone-900 transition-colors hover:text-brand-700 xl:text-xl"
                >
                  +92 312 1955286
                </a>
                <a
                  href="tel:+923111144888"
                  className="block text-xs font-medium whitespace-nowrap text-stone-500 transition-colors hover:text-brand-700"
                >
                  +92 311 1144888
                </a>
              </div>
            </div>

            <div className="bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-brand-700 uppercase">
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Studio Email</span>
              </div>
              <div className="mt-2.5 space-y-0.5">
                <a
                  href="mailto:info@khitameraat.com"
                  className="block truncate font-display text-[1.12rem] font-semibold text-stone-900 transition-colors hover:text-brand-700 xl:text-xl"
                >
                  info@khitameraat.com
                </a>
                <p className="text-xs text-stone-500">Official documents &amp; collaborations</p>
              </div>
            </div>

            <div className="bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-brand-700 uppercase">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Rawalpindi Head Office</span>
              </div>
              <div className="mt-2.5 space-y-0.5">
                <p className="font-display text-[1.12rem] font-semibold text-stone-900 xl:text-xl">
                  Office # 431, Block D
                </p>
                <p className="text-xs text-stone-500">Satellite Town, Rawalpindi, Punjab</p>
              </div>
            </div>

            <div className="bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-brand-700 uppercase">
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Studio Hours</span>
              </div>
              <div className="mt-2.5 space-y-0.5">
                <p className="font-display text-[1.12rem] font-semibold whitespace-nowrap text-stone-900 xl:text-xl">
                  Mon &ndash; Sat &middot; 9 AM &ndash; 6 PM
                </p>
                <p className="text-xs text-stone-500">Sunday: Closed (Site Visits by Appt)</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Equal 50/50 Query & Collaboration Workspace + Centered Map */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-13 lg:px-8 lg:py-14">
        <div className="grid items-stretch gap-7 lg:grid-cols-12 lg:gap-8">
          {/* Left Equal Wing (6 cols): Compact Email Inquiry & Collaboration Form */}
          <div className="flex flex-col border border-sand-border bg-white p-5 shadow-[0_22px_50px_-26px_rgba(24,32,25,0.16)] sm:p-7 lg:col-span-6 lg:p-8">
            <div className="border-b border-sand-border pb-4">
              <p className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-brand-700 uppercase">
                <span className="h-1.5 w-1.5 rotate-45 bg-brand-700" aria-hidden="true" />
                Direct Email &middot; Studio Inbox
              </p>
              <h2 className="mt-1.5 font-display text-2xl leading-[1.08] font-semibold tracking-tight text-stone-900 sm:text-3xl">
                Write to Us{' '}
                <span className="italic font-medium text-brand-700">By Email.</span>
              </h2>
              <p className="mt-1.5 text-xs text-stone-600 sm:text-sm">
                Send a query, architectural question, or collaboration proposal by email—our team
                reviews incoming notes and replies back directly.
              </p>
            </div>

            {submittedMsg && (
              <div className="mt-4 flex items-start gap-3 rounded-sm border border-brand-600/35 bg-brand-100/75 p-3.5 text-sm text-brand-900">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
                <p>{submittedMsg}</p>
              </div>
            )}

            {errorMsg && (
              <div className="mt-4 rounded-sm border border-red-200 bg-red-50 p-3.5 text-sm text-red-900">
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

            <form onSubmit={handleSubmit} className="mt-5 flex flex-1 flex-col justify-between gap-4">
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="lead-name" className={LABEL_CLASS}>
                      Your Name *
                    </label>
                    <input
                      id="lead-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label htmlFor="lead-email" className={LABEL_CLASS}>
                      Email Address *
                    </label>
                    <input
                      id="lead-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="lead-service" className={LABEL_CLASS}>
                      Email Topic
                    </label>
                    <div className="relative mt-1.5">
                      <select
                        id="lead-service"
                        value={serviceType}
                        onChange={(e) => setServiceType(e.target.value)}
                        className="w-full cursor-pointer appearance-none rounded-sm border border-sand-border bg-brand-50/55 py-2.5 pr-9 pl-3.5 text-sm text-stone-900 outline-none transition-colors focus:border-brand-700 focus:bg-white"
                      >
                        {INQUIRY_TOPICS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-stone-500"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="lead-location" className={LABEL_CLASS}>
                      City or Organization (Optional)
                    </label>
                    <input
                      id="lead-location"
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g., Rawalpindi / Firm Name"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="lead-message" className={LABEL_CLASS}>
                    Email Message *
                  </label>
                  <textarea
                    id="lead-message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your query, design question, or collaboration note..."
                    className={INPUT_CLASS}
                  />
                </div>

                {TURNSTILE_SITE_KEY && <div ref={turnstileRef} />}
              </div>

              <div className="flex flex-col items-start justify-between gap-3 border-t border-sand-border pt-4 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-sm bg-brand-950 px-7 py-3 text-xs font-semibold tracking-[0.2em] text-white uppercase transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  <span>{submitting ? 'Sending...' : 'Send Email'}</span>
                  <Send className="h-3.5 w-3.5 text-brand-300" />
                </button>

                <span className="text-xs leading-snug text-stone-500 sm:text-right">
                  Directed to info@khitameraat.com
                </span>
              </div>
            </form>
          </div>

          {/* Right Equal Wing (6 cols): Compact Dark Timber Collaboration Brief */}
          <aside className="relative flex flex-col justify-between overflow-hidden border border-white/10 bg-brand-950 p-5 text-stone-100 shadow-[0_24px_54px_-24px_rgba(24,32,25,0.3)] sm:p-7 lg:col-span-6 lg:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden select-none"
            >
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'radial-gradient(ellipse 75% 60% at 85% 20%, rgba(142, 201, 63, 0.09) 0%, rgba(24, 32, 25, 0) 72%)',
                }}
              />
              <svg
                viewBox="0 0 360 280"
                fill="none"
                className="absolute -top-6 -right-8 h-56 w-56 opacity-[0.085]"
              >
                <circle cx="220" cy="120" r="92" stroke="#ADD86C" strokeWidth="1" strokeDasharray="4 6" />
                <circle cx="220" cy="120" r="52" stroke="#ADD86C" strokeWidth="1" />
                <line x1="220" y1="15" x2="220" y2="225" stroke="#DCE8D5" strokeWidth="1" />
                <line x1="115" y1="120" x2="325" y2="120" stroke="#DCE8D5" strokeWidth="1" />
              </svg>
            </div>

            <div className="relative z-10 flex flex-1 flex-col justify-between">
              <div>
                <div className="border-b border-white/12 pb-4">
                  <p className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-brand-400 uppercase">
                    <span className="h-1.5 w-1.5 rotate-45 bg-brand-400" aria-hidden="true" />
                    Direct Connection &middot; Working Together
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl leading-[1.08] font-semibold tracking-tight text-white sm:text-3xl">
                    Queries, Guidance &amp;{' '}
                    <span className="italic font-normal text-brand-400">Collaborations.</span>
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-300 sm:text-sm">
                    Whether exploring a build, asking quick site questions, or proposing a trade
                    collaboration, our Rawalpindi studio keeps direct dialogue open.
                  </p>
                </div>

                <div className="mt-4 divide-y divide-white/12 border-b border-white/12">
                  {COLLABORATION_PILLARS.map((item) => (
                    <div key={item.tag} className="py-3.5 first:pt-1">
                      <span className="block text-[9.5px] font-semibold tracking-[0.18em] text-brand-300 uppercase">
                        {item.tag}
                      </span>
                      <p className="mt-1 font-display text-lg font-semibold text-white sm:text-xl">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-stone-300">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-white/12 pt-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:flex-col lg:items-start xl:flex-row xl:items-end">
                  <div>
                    <span className="block text-[10px] font-semibold tracking-[0.2em] text-brand-400 uppercase">
                      Speak With Us Directly
                    </span>
                    <div className="mt-1.5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <a
                        href="tel:+923121955286"
                        className="font-display text-xl font-semibold whitespace-nowrap text-white transition-colors hover:text-brand-300 sm:text-2xl"
                      >
                        +92 312 1955286
                      </a>
                      <a
                        href="tel:+923111144888"
                        className="text-xs font-medium whitespace-nowrap text-stone-300 transition-colors hover:text-brand-300"
                      >
                        +92 311 1144888
                      </a>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    {SOCIAL_CHANNELS.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1 border-b border-white/15 pb-0.5 text-[11px] font-medium tracking-[0.14em] text-stone-200 uppercase transition-colors hover:border-brand-400 hover:text-brand-300"
                      >
                        <span>{s.label}</span>
                        <ArrowUpRight className="h-3 w-3 opacity-70 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Centered Matted Satellite Town Studio Map Plate Aligned With Site Container */}
        <div className="mt-8 border border-sand-border bg-white p-2 shadow-[0_20px_48px_-26px_rgba(24,32,25,0.18)] sm:p-2.5 lg:mt-10">
          <div className="flex flex-col justify-between gap-2 px-3 py-2.5 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-brand-700" aria-hidden="true" />
              <span className="text-[10.5px] font-semibold tracking-[0.18em] text-stone-900 uppercase">
                Satellite Town Head Office Map
              </span>
              <span className="hidden text-xs text-stone-300 sm:inline" aria-hidden="true">
                &bull;
              </span>
              <span className="text-xs text-stone-500">
                Office # 431, Block D, Satellite Town, Rawalpindi
              </span>
            </div>

            <a
              href="https://www.google.com/maps?q=33.640507,73.072166"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex shrink-0 self-start items-center gap-1 border-b border-stone-300 pb-0.5 font-display text-base italic text-brand-700 transition-colors hover:border-brand-700 hover:text-brand-800 sm:self-auto sm:text-lg"
            >
              <span>Open Fullscreen in Google Maps</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>

          <div className="overflow-hidden border border-sand-border/75 bg-travertine">
            <iframe
              src="https://www.google.com/maps?q=33.640507,73.072166&hl=en&z=15&output=embed"
              width="100%"
              height="360"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="KHI Tameraat Head Office Satellite Town Rawalpindi"
              className="block h-[270px] w-full grayscale-[14%] contrast-[1.03] transition duration-500 hover:grayscale-0 sm:h-[330px] lg:h-[360px]"
            />
          </div>
        </div>
      </section>

      {/* Studio Visit Visual Invitation Bridging Into Dark Footer */}
      <section
        data-reveal
        className="border-t border-sand-border bg-travertine/65 py-14 sm:py-16 lg:py-18"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-9 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <div className="border border-sand-border bg-white p-2 shadow-[0_20px_46px_-24px_rgba(24,32,25,0.2)] sm:p-2.5">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-brand-950">
                  <img
                    src="/images/studio-consultation.jpg"
                    alt="KHI Tameraat consultation studio table with architectural blueprints, limestone villa scale model, and stone finishes"
                    loading="lazy"
                    className="h-full w-full object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/65 via-transparent to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3.5 left-3.5 h-3 w-3 border-t border-l border-white/60"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3.5 right-3.5 h-3 w-3 border-t border-r border-white/60"
                  />
                  <div className="pointer-events-none absolute inset-x-4 bottom-3.5 text-white">
                    <span className="text-[10px] font-semibold tracking-[0.2em] text-brand-300 uppercase">
                      Studio Table &middot; Rawalpindi
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] text-brand-700 uppercase">
                <span className="h-1.5 w-1.5 rotate-45 bg-brand-700" aria-hidden="true" />
                Visit Our Practice &middot; Serving All Across Punjab
              </p>
              <h2 className="mt-2.5 font-display text-3xl leading-[1.08] font-semibold tracking-tight text-stone-900 sm:text-4xl lg:text-[2.6rem]">
                Explore Completed Works{' '}
                <span className="italic font-medium text-brand-700">Before Your Visit.</span>
              </h2>
              <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-[15.5px]">
                Inspect delivered residences, educational campuses, and our turnkey construction
                workflow across Punjab prior to sitting down with our directors.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-6">
                <Link
                  to="/projects"
                  className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm bg-brand-950 px-6 py-3.5 text-xs font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:bg-brand-800"
                >
                  <span>Inspect Built Portfolio</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-brand-300 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link
                  to="/services"
                  className="group inline-flex items-center gap-1.5 border-b border-stone-400 pb-0.5 font-display text-lg italic whitespace-nowrap text-stone-900 transition-colors hover:border-brand-700 hover:text-brand-700"
                >
                  <span>Review Services &amp; Process</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-brand-700 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
