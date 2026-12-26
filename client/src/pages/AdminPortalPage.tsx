import { ArrowUpRight, HardDrive, KeyRound, LogOut, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AdminLoginView } from '../components/admin/AdminLoginView';
import { AnalyticsOverview } from '../components/admin/AnalyticsOverview';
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
import type { AdminUser, LeadChannel } from '../lib/types';
import { useAsyncQuery } from '../lib/useAsyncQuery';

type AdminTab = 'overview' | 'projects' | 'team' | 'testimonials' | 'leads' | 'media';

const ADMIN_TABS: readonly { id: AdminTab; code: string; label: string; utility?: boolean }[] = [
  { id: 'overview', code: '00', label: 'Analytics' },
  { id: 'projects', code: '01', label: 'Projects' },
  { id: 'team', code: '02', label: 'Team' },
  { id: 'testimonials', code: '03', label: 'Testimonials' },
  { id: 'leads', code: '04', label: 'Leads Inbox' },
  { id: 'media', code: 'Utility', label: 'Media Storage', utility: true },
];

function resolveAdminTab(rawTab: string | null): AdminTab {
  if (
    rawTab === 'overview' ||
    rawTab === 'projects' ||
    rawTab === 'team' ||
    rawTab === 'testimonials' ||
    rawTab === 'leads' ||
    rawTab === 'media'
  ) {
    return rawTab;
  }
  return 'overview';
}

export default function AdminPortalPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [hasToken, setHasToken] = useState(() => Boolean(getStoredToken()));
  const [loggedInUser, setLoggedInUser] = useState<AdminUser | null>(null);
  const activeTab = resolveAdminTab(searchParams.get('tab'));

  const setActiveTab = (tab: AdminTab) => {
    setSearchParams(tab === 'overview' ? {} : { tab }, { replace: true });
  };

  const openLeadsChannel = (channel: LeadChannel) => {
    setSearchParams({ tab: 'leads', channel }, { replace: true });
  };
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
    <div className="min-h-screen bg-brand-50">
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
        <>
          {/* Dedicated Slim Architectural CMS Top Bar */}
          <header className="sticky top-0 z-30 border-b border-brand-900 bg-brand-950 text-white">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="font-display text-2xl font-semibold tracking-[0.07em] text-white">
                  KHI TAMERAAT
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-brand-400">
                  Admin Portal
                </span>
                {activeUser && (
                  <span className="hidden items-center gap-2 border-l border-white/15 pl-4 text-xs text-stone-300 md:inline-flex">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-400" aria-hidden="true" />
                    <span>{activeUser.name}</span>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 px-3.5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-stone-300 transition-colors hover:border-brand-400 hover:text-white"
                >
                  <span>Live Site</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-brand-400" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setPwError(null);
                    setPwFeedback(null);
                    setPwOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 px-3.5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-stone-200 transition-colors hover:border-brand-300 hover:text-white"
                >
                  <KeyRound className="h-3.5 w-3.5 text-brand-300" />
                  <span className="hidden sm:inline">Password</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 bg-white/10 px-3.5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:border-red-300/60 hover:bg-red-950/60"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </header>

          <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            {/* Hairline Architectural Workspace Tabs */}
            <div className="flex flex-wrap border-b border-sand-border">
              {ADMIN_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative shrink-0 whitespace-nowrap px-4 py-3 text-left transition-colors sm:px-6 ${
                      tab.utility ? 'sm:ml-auto sm:border-l sm:border-sand-border' : ''
                    } ${isActive ? 'text-stone-900' : 'text-stone-500 hover:text-stone-800'}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 bottom-0 h-[2px] transition-all duration-300 ${
                        isActive ? 'bg-brand-700' : 'bg-transparent'
                      }`}
                    />
                    <span
                      className={`flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.2em] ${
                        isActive ? 'text-brand-700' : 'text-stone-400'
                      }`}
                    >
                      {tab.utility && <HardDrive className="h-3 w-3" />}
                      <span>{tab.code}</span>
                    </span>
                    <span
                      className={`mt-0.5 block font-display font-semibold leading-tight ${
                        tab.utility ? 'text-base text-stone-700' : 'text-lg'
                      }`}
                    >
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 pb-12">
              {activeTab === 'overview' && (
                <AnalyticsOverview
                  onOpenLeads={openLeadsChannel}
                  onOpenMedia={() => setActiveTab('media')}
                />
              )}
              {activeTab === 'projects' && <ProjectsManager />}
              {activeTab === 'team' && <TeamManager />}
              {activeTab === 'testimonials' && <TestimonialsManager />}
              {activeTab === 'leads' && <LeadsManager />}
              {activeTab === 'media' && <MediaManager />}
            </div>
          </section>
        </>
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
