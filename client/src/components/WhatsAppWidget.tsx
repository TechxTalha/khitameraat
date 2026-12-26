import { ArrowUpRight, MessageCircle, PhoneCall, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { trackSiteEvent } from '../lib/analytics';
import { FLOATING_DRAWER_EVENT } from './AiAdvisorWidget';

const WHATSAPP_NUMBERS = [
  { label: 'Primary Desk', display: '+92 312 1955286', href: 'https://wa.me/923121955286' },
  { label: 'Project Support', display: '+92 311 1144888', href: 'https://wa.me/923111144888' },
] as const;

/**
 * Standalone WhatsApp & direct phone call floating widget (independent from the AI chat advisor).
 */
export function WhatsAppWidget() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleSiblingOpen = (ev: Event) => {
      const detail = (ev as CustomEvent<string>).detail;
      if (detail && detail !== 'whatsapp') {
        setOpen(false);
      }
    };
    window.addEventListener(FLOATING_DRAWER_EVENT, handleSiblingOpen);
    return () => window.removeEventListener(FLOATING_DRAWER_EVENT, handleSiblingOpen);
  }, []);

  const handleToggleOpen = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        window.dispatchEvent(new CustomEvent(FLOATING_DRAWER_EVENT, { detail: 'whatsapp' }));
        trackSiteEvent('WHATSAPP_OPEN', { targetLabel: 'WhatsApp Quick-Chat Drawer' });
      }
      return next;
    });
  };

  return (
    <div className="relative">
      {open && (
        <div
          role="dialog"
          aria-label="WhatsApp quick chat"
          className="fixed right-3 bottom-[4.5rem] z-50 w-[min(19.5rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-sand-border bg-white shadow-[0_24px_60px_-14px_rgba(24,32,25,0.38)] sm:right-5 sm:bottom-[5.25rem]"
        >
          <div className="flex items-center justify-between bg-brand-700 px-4 py-3 text-white">
            <div>
              <p className="font-display text-base font-semibold leading-tight">
                Chat on WhatsApp
              </p>
              <p className="text-[11px] text-white/80">KHI Tameraat Engineering Desk</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp menu"
              className="cursor-pointer rounded-full p-1 text-white/85 transition hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-col gap-2 p-3.5">
            {WHATSAPP_NUMBERS.map((num) => (
              <a
                key={num.href}
                href={num.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackSiteEvent('WHATSAPP_CLICK', {
                    targetLabel: `WhatsApp · ${num.label} (${num.display})`,
                  })
                }
                className="flex items-center justify-between rounded-xl border border-sand-border bg-brand-50/55 px-3.5 py-2.5 text-sm transition hover:border-brand-700 hover:bg-brand-50"
              >
                <span className="font-medium text-stone-800">{num.label}</span>
                <span className="text-xs font-semibold text-brand-700">{num.display}</span>
              </a>
            ))}

            <a
              href="tel:+923121955286"
              onClick={() =>
                trackSiteEvent('CALL_CLICK', {
                  targetLabel: 'WhatsApp Card Direct Call (+92 312 1955286)',
                })
              }
              className="flex items-center justify-between rounded-xl border border-sand-border px-3.5 py-2.5 text-sm text-stone-800 transition hover:border-brand-700 hover:bg-brand-50"
            >
              <span className="inline-flex items-center gap-2 font-medium">
                <PhoneCall className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                Call Desk
              </span>
              <span className="text-xs font-semibold text-stone-700">+92 312 1955286</span>
            </a>

            <Link
              to="/consultation"
              onClick={() => setOpen(false)}
              className="mt-1 flex items-center justify-between rounded-xl bg-brand-950 px-3.5 py-2.5 text-xs font-medium text-white transition hover:bg-brand-800"
            >
              <span>Request a Free Engineer Callback</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-brand-300" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleToggleOpen}
        aria-label={open ? 'Close WhatsApp options' : 'Open WhatsApp chat'}
        aria-expanded={open}
        className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-brand-700 text-white shadow-[0_12px_28px_-8px_rgba(24,32,25,0.45)] ring-2 ring-white transition hover:scale-105 hover:bg-brand-800 focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 focus:outline-none"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
