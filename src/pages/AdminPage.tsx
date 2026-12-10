import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  LayoutDashboard,
  UserCog,
  FolderKanban,
  Wrench,
  SearchCheck,
  Activity,
  Mail,
  Bell,
  ExternalLink,
  LogOut,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  FileEdit,
  BookOpen,
} from 'lucide-react';
import { ContactMessage, PageRoute } from '../types';
import { useSiteData } from '../context/SiteDataContext';
import { siteApi } from '../services/siteApi';
import { supabase } from '../lib/supabase';
import { AdminLogin } from '../components/admin/AdminLogin';
import { AdminOverviewTab, AdminTabKey } from '../components/admin/AdminOverviewTab';
import { AdminPagesTab } from '../components/admin/AdminPagesTab';
import { AdminProfileTab } from '../components/admin/AdminProfileTab';
import { AdminProjectsTab } from '../components/admin/AdminProjectsTab';
import { AdminSkillsTab } from '../components/admin/AdminSkillsTab';
import { AdminBlogsTab } from '../components/admin/AdminBlogsTab';
import { AdminSeoTab } from '../components/admin/AdminSeoTab';
import { AdminTrackingTab } from '../components/admin/AdminTrackingTab';
import { AdminMessagesTab } from '../components/admin/AdminMessagesTab';

interface AdminPageProps {
  onNavigate: (page: PageRoute, optionOrSlug?: string) => void;
}

const TAB_TITLES: Record<AdminTabKey, string> = {
  overview: 'Overview',
  pages: 'Pages & Content',
  profile: 'Site Content & Profile',
  projects: 'Projects Manager',
  skills: 'Skills & Services',
  blogs: 'Blog Articles',
  seo: 'SEO Tools Manager',
  tracking: 'Analytics & Tracking',
  messages: 'Messages Inbox',
};

