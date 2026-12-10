import React from 'react';
import {
  FolderKanban,
  Mail,
  MailOpen,
  SearchCheck,
  UserCog,
  Wrench,
  Activity,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  FileEdit,
  BookOpen,
} from 'lucide-react';
import { ContactMessage, SeoSettings, TrackingSettings } from '../../types';

export type AdminTabKey =
  | 'overview'
  | 'pages'
  | 'profile'
  | 'projects'
  | 'skills'
  | 'blogs'
  | 'seo'
  | 'tracking'
  | 'messages';

interface AdminOverviewTabProps {
  totalProjects: number;
  totalSkills: number;
  totalCustomPages: number;
  totalBlogs: number;
  messages: ContactMessage[];
  seo: SeoSettings;
  tracking: TrackingSettings;
  onSelectTab: (tab: AdminTabKey) => void;
}

export function computeSeoHealth(seo: SeoSettings): {
  score: number;
  label: string;
  checks: { label: string; ok: boolean }[];
} {
  const titleLen = seo.metaTitle.trim().length;
  const descLen = seo.metaDescription.trim().length;

  const checks = [
    { label: 'Meta title set (45–65 chars ideal)', ok: titleLen >= 45 && titleLen <= 65 },
    { label: 'Meta description set (130–165 chars ideal)', ok: descLen >= 130 && descLen <= 165 },
    { label: 'Focus keywords configured', ok: seo.focusKeywords.length >= 3 },
    { label: 'Open Graph title & description configured', ok: Boolean(seo.ogTitle && seo.ogDescription) },
    { label: 'Search engine indexing enabled (index, follow)', ok: seo.robotsIndex && seo.robotsFollow },
  ];

  const passed = checks.filter((c) => c.ok).length;
  const score = Math.round((passed / checks.length) * 100);
  const label = score >= 80 ? 'Optimal' : score >= 60 ? 'Fair' : 'Needs Review';
  return { score, label, checks };
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  totalProjects,
  totalSkills,
  totalCustomPages,
  totalBlogs,
  messages,
  seo,
  tracking,
  onSelectTab,
}) => {
  const unreadCount = messages.filter((m) => !m.read).length;
  const seoHealth = computeSeoHealth(seo);

  const activeIntegrationsCount = [
    tracking.gtmEnabled && tracking.gtmId,
    tracking.ga4Enabled && tracking.ga4Id,
    tracking.metaPixelEnabled && tracking.metaPixelId,
    tracking.gscVerification,
    tracking.bingVerification,
    tracking.customHeadEnabled && tracking.customHeadScripts,
    tracking.customBodyEnabled && tracking.customBodyScripts,
  ].filter(Boolean).length;

  const quickTools: {
    tab: AdminTabKey;
    title: string;
    desc: string;
    icon: React.ReactNode;
    meta: string;
  }[] = [
    {
      tab: 'pages',
      title: 'Pages & Content Editor',
      desc: 'Edit every built-in page, /services/* sub-pages & offerings, or create custom pages',
      icon: <FileEdit className="w-5 h-5 text-[#E50914]" />,
      meta: `${7 + totalSkills + totalCustomPages} pages`,
    },
    {
      tab: 'profile',
      title: 'Site Content & Profile',
      desc: 'Headline, bio, avatar upload, email, WhatsApp, and social links',
      icon: <UserCog className="w-5 h-5 text-[#E50914]" />,
      meta: 'Live sync',
    },
    {
      tab: 'projects',
      title: 'Projects Manager',
      desc: 'Add, update, reorder featured items, or upload thumbnails',
      icon: <FolderKanban className="w-5 h-5 text-[#E50914]" />,
      meta: `${totalProjects} entries`,
    },
    {
      tab: 'skills',
      title: 'Skills & Services',
      desc: 'Manage core agency pillars, deliverables, and capability tags',
      icon: <Wrench className="w-5 h-5 text-[#E50914]" />,
      meta: `${totalSkills} services`,
    },
    {
      tab: 'blogs',
      title: 'Blog Articles',
      desc: 'Publish, edit, or delete articles and update guide sections',
      icon: <BookOpen className="w-5 h-5 text-[#E50914]" />,
      meta: `${totalBlogs} posts`,
    },
    {
      tab: 'seo',
      title: 'SEO Tools Manager',
      desc: 'Meta tags, Open Graph preview, canonical URL, sitemap & robots',
      icon: <SearchCheck className="w-5 h-5 text-[#E50914]" />,
      meta: `${seoHealth.score}% score`,
    },
    {
      tab: 'tracking',
      title: 'Analytics & Tracking',
      desc: 'GTM, GA4, Meta Pixel, GSC, Bing, and custom head/body scripts',
      icon: <Activity className="w-5 h-5 text-[#E50914]" />,
      meta: `${activeIntegrationsCount} active`,
    },
    {
      tab: 'messages',
      title: 'Messages Inbox',
      desc: 'Review Contact Form submissions, mark read/unread, or delete',
      icon: <Mail className="w-5 h-5 text-[#E50914]" />,
      meta: `${unreadCount} unread`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Stat Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#626262] uppercase tracking-wider">
            <span>Total Projects</span>
            <FolderKanban className="w-4 h-4 text-[#171717]" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#171717] tabular-nums font-mono">
              {totalProjects}
            </span>
            <span className="text-xs text-[#626262]">{totalSkills} services</span>
          </div>
        </div>

        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#626262] uppercase tracking-wider">
            <span>Total Messages</span>
            <MailOpen className="w-4 h-4 text-[#171717]" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#171717] tabular-nums font-mono">
              {messages.length}
            </span>
            <span className="text-xs text-[#626262]">Contact inbox</span>
          </div>
        </div>

        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#626262] uppercase tracking-wider">
            <span>Unread Messages</span>
            <Mail className={`w-4 h-4 ${unreadCount > 0 ? 'text-[#E50914]' : 'text-[#171717]'}`} />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span
              className={`text-3xl font-extrabold tabular-nums font-mono ${
                unreadCount > 0 ? 'text-[#E50914]' : 'text-[#171717]'
              }`}
            >
              {unreadCount}
            </span>
            <button
              onClick={() => onSelectTab('messages')}
              className="text-xs font-semibold text-[#E50914] hover:underline cursor-pointer"
            >
              Open inbox &rarr;
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#626262] uppercase tracking-wider">
            <span>SEO Health</span>
            <SearchCheck
              className={`w-4 h-4 ${
                seoHealth.score >= 80
                  ? 'text-[#16A34A]'
                  : seoHealth.score >= 60
                  ? 'text-[#D97706]'
                  : 'text-[#DC2626]'
              }`}
            />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#171717] tabular-nums font-mono">
              {seoHealth.score}%
            </span>
            <span
              className={`text-xs font-bold ${
                seoHealth.score >= 80
                  ? 'text-[#16A34A]'
                  : seoHealth.score >= 60
                  ? 'text-[#D97706]'
                  : 'text-[#DC2626]'
              }`}
            >
              {seoHealth.label}
            </span>
          </div>
        </div>
      </div>

      {/* cPanel Tools Directory */}
      <div className="bg-white border border-[#E7E7E7] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E7E7E7] bg-[#F8F9FB] flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#171717] uppercase tracking-wider">
            Control Panel Modules
          </h2>
          <span className="text-xs text-[#626262]">Select a module to edit website configuration</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:gap-px bg-[#E7E7E7]">
          {quickTools.map((tool) => (
            <button
              key={tool.tab}
              onClick={() => onSelectTab(tool.tab)}
              className="bg-white hover:bg-[#F8F9FB] p-5 text-left transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-[#F8F9FB] border border-[#E7E7E7] flex items-center justify-center shrink-0 group-hover:border-[#E50914] transition-colors">
                  {tool.icon}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#171717] group-hover:text-[#E50914] transition-colors">
                    {tool.title}
                  </h3>
                  <p className="text-xs text-[#626262] mt-1 leading-relaxed">{tool.desc}</p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#E7E7E7]/70 text-xs">
                <span className="font-mono font-semibold text-[#171717] tabular-nums">{tool.meta}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#E50914]">
                  <span>Manage</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* SEO Checklist & Recent Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#171717]">SEO Diagnostics Checklist</h3>
            <button
              onClick={() => onSelectTab('seo')}
              className="text-xs font-semibold text-[#E50914] hover:underline cursor-pointer"
            >
              Optimize SEO
            </button>
          </div>
          <div className="space-y-2.5">
            {seoHealth.checks.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2.5 text-xs">
                {item.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />
                )}
                <span className={item.ok ? 'text-[#171717]' : 'text-[#626262] font-medium'}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E7E7E7] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E7E7E7] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#171717]">Recent Contact Inquiries</h3>
            <button
              onClick={() => onSelectTab('messages')}
              className="text-xs font-semibold text-[#E50914] hover:underline cursor-pointer"
            >
              View all ({messages.length})
            </button>
          </div>

          {messages.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#626262]">
              No client inquiries submitted yet. New contact form submissions appear here automatically.
            </div>
          ) : (
            <div className="divide-y divide-[#E7E7E7]">
              {messages.slice(0, 4).map((msg) => (
                <div
                  key={msg.id}
                  onClick={() => onSelectTab('messages')}
                  className="px-5 py-3.5 hover:bg-[#F8F9FB] transition-colors flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {!msg.read && <span className="w-2 h-2 rounded-full bg-[#E50914] shrink-0" />}
                      <span className="text-sm font-bold text-[#171717] truncate">
                        {msg.fullName}
                      </span>
                      <span className="text-xs text-[#626262] font-mono truncate">
                        ({msg.workEmail})
                      </span>
                    </div>
                    <p className="text-xs text-[#626262] truncate mt-0.5">{msg.message}</p>
                  </div>
                  <span className="text-[11px] font-mono text-[#626262] tabular-nums whitespace-nowrap shrink-0">
                    {new Date(msg.submittedAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
