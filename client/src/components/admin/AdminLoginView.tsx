import { ArrowLeft, Eye, EyeOff, Lock, LogIn } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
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

/** Full-viewport architectural split login screen for the KHI Tameraat studio CMS. */
export function AdminLoginView({ onSuccess }: AdminLoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
    <section className="grid min-h-screen bg-brand-50 lg:grid-cols-12">
      {/* Left Half: Full-Height Architectural Atelier Canvas */}
      <div className="relative flex min-h-[220px] flex-col justify-between overflow-hidden bg-brand-950 p-6 text-white sm:min-h-[280px] sm:p-12 lg:col-span-6 lg:min-h-screen lg:p-14">
        <img
          src="/images/studio-consultation.webp"
          alt="KHI Tameraat consultation atelier table and architectural scale model"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/80 to-brand-950/65"
        />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-stone-300 transition-colors hover:text-brand-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Website</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-400">
            <Lock className="h-3 w-3" />
            <span>Staff Only</span>
          </span>
        </div>

        <div className="relative z-10 my-auto py-6 lg:py-0">
          <span className="block text-[10.5px] font-semibold uppercase tracking-[0.28em] text-brand-400">
            Admin Portal
          </span>
          <h1 className="mt-2.5 flex flex-wrap items-baseline gap-x-3 font-display text-3xl font-semibold tracking-[0.07em] text-white sm:mt-3 sm:text-5xl">
            <span>KHI TAMERAAT</span>
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.26em] text-brand-400">
              (PVT) LTD
            </span>
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-stone-300">
            Manage published projects, upload WebP site photos, update team profiles, curate
            client reviews, and track incoming contact inquiries.
          </p>
        </div>

        <div className="relative z-10 hidden border-t border-white/15 pt-5 text-[10px] font-semibold uppercase tracking-[0.22em] text-stone-400 sm:flex sm:items-center sm:justify-between">
          <span>Projects &middot; Media &middot; Team &middot; Testimonials &middot; Leads</span>
          <span>Rawalpindi Office</span>
        </div>
      </div>

      {/* Right Half: Centered Sign-In Form on Warm Limestone */}
      <div className="flex flex-col justify-center px-5 py-9 sm:px-12 sm:py-12 lg:col-span-6 lg:px-20">
        <div className="mx-auto w-full max-w-md">
          <span className="block text-[10.5px] font-semibold uppercase tracking-[0.24em] text-brand-700">
            Staff Account
          </span>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
            Admin Sign In
          </h2>
          <p className="mt-2 text-sm text-stone-600">
            Enter your KHI Tameraat staff username and password to continue.
          </p>

          {error && <div className={`mt-6 ${ADMIN_ERROR_BANNER}`}>{error}</div>}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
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
                placeholder="Enter username"
                className={`${ADMIN_INPUT_CLASS} bg-white`}
              />
            </div>

            <div>
              <label htmlFor="admin-pass" className={ADMIN_LABEL_CLASS}>
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-pass"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-sm border border-sand-border bg-white py-2.5 pr-10 pl-3.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-brand-700"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-stone-400 transition-colors hover:text-stone-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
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

          <div className="mt-10 border-t border-sand-border pt-5 text-xs text-stone-500">
            Office # 431, Block D, Satellite Town, Rawalpindi
          </div>
        </div>
      </div>
    </section>
  );
}
