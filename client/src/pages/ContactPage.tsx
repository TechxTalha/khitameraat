import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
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
    <div>
      <PageMeta
        title="Contact Us"
        description="Contact KHI Tameraat (PVT) LTD in Rawalpindi for construction, renovation, and architectural design quotes."
        canonicalPath="/contact"
      />

      <section className="bg-brand-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-display text-xs font-semibold tracking-widest text-brand-300 uppercase">
            Start a Conversation
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold sm:text-5xl">Contact Us</h1>
          <p className="mt-4 max-w-2xl text-base text-stone-300">
            Share your plot dimensions, location, and scope. Our engineering team will respond with
            guidance and a consultation schedule.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Form */}
        <div className="rounded-3xl border border-stone-200 bg-white p-7 shadow-sm sm:p-10 lg:col-span-7">
          <h2 className="font-display text-2xl font-bold text-stone-900">Send Us a Message</h2>
          <p className="mt-2 text-sm text-stone-600">
            Submitted directly to our engineering desk — protected and tracked.
          </p>

          {submittedMsg && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="font-semibold">Inquiry Received</p>
                <p className="mt-0.5">{submittedMsg}</p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="lead-name" className="block text-xs font-semibold text-stone-700 uppercase">
                  Full Name *
                </label>
                <input
                  id="lead-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-brand-700 focus:outline-none"
                  placeholder="Your name"
                />
                {fieldErrors.name && <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>}
              </div>

              <div>
                <label htmlFor="lead-phone" className="block text-xs font-semibold text-stone-700 uppercase">
                  Phone / WhatsApp *
                </label>
                <input
                  id="lead-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-brand-700 focus:outline-none"
                  placeholder="+92 3XX XXXXXXX"
                />
                {fieldErrors.phone && <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="lead-email" className="block text-xs font-semibold text-stone-700 uppercase">
                  Email Address *
                </label>
                <input
                  id="lead-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-brand-700 focus:outline-none"
                  placeholder="you@example.com"
                />
                {fieldErrors.email && <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>}
              </div>

              <div>
                <label htmlFor="lead-service" className="block text-xs font-semibold text-stone-700 uppercase">
                  Service Needed
                </label>
                <select
                  id="lead-service"
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-brand-700 focus:outline-none"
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
              <label htmlFor="lead-location" className="block text-xs font-semibold text-stone-700 uppercase">
                Plot City / Society
              </label>
              <input
                id="lead-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-brand-700 focus:outline-none"
                placeholder="e.g. Bahria Town Phase 8, Rawalpindi"
              />
            </div>

            <div>
              <label htmlFor="lead-message" className="block text-xs font-semibold text-stone-700 uppercase">
                Project Details *
              </label>
              <textarea
                id="lead-message"
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-brand-700 focus:outline-none"
                placeholder="Share plot size (Marla/Kanal), covered area, or renovation requirements..."
              />
              {fieldErrors.message && <p className="mt-1 text-xs text-red-600">{fieldErrors.message}</p>}
            </div>

            {TURNSTILE_SITE_KEY && <div ref={turnstileRef} className="pt-1" />}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-brand-800 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Sending Inquiry...' : 'Submit Inquiry'}
            </button>
          </form>
        </div>

        {/* Contact Info + Map */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-stone-200 bg-white p-7 shadow-sm">
            <h2 className="font-display text-xl font-bold text-stone-900">Office &amp; Direct Lines</h2>

            <div className="mt-6 space-y-5 text-sm text-stone-700">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-brand-100 p-2.5 text-brand-800">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-stone-900">Phone Numbers</p>
                  <p className="mt-1 space-y-1">
                    <a href="tel:+923121955286" className="block font-medium text-brand-800 hover:underline">
                      +92 312 1955286
                    </a>
                    <a href="tel:+923111144888" className="block font-medium text-brand-800 hover:underline">
                      +92 311 1144888
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-brand-100 p-2.5 text-brand-800">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-stone-900">Email</p>
                  <a
                    href="mailto:info@khitameraat.com"
                    className="mt-1 block font-medium text-brand-800 hover:underline"
                  >
                    info@khitameraat.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-brand-100 p-2.5 text-brand-800">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-stone-900">Office Location</p>
                  <p className="mt-1 text-stone-600">
                    Office # 431, Block D, Satellite Town, Rawalpindi, Pakistan
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
            <iframe
              title="KHI Tameraat Rawalpindi Office Map"
              src="https://www.google.com/maps?q=33.640507,73.072166&hl=en&z=15&output=embed"
              width="100%"
              height="300"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="border-0"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
