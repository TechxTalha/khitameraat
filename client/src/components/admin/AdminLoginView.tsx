import { Lock, LogIn } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { loginAdmin } from '../../lib/adminApi';
import { ApiError } from '../../lib/api';
import type { AdminUser } from '../../lib/types';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_ERROR_BANNER,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
} from './adminUi';

interface AdminLoginViewProps {
  onSuccess: (user: AdminUser) => void;
}

/** Architectural staff authentication screen matching the KHI Tameraat practice monograph. */
export function AdminLoginView({ onSuccess }: AdminLoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const auth = await loginAdmin(username.trim(), password);
      onSuccess(auth.user);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to sign in. Check API connectivity.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="grid overflow-hidden rounded-sm border border-sand-border bg-white shadow-sm lg:grid-cols-12">
        {/* Left Architectural Dark Spine */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-brand-950 p-8 text-white sm:p-10 lg:col-span-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -bottom-10 h-56 w-80 bg-gradient-to-t from-brand-300/[0.1] to-transparent"
            style={{
              WebkitMaskImage: "url('/logo.png?v=2')",
              maskImage: "url('/logo.png?v=2')",
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center',
              maskPosition: 'center',
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
            }}
          />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-brand-400">
              <Lock className="h-3.5 w-3.5" />
              <span>Practice CMS Access</span>
            </div>
            <h1 className="mt-4 font-display text-3xl font-semibold tracking-[0.06em] text-white">
              KHI TAMERAAT
            </h1>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-stone-400">
              (PVT) LTD &middot; Internal Atelier
            </p>
          </div>

          <p className="relative z-10 mt-8 border-t border-white/10 pt-5 text-xs leading-relaxed text-stone-300/85">
            Authorized editorial portal for publishing completed builds, WebP photography galleries,
            engineering leadership records, and incoming client briefs.
          </p>
        </div>

        {/* Right Clean Sign-In Sheet */}
        <div className="p-8 sm:p-10 lg:col-span-7">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-brand-700">
            Staff Authentication
          </span>
          <h2 className="mt-1.5 font-display text-3xl font-semibold text-stone-900">
            Portal Sign In
          </h2>
          <p className="mt-1.5 text-sm text-stone-600">
            Enter your KHI Tameraat staff credentials to continue.
          </p>

          {error && <div className={`mt-5 ${ADMIN_ERROR_BANNER}`}>{error}</div>}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label htmlFor="admin-user" className={ADMIN_LABEL_CLASS}>
                Username
              </label>
              <input
                id="admin-user"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="admin-pass" className={ADMIN_LABEL_CLASS}>
                Password
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`${ADMIN_BTN_PRIMARY} w-full py-3.5`}
            >
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
