import { KeyRound, LogOut, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { AdminLoginView } from '../components/admin/AdminLoginView';
import { LeadsManager } from '../components/admin/LeadsManager';
import { MediaManager } from '../components/admin/MediaManager';
import { ProjectsManager } from '../components/admin/ProjectsManager';
import { TeamManager } from '../components/admin/TeamManager';
import { TestimonialsManager } from '../components/admin/TestimonialsManager';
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
    <div>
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
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="h-72 animate-pulse rounded-3xl bg-stone-200" />
        </div>
      ) : (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 rounded-3xl bg-brand-950 p-6 text-white sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="text-xs font-semibold tracking-widest text-brand-300 uppercase">
                KHI Tameraat CMS
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
                Welcome, {activeUser?.name ?? 'Admin'}
              </h1>
              {activeUser && (
                <p className="mt-1 text-xs text-stone-300">
                  Signed in as {activeUser.username} ({activeUser.userType})
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setPwError(null);
                  setPwFeedback(null);
                  setPwOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-700 px-4 py-2 text-xs font-semibold text-stone-200 hover:border-brand-300 hover:text-white"
              >
                <KeyRound className="h-3.5 w-3.5" />
                Change Password
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="mt-6 flex flex-wrap gap-2 border-b border-stone-200 pb-4">
            {(
              [
                { id: 'projects', label: 'Projects' },
                { id: 'media', label: 'Media Library' },
                { id: 'team', label: 'Team' },
                { id: 'testimonials', label: 'Testimonials' },
                { id: 'leads', label: 'Leads Inbox' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? 'bg-brand-800 text-white'
                    : 'bg-white text-stone-700 hover:bg-stone-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-6">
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <form
            onSubmit={handlePasswordSubmit}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h2 className="font-display text-lg font-bold text-stone-900">Change Password</h2>
              <button
                type="button"
                onClick={() => setPwOpen(false)}
                aria-label="Close password modal"
                className="rounded-lg p-1 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {pwFeedback && (
                <p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{pwFeedback}</p>
              )}
              {pwError && (
                <p className="rounded-xl bg-red-50 p-3 text-xs text-red-700">{pwError}</p>
              )}

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase">
                  New Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPwOpen(false)}
                className="rounded-full border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-700"
              >
                Close
              </button>
              <button
                type="submit"
                className="rounded-full bg-brand-800 px-5 py-2 text-xs font-semibold text-white hover:bg-brand-900"
              >
                Update Password
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
