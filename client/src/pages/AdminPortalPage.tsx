import { ArrowUpRight, HardDrive, KeyRound, LogOut, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AdminLoginView } from '../components/admin/AdminLoginView';
import { AiAssistantManager } from '../components/admin/AiAssistantManager';
import { AnalyticsOverview } from '../components/admin/AnalyticsOverview';
import { LeadsManager } from '../components/admin/LeadsManager';
import { MediaManager } from '../components/admin/MediaManager';
import { PartnerBrandsManager } from '../components/admin/PartnerBrandsManager';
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

type AdminTab = 'overview' | 'projects' | 'team' | 'testimonials' | 'brands' | 'leads' | 'ai' | 'media';

const ADMIN_TABS: readonly { id: AdminTab; code: string; label: string; utility?: boolean }[] = [
  { id: 'overview', code: '00', label: 'Analytics' },
  { id: 'projects', code: '01', label: 'Projects' },
  { id: 'team', code: '02', label: 'Team' },
  { id: 'testimonials', code: '03', label: 'Testimonials' },
  { id: 'brands', code: '04', label: 'Partner Brands' },
  { id: 'leads', code: '05', label: 'Leads Inbox' },
  { id: 'ai', code: '06', label: 'AI Assistant' },
  { id: 'media', code: 'Utility', label: 'Media Storage', utility: true },
];

function resolveAdminTab(rawTab: string | null): AdminTab {
  if (
    rawTab === 'overview' ||
    rawTab === 'projects' ||
    rawTab === 'team' ||
    rawTab === 'testimonials' ||
    rawTab === 'brands' ||
    rawTab === 'leads' ||
    rawTab === 'ai' ||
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
    <div className="min-h-screen overflow-x-clip bg-brand-50">
      <PageMeta
        title="Admin Portal"
        description="KHI Tameraat content management portal."
        canonicalPath="/admin"
        noindex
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
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4 lg:px-8">
              <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5 sm:gap-x-4">
                <span className="font-display text-xl font-semibold tracking-[0.07em] text-white sm:text-2xl">
                  KHI TAMERAAT
                </span>
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-brand-400 sm:text-[10px] sm:tracking-[0.24em]">
                  Admin Portal
                </span>
                {activeUser && (
                  <span className="hidden items-center gap-2 border-l border-white/15 pl-4 text-xs text-stone-300 md:inline-flex">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-400" aria-hidden="true" />
                    <span>{activeUser.name}</span>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-300 transition-colors hover:border-brand-400 hover:text-white sm:px-3.5 sm:py-2 sm:text-[10.5px] sm:tracking-[0.16em]"
                >
                  <span>Live Site</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-brand-400" />
                </Link>
                <button
                  type="button"
                  aria-label="Change password"
                  onClick={() => {
                    setPwError(null);
                    setPwFeedback(null);
                    setPwOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-200 transition-colors hover:border-brand-300 hover:text-white sm:px-3.5 sm:py-2 sm:text-[10.5px] sm:tracking-[0.16em]"
                >
                  <KeyRound className="h-3.5 w-3.5 text-brand-300" />
                  <span className="hidden sm:inline">Password</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 bg-white/10 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:border-red-300/60 hover:bg-red-950/60 sm:px-3.5 sm:py-2 sm:text-[10.5px] sm:tracking-[0.16em]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </header>

          <section className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
            {/* Hairline Architectural Workspace Tabs: 2-col Mobile Grid, Flexible Tablet Grid, Single Ribbon on Desktop */}
            <div className="grid grid-cols-2 gap-px border border-sand-border bg-sand-border sm:grid-cols-3 lg:flex lg:flex-wrap lg:gap-0 lg:border-0 lg:border-b lg:bg-transparent">
              {ADMIN_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative shrink-0 bg-white px-3.5 py-2.5 text-left transition-colors sm:px-4 sm:py-3 lg:whitespace-nowrap lg:bg-transparent lg:px-4 xl:px-5 ${
                      tab.utility ? 'col-span-2 sm:col-span-3 lg:col-span-1 lg:ml-auto lg:border-l lg:border-sand-border' : ''
                    } ${isActive ? 'text-stone-900' : 'text-stone-500 hover:text-stone-800'}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 bottom-0 h-[2px] transition-all duration-300 ${
                        isActive ? 'bg-brand-700' : 'bg-transparent'
                      }`}
                    />
                    <span
                      className={`flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.18em] sm:tracking-[0.2em] ${
                        isActive ? 'text-brand-700' : 'text-stone-400'
                      }`}
                    >
                      {tab.utility && <HardDrive className="h-3 w-3 shrink-0" />}
                      <span>{tab.code}</span>
                    </span>
                    <span
                      className={`mt-0.5 block truncate font-display font-semibold leading-tight ${
                        tab.utility ? 'text-[15px] text-stone-700 sm:text-base' : 'text-[16px] sm:text-lg'
                      }`}
                    >
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 pb-10 sm:mt-8 sm:pb-12">
              {activeTab === 'overview' && (
                <AnalyticsOverview
                  onOpenLeads={openLeadsChannel}
                  onOpenMedia={() => setActiveTab('media')}
                />
              )}
              {activeTab === 'projects' && <ProjectsManager />}
              {activeTab === 'team' && <TeamManager />}
              {activeTab === 'testimonials' && <TestimonialsManager />}
              {activeTab === 'brands' && <PartnerBrandsManager />}
              {activeTab === 'leads' && <LeadsManager />}
              {activeTab === 'ai' && <AiAssistantManager />}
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

            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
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

            <div className="flex flex-wrap justify-end gap-2.5 border-t border-sand-border bg-brand-50/60 px-4 py-3.5 sm:px-6 sm:py-4">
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
