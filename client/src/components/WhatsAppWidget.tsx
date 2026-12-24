import { MessageCircle, X } from 'lucide-react';
import { useState } from 'react';

const WHATSAPP_NUMBERS = [
  { label: 'Primary Desk', display: '+92 312 1955286', href: 'https://wa.me/923121955286' },
  { label: 'Project Support', display: '+92 311 1144888', href: 'https://wa.me/923111144888' },
] as const;

export function WhatsAppWidget() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-5 sm:bottom-5">
      {open && (
        <div
          role="dialog"
          aria-label="WhatsApp contact options"
          className="w-72 rounded-2xl border border-stone-200 bg-white p-4 shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-stone-100 pb-2.5">
            <div>
              <p className="font-semibold text-stone-900">Chat on WhatsApp</p>
              <p className="text-xs text-stone-500">Quick response for site visits &amp; quotes</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp menu"
              className="rounded-lg p-1 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 flex flex-col gap-2">
            {WHATSAPP_NUMBERS.map((num) => (
              <a
                key={num.href}
                href={num.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm transition hover:border-brand-700 hover:bg-brand-50"
              >
                <span className="font-medium text-stone-800">{num.label}</span>
                <span className="text-xs font-semibold text-brand-700">{num.display}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close WhatsApp quick chat' : 'Open WhatsApp quick chat'}
        aria-expanded={open}
        className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-700 text-white shadow-xl ring-2 ring-white/95 transition hover:scale-105 hover:bg-brand-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 sm:h-13.5 sm:w-13.5"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  );
}