export const AdminPage: React.FC<AdminPageProps> = ({ onNavigate }) => {
  const {
    profile,
    projects,
    skills,
    pagesContent,
    customPages,
    blogs,
    seo,
    tracking,
    adminToken,
    adminEmail,
    setAdminSession,
    setProfile,
    setProjects,
    setSkills,
    setPagesContent,
    setCustomPages,
    setBlogs,
    setSeo,
    setTracking,
    refreshSiteData,
  } = useSiteData();

  const [activeTab, setActiveTab] = useState<AdminTabKey>('overview');
  const [tabHistory, setTabHistory] = useState<AdminTabKey[]>([]);
  const [pendingServiceSubPageSlug, setPendingServiceSubPageSlug] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [toast, setToast] = useState<{ message: string; isError: boolean } | null>(null);
  const [dismissedAlertUnreadCount, setDismissedAlertUnreadCount] = useState<number>(0);
  const knownMessageIdsRef = useRef<Set<string> | null>(null);

  const showToast = useCallback((message: string, isError = false) => {
    setToast({ message, isError });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const loadMessages = useCallback(
    async (notifyNew = false) => {
      if (!adminToken) return;
      try {
        const list = await siteApi.listMessages(adminToken);
        const prevIds = knownMessageIdsRef.current;

        if (notifyNew && prevIds !== null) {
          const freshUnread = list.filter((m) => !prevIds.has(m.id) && !m.read);
          if (freshUnread.length > 0) {
            const latest = freshUnread[0];
            showToast(
              `New request from ${latest.fullName}: ${latest.service}${
                latest.budget ? ` (${latest.budget})` : ''
              }`
            );
            setDismissedAlertUnreadCount(0);
          }
        }

        knownMessageIdsRef.current = new Set(list.map((m) => m.id));
        setMessages(list);
      } catch (err) {
        if (err instanceof Error && err.message.toLowerCase().includes('authentication')) {
          setAdminSession(null, null);
        }
      }
    },
    [adminToken, setAdminSession, showToast]
  );

  useEffect(() => {
    if (!adminToken) {
      knownMessageIdsRef.current = null;
      return;
    }

    loadMessages(false);
    refreshSiteData();

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadMessages(true);
      }
    }, 15000);

    const client = supabase;
    const channel = client
      ? client
          .channel('admin-messages-notifications')
          .on(
            'postgres_changes',
            { event: 'INSERT', schema: 'public', table: 'messages' },
            () => {
              loadMessages(true);
            }
          )
          .subscribe()
      : null;

    return () => {
      window.clearInterval(intervalId);
      if (channel && client) {
        client.removeChannel(channel);
      }
    };
  }, [adminToken, loadMessages, refreshSiteData]);

  const handleSignOut = async () => {
    try {
      if (supabase) {
        await supabase.auth.signOut();
      }
      if (adminToken) {
        await siteApi.logoutAdmin(adminToken);
      }
    } catch {
      // ignore network error during logout
    }
    setMessages([]);
    setAdminSession(null, null);
  };

  if (!adminToken) {
    return (
      <AdminLogin
        onSuccess={(token, email) => setAdminSession(token, email)}
        onNavigate={onNavigate}
      />
    );
  }

  const unreadCount = messages.filter((m) => !m.read).length;

  const navItems: { key: AdminTabKey; label: string; icon: React.ReactNode; badge?: number }[] = [
    { key: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { key: 'pages', label: 'Pages & Content', icon: <FileEdit className="w-4 h-4" /> },
    { key: 'profile', label: 'Site & Profile', icon: <UserCog className="w-4 h-4" /> },
    { key: 'projects', label: 'Projects', icon: <FolderKanban className="w-4 h-4" /> },
    { key: 'skills', label: 'Skills & Services', icon: <Wrench className="w-4 h-4" /> },
    { key: 'blogs', label: 'Blog Articles', icon: <BookOpen className="w-4 h-4" /> },
    { key: 'seo', label: 'SEO Tools', icon: <SearchCheck className="w-4 h-4" /> },
    { key: 'tracking', label: 'Analytics & Scripts', icon: <Activity className="w-4 h-4" /> },
    {
      key: 'messages',
      label: 'Messages Inbox',
      icon: <Mail className="w-4 h-4" />,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
  ];

  const handleTabSelect = (tab: AdminTabKey) => {
    if (tab !== activeTab) {
      setTabHistory((prev) => [...prev.slice(-10), activeTab]);
      setActiveTab(tab);
    }
    setSidebarOpen(false);
  };

  const handleGoBack = () => {
    if (tabHistory.length > 0) {
      const prevTab = tabHistory[tabHistory.length - 1];
      setTabHistory((prev) => prev.slice(0, -1));
      setActiveTab(prevTab);
    } else {
      setActiveTab('overview');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#171717] flex">
      {/* Desktop Sidebar (260px fixed) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-[#171717] text-white border-r border-[#262626] sticky top-0 h-screen">
        <div className="h-16 px-5 border-b border-[#262626] flex items-center gap-2.5 shrink-0">
          <div className="w-7 h-7 rounded bg-[#E50914] flex items-center justify-center shrink-0">
            <span className="w-2 h-2 bg-white rounded-xs transform rotate-45" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold tracking-wider uppercase truncate">
              {profile.brandName}
            </div>
            <div className="text-[10px] font-mono text-gray-400">cPanel Admin</div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Admin Navigation">
          {navItems.map((item) => {
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => handleTabSelect(item.key)}
                className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E50914] text-white'
                    : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold tabular-nums ${
                      active ? 'bg-white text-[#E50914]' : 'bg-[#E50914] text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#262626] space-y-3 text-xs shrink-0">
          <div className="truncate text-gray-400 font-mono text-[11px]">{adminEmail}</div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-white/15 text-gray-200 hover:bg-white/10 font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/50 backdrop-blur-xs flex"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-64 bg-[#171717] text-white h-full flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-4 border-b border-[#262626] flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider">cPanel Menu</span>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 text-gray-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const active = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    onClick={() => handleTabSelect(item.key)}
                    className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      active ? 'bg-[#E50914] text-white' : 'text-gray-300 hover:bg-white/10'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#E50914] text-white tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#262626]">
              <button
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-white/15 text-gray-200 text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Top Bar */}
        <header className="h-16 bg-white border-b border-[#E7E7E7] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E7E7E7] text-[#171717] hover:border-[#E50914] cursor-pointer"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            {activeTab !== 'overview' && (
              <button
                onClick={handleGoBack}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] hover:border-[#E50914] hover:text-[#E50914] text-xs font-bold text-[#171717] transition-colors cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            )}

            <div className="text-xs sm:text-sm text-[#626262] truncate">
              <button
                onClick={() => handleTabSelect('overview')}
                className="font-mono hover:text-[#E50914] transition-colors cursor-pointer"
              >
                Admin
              </button>
              <span className="mx-2">/</span>
              <span className="font-bold text-[#171717]">{TAB_TITLES[activeTab]}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => handleTabSelect('messages')}
              aria-label={
                unreadCount > 0
                  ? `${unreadCount} unread notifications in inbox`
                  : 'Open notifications inbox'
              }
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                unreadCount > 0
                  ? 'border-[#E50914] bg-red-50 text-[#E50914] hover:bg-[#E50914] hover:text-white'
                  : 'border-[#E7E7E7] bg-white text-[#171717] hover:border-[#E50914]'
              }`}
            >
              <Bell className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Notifications</span>
              {unreadCount > 0 && (
                <span className="font-mono tabular-nums">({unreadCount})</span>
              )}
            </button>

            <button
              onClick={() => onNavigate('home')}
              className="btn-brand-secondary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E7E7E7] bg-white text-xs font-bold text-[#171717] whitespace-nowrap cursor-pointer"
            >
              <span>View Live Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Unread Service Request / Inquiry Notification Banner */}
        {unreadCount > 0 &&
          activeTab !== 'messages' &&
          dismissedAlertUnreadCount !== unreadCount && (
            <div className="px-4 sm:px-6 pt-4">
              <div
                role="status"
                className="rounded-xl px-4 py-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[#E50914]/30 bg-red-50/70 text-[#171717]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Bell className="w-4 h-4 text-[#E50914] shrink-0" />
                  <p className="truncate">
                    <span className="font-bold">
                      {unreadCount} new {unreadCount === 1 ? 'request' : 'requests'}:
                    </span>{' '}
                    {(() => {
                      const latestUnread = messages.find((m) => !m.read);
                      if (!latestUnread) return 'Review your inbox for new submissions.';
                      return `${latestUnread.fullName} — ${latestUnread.service}${
                        latestUnread.budget ? ` (${latestUnread.budget})` : ''
                      }`;
                    })()}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleTabSelect('messages')}
                    className="px-3 py-1.5 rounded-lg bg-[#E50914] hover:bg-[#C6000D] text-white font-bold cursor-pointer whitespace-nowrap"
                  >
                    Open Inbox
                  </button>
                  <button
                    onClick={() => setDismissedAlertUnreadCount(unreadCount)}
                    aria-label="Dismiss unread alert"
                    className="p-1 text-[#626262] hover:text-[#171717] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

        {/* Feedback Banner */}
        {toast && (
          <div className="px-4 sm:px-6 pt-4">
            <div
              role="status"
              className={`rounded-xl px-4 py-3 text-xs font-semibold flex items-center justify-between gap-3 border ${
                toast.isError
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              <span className="flex items-center gap-2">
                {toast.isError ? (
                  <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                )}
                <span>{toast.message}</span>
              </span>
              <button
                onClick={() => setToast(null)}
                className="text-current opacity-70 hover:opacity-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Active Panel Viewport */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <AdminOverviewTab
              totalProjects={projects.length}
              totalSkills={skills.length}
              totalCustomPages={customPages.length}
              totalBlogs={blogs.length}
              messages={messages}
              seo={seo}
              tracking={tracking}
              onSelectTab={handleTabSelect}
            />
          )}

          {activeTab === 'pages' && (
            <AdminPagesTab
              pagesContent={pagesContent}
              customPages={customPages}
              skills={skills}
              initialServiceSubPageSlug={pendingServiceSubPageSlug}
              token={adminToken}
              onPagesContentUpdated={(updated) => setPagesContent(updated)}
              onCustomPagesUpdated={(updated) => setCustomPages(updated)}
              onPreviewRoute={(page, slug) => onNavigate(page, slug)}
              onClearInitialServiceSubPage={() => setPendingServiceSubPageSlug(null)}
              onManageSkills={() => handleTabSelect('skills')}
              onNotify={showToast}
            />
          )}

          {activeTab === 'profile' && (
            <AdminProfileTab
              profile={profile}
              token={adminToken}
              adminEmail={adminEmail}
              onUpdated={(updated) => setProfile(updated)}
              onCredentialsUpdated={(nextToken, nextEmail) => setAdminSession(nextToken, nextEmail)}
              onNotify={showToast}
            />
          )}

          {activeTab === 'projects' && (
            <AdminProjectsTab
              projects={projects}
              token={adminToken}
              onUpdated={(updated) => setProjects(updated)}
              onNotify={showToast}
            />
          )}

          {activeTab === 'skills' && (
            <AdminSkillsTab
              skills={skills}
              pagesContent={pagesContent}
              token={adminToken}
              onUpdated={(updated) => setSkills(updated)}
              onManageSubPage={(slug) => {
                setPendingServiceSubPageSlug(slug);
                handleTabSelect('pages');
              }}
              onNotify={showToast}
            />
          )}

          {activeTab === 'blogs' && (
            <AdminBlogsTab
              blogs={blogs}
              token={adminToken}
              onUpdated={(updated) => setBlogs(updated)}
              onNotify={showToast}
            />
          )}

          {activeTab === 'seo' && (
            <AdminSeoTab
              seo={seo}
              token={adminToken}
              onUpdated={(updated) => setSeo(updated)}
              onNotify={showToast}
            />
          )}

          {activeTab === 'tracking' && (
            <AdminTrackingTab
              tracking={tracking}
              token={adminToken}
              onUpdated={(updated) => setTracking(updated)}
              onNotify={showToast}
            />
          )}

          {activeTab === 'messages' && (
            <AdminMessagesTab
              messages={messages}
              token={adminToken}
              onUpdated={setMessages}
              onRefresh={loadMessages}
              onNotify={showToast}
            />
          )}
        </main>
      </div>
    </div>
  );
};
