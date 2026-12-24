import { KeyRound, LogOut, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { AdminLoginView } from '../components/admin/AdminLoginView';
import { LeadsManager } from '../components/admin/LeadsManager';
import { MediaManager } from '../components/admin/MediaManager';
import { ProjectsManager } from '../components/admin/ProjectsManager';
import { TeamManager } from '../components/admin/TeamManager';
import { TestimonialsManager } from '../components/admin/TestimonialsManager';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_ERROR_BANNER,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_MODAL_BACKDROP,
  ADMIN_MODAL_HEADER,
  ADMIN_MODAL_PANEL,
  ADMIN_SKELETON_CLASS,
  ADMIN_SUCCESS_BANNER,
} from '../components/admin/adminUi';
import { PageMeta } from '../components/PageMeta';
import {
  changeAdminPassword,
  clearStoredToken,
  fetchCurrentAdmin,
  getStoredToken,
} from '../lib/adminApi';
import { ApiError } from '../lib/api';
import type { AdminUser } from '../lib/types';
import { useAsyncQuery } from '../lib/useAsyncQuery';

type AdminTab = 'projects' | 'media' | 'team' | 'testimonials' | 'leads';

const ADMIN_TABS: readonly { id: AdminTab; code: string; label: string }[] = [
  { id: 'projects', code: '01', label: 'Projects' },
  { id: 'media', code: '02', label: 'Media Library' },
  { id: 'team', code: '03', label: 'Team' },
  { id: 'testimonials', code: '04', label: 'Testimonials' },
  { id: 'leads', code: '05', label: 'Leads Inbox' },
];

export default function AdminPortalPage() {
  const [hasToken, setHasToken] = useState(() => Boolean(getStoredToken()));
  const [loggedInUser, setLoggedInUser] = useState<AdminUser | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [pwOpen, setPwOpen] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwFeedback, setPwFeedback] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);

  const { data: fetchedUser, error, loading } = useAsyncQuery(
    `admin:me:${hasToken}`,
    (signal) => fetchCurrentAdmin(signal),
    hasToken && !loggedInUser
  );

  const activeUser = loggedInUser ?? (error ? null : fetchedUser);

  const handleLogout = () => {
    clearStoredToken();
    setLoggedInUser(null);
    setHasToken(false);
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPwError(null);
    setPwFeedback(null);
    try {
      const res = await changeAdminPassword(currentPw, newPw);
      setPwFeedback(res.message);
      setCurrentPw('');
      setNewPw('');
    } catch (err) {
      setPwError(err instanceof ApiError ? err.message : 'Unable to change password.');
    }
  };

  return (
    <div className="bg-brand-50">
      <PageMeta
        title="Admin Portal"
        description="KHI Tameraat content management portal."
        canonicalPath="/admin"
      />

      {!hasToken || (error && !loggedInUser) ? (
        <AdminLoginView
          onSuccess={(user) => {
            setLoggedInUser(user);
            setHasToken(true);
          }}
        />
      ) : loading && !activeUser ? (
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className={`h-72 ${ADMIN_SKELETON_CLASS}`} />
        </div>
      ) : (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          {/* Dark Architectural Practice CMS Masthead */}
          <div className="relative overflow-hidden rounded-sm border border-brand-900 bg-brand-950 p-7 text-white sm:p-9">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 -right-8 hidden h-48 w-80 -translate-y-1/2 bg-gradient-to-l from-brand-300/[0.09] to-transparent md:block"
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

            <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-brand-400">
                  KHI TAMERAAT &middot; Practice CMS
                </p>
                <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  Welcome,{' '}
                  <span className="font-normal italic text-brand-300">
                    {activeUser?.name ?? 'Admin'}
                  </span>
                </h1>
                {activeUser && (
                  <p className="mt-1.5 text-xs tracking-wide text-stone-400">
                    Signed in as {activeUser.username} &middot; {activeUser.userType}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPwError(null);
                    setPwFeedback(null);
                    setPwOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 bg-white/5 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-200 transition-colors hover:border-brand-300 hover:text-white"
                >
                  <KeyRound className="h-3.5 w-3.5 text-brand-300" />
                  Change Password
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 bg-white/10 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:border-red-300/60 hover:bg-red-950/60"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            </div>
          </div>

          {/* Hairline Architectural Tab Ledger */}
          <div className="mt-8 flex flex-wrap border-b border-sand-border">
            {ADMIN_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-4 py-3.5 text-left transition-colors sm:px-6 ${
                    isActive
                      ? 'text-stone-900'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-[2px] transition-all duration-300 ${
                      isActive ? 'bg-brand-700' : 'bg-transparent'
                    }`}
                  />
                  <span
                    className={`block text-[9.5px] font-semibold uppercase tracking-[0.2em] ${
                      isActive ? 'text-brand-700' : 'text-stone-400'
                    }`}
                  >
                    {tab.code}
                  </span>
                  <span className="mt-0.5 block font-display text-lg font-semibold leading-tight">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-8">
            {activeTab === 'projects' && <ProjectsManager />}
            {activeTab === 'media' && <MediaManager />}
            {activeTab === 'team' && <TeamManager />}
            {activeTab === 'testimonials' && <TestimonialsManager />}
            {activeTab === 'leads' && <LeadsManager />}
          </div>
        </section>
      )}

      {pwOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Change password"
          className={ADMIN_MODAL_BACKDROP}
        >
          <form onSubmit={handlePasswordSubmit} className={`${ADMIN_MODAL_PANEL} max-w-md`}>
            <div className={ADMIN_MODAL_HEADER}>
              <div>
                <span className="block text-[9.5px] font-semibold uppercase tracking-[0.22em] text-brand-700">
                  Account Security
                </span>
                <h2 className="mt-0.5 font-display text-xl font-semibold text-stone-900">
                  Change Password
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPwOpen(false)}
                aria-label="Close password modal"
                className="rounded-sm p-1.5 text-stone-500 transition-colors hover:bg-travertine hover:text-stone-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              {pwFeedback && <p className={ADMIN_SUCCESS_BANNER}>{pwFeedback}</p>}
              {pwError && <p className={ADMIN_ERROR_BANNER}>{pwError}</p>}

              <div>
                <label className={ADMIN_LABEL_CLASS}>Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className={ADMIN_LABEL_CLASS}>New Password (min 8 chars)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 border-t border-sand-border bg-brand-50/60 px-6 py-4">
              <button
                type="button"
                onClick={() => setPwOpen(false)}
                className={ADMIN_BTN_SECONDARY}
              >
                Close
              </button>
              <button type="submit" className={ADMIN_BTN_PRIMARY}>
                Update Password
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
