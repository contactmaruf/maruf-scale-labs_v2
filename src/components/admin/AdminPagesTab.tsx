import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  FileEdit,
  Globe,
  Plus,
  Trash2,
  Eye,
  Pencil,
  Save,
  LayoutTemplate,
  Layers,
} from 'lucide-react';
import {
  BuiltInPagesContent,
  CustomPage,
  CustomPageSection,
  FounderProfileContent,
  FounderSkillCategory,
  PageRoute,
  SkillServiceItem,
  StepCardItem,
  TextCardItem,
} from '../../types';
import { siteApi } from '../../services/siteApi';
import { getServiceSlug } from '../../utils/serviceSlug';
import { getServiceSubPageDetail } from '../../data/servicePageDetails';
import { DEFAULT_PAGES_CONTENT } from '../../data/defaultPagesContent';
import { VideoUploadField } from './VideoUploadField';
import { ImageUploadField } from './ImageUploadField';
import { AdminServiceSubPageEditor } from './AdminServiceSubPageEditor';

interface AdminPagesTabProps {
  pagesContent: BuiltInPagesContent;
  customPages: CustomPage[];
  skills: SkillServiceItem[];
  initialServiceSubPageSlug?: string | null;
  token: string;
  onPagesContentUpdated: (updated: BuiltInPagesContent) => void;
  onCustomPagesUpdated: (updated: CustomPage[]) => void;
  onPreviewRoute: (page: PageRoute, slug?: string) => void;
  onClearInitialServiceSubPage?: () => void;
  onManageSkills?: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

type BuiltInPageKey = Exclude<keyof BuiltInPagesContent, 'serviceDetails'>;

interface BuiltInPageMeta {
  key: BuiltInPageKey;
  title: string;
  routePath: string;
  previewRoute: PageRoute;
  summary: string;
}

const BUILTIN_PAGES_LIST: BuiltInPageMeta[] = [
  {
    key: 'home',
    title: 'Home Page',
    routePath: '/',
    previewRoute: 'home',
    summary: 'Hero badges & CTAs, Who We Are, Value Proposition cards, Process steps, Featured & Bottom CTA',
  },
  {
    key: 'about',
    title: 'About Page',
    routePath: '/about',
    previewRoute: 'about',
    summary: 'Banner headings, Meet the Founder spotlight, Core Values, Approach methodology & Closing CTA',
  },
  {
    key: 'services',
    title: 'Services Page',
    routePath: '/services',
    previewRoute: 'services',
    summary: 'Services banner, 5-Phase Workflow Timeline steps & Custom proposal CTA',
  },
  {
    key: 'portfolio',
    title: 'Portfolio Page',
    routePath: '/portfolio',
    previewRoute: 'portfolio',
    summary: 'Selected works banner headings, subtitle & Collaboration CTA',
  },
  {
    key: 'blog',
    title: 'Blog Index Page',
    routePath: '/blog',
    previewRoute: 'blog',
    summary: 'Journal banner header, subtitle & Bottom work-with-us CTA',
  },
  {
    key: 'contact',
    title: 'Contact Page',
    routePath: '/contact',
    previewRoute: 'contact',
    summary: 'Get In Touch banner, Communication Channels header, Quote box & Form submit button label',
  },
  {
    key: 'footer',
    title: 'Footer & Legal Pages',
    routePath: '/privacy-policy, /terms-of-service, /refund-policy',
    previewRoute: 'privacy-policy',
    summary: 'Privacy Policy, Terms of Service & Refund Policy dedicated pages + Copyright footer text',
  },
];

function toSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
}

const EMPTY_CUSTOM_PAGE: Omit<CustomPage, 'id' | 'updatedAt'> = {
  slug: '',
  title: '',
  published: true,
  showInNav: true,
  showInFooter: true,
  heroEyebrow: 'Special Overview',
  heroTitle: '',
  heroSubtitle: '',
  heroVideoUrl: '',
  heroCtaLabel: 'Start Your Project',
  heroCtaTarget: '/contact',
  sections: [
    {
      id: 'sec-initial',
      type: 'text',
      heading: 'Overview',
      body: 'Write clear, helpful copy explaining the purpose of this page.',
      videoUrl: '',
    },
  ],
  metaTitle: '',
  metaDescription: '',
};

export const AdminPagesTab: React.FC<AdminPagesTabProps> = ({
  pagesContent,
  customPages,
  skills,
  initialServiceSubPageSlug,
  token,
  onPagesContentUpdated,
  onCustomPagesUpdated,
  onPreviewRoute,
  onClearInitialServiceSubPage,
  onManageSkills,
  onNotify,
}) => {
  const [editingBuiltIn, setEditingBuiltIn] = useState<BuiltInPageKey | null>(null);
  const [builtInDraft, setBuiltInDraft] = useState<BuiltInPagesContent>(pagesContent);
  const [isSavingBuiltIn, setIsSavingBuiltIn] = useState(false);

  const [editingServiceSlug, setEditingServiceSlug] = useState<string | null>(
    initialServiceSubPageSlug || null
  );

  useEffect(() => {
    if (initialServiceSubPageSlug) {
      setEditingServiceSlug(initialServiceSubPageSlug);
      setEditingBuiltIn(null);
      setEditingCustomId(null);
      onClearInitialServiceSubPage?.();
    }
  }, [initialServiceSubPageSlug, onClearInitialServiceSubPage]);

  const [editingCustomId, setEditingCustomId] = useState<string | 'new' | null>(null);
  const [customDraft, setCustomDraft] = useState<Omit<CustomPage, 'id' | 'updatedAt'>>(
    EMPTY_CUSTOM_PAGE
  );
  const [slugTouched, setSlugTouched] = useState(false);
  const [isSavingCustom, setIsSavingCustom] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openBuiltInEditor = (key: BuiltInPageKey) => {
    setBuiltInDraft(structuredClone(pagesContent));
    setEditingBuiltIn(key);
    setEditingCustomId(null);
    setEditingServiceSlug(null);
  };

  const openServiceSubPageEditor = (slug: string) => {
    setEditingServiceSlug(slug);
    setEditingBuiltIn(null);
    setEditingCustomId(null);
  };

  const openCustomCreate = () => {
    setCustomDraft(structuredClone(EMPTY_CUSTOM_PAGE));
    setSlugTouched(false);
    setEditingCustomId('new');
    setEditingBuiltIn(null);
    setEditingServiceSlug(null);
  };

  const openCustomEdit = (page: CustomPage) => {
    setCustomDraft({
      slug: page.slug,
      title: page.title,
      published: page.published,
      showInNav: page.showInNav,
      showInFooter: page.showInFooter,
      heroEyebrow: page.heroEyebrow,
      heroTitle: page.heroTitle,
      heroSubtitle: page.heroSubtitle,
      heroVideoUrl: page.heroVideoUrl || '',
      heroCtaLabel: page.heroCtaLabel || '',
      heroCtaTarget: page.heroCtaTarget || '',
      sections: structuredClone(page.sections || []),
      metaTitle: page.metaTitle,
      metaDescription: page.metaDescription,
    });
    setSlugTouched(true);
    setEditingCustomId(page.id);
    setEditingBuiltIn(null);
  };

  const handleSaveBuiltIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingBuiltIn) return;
    setIsSavingBuiltIn(true);
    try {
      const updated = await siteApi.updatePagesContent(builtInDraft, token);
      onPagesContentUpdated(updated);
      onNotify(`Saved changes to ${BUILTIN_PAGES_LIST.find((p) => p.key === editingBuiltIn)?.title || 'page content'}.`);
      setEditingBuiltIn(null);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save page content.', true);
    } finally {
      setIsSavingBuiltIn(false);
    }
  };

  const handleSaveCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingCustom || !editingCustomId) return;

    if (customDraft.title.trim().length < 2) {
      onNotify('Page title must be at least 2 characters.', true);
      return;
    }

    const payload = {
      ...customDraft,
      slug: toSlug(customDraft.slug || customDraft.title),
      heroTitle: customDraft.heroTitle.trim() || customDraft.title.trim(),
      metaTitle: customDraft.metaTitle.trim() || customDraft.title.trim(),
    };

    setIsSavingCustom(true);
    try {
      if (editingCustomId === 'new') {
        const created = await siteApi.createCustomPage(payload, token);
        onCustomPagesUpdated([...customPages, created]);
        onNotify(`Created new page "/${created.slug}".`);
      } else {
        const updated = await siteApi.updateCustomPage(editingCustomId, payload, token);
        onCustomPagesUpdated(customPages.map((p) => (p.id === editingCustomId ? updated : p)));
        onNotify(`Updated custom page "/${updated.slug}".`);
      }
      setEditingCustomId(null);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save custom page.', true);
    } finally {
      setIsSavingCustom(false);
    }
  };

  const handleDeleteCustom = async (id: string) => {
    try {
      await siteApi.deleteCustomPage(id, token);
      onCustomPagesUpdated(customPages.filter((p) => p.id !== id));
      setConfirmDeleteId(null);
      onNotify('Custom page deleted.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete custom page.', true);
    }
  };

  // --- Helpers for Custom Page Section Builder ---
  const addSection = (type: CustomPageSection['type']) => {
    const newSec: CustomPageSection = {
      id: `sec-${Date.now().toString(36)}`,
      type,
      heading:
        type === 'cta'
          ? 'Ready to Get Started?'
          : type === 'cards'
          ? 'Key Highlights'
          : 'Section Heading',
      body:
        type === 'cta'
          ? 'Connect with our team to discuss your goals.'
          : 'Add your content here.',
      items:
        type === 'cards'
          ? [{ title: 'Feature One', desc: 'Brief explanation of this highlight.' }]
          : undefined,
      buttonLabel: type === 'cta' ? "Let's Talk" : undefined,
      buttonTarget: type === 'cta' ? '/contact' : undefined,
    };
    setCustomDraft((prev) => ({ ...prev, sections: [...prev.sections, newSec] }));
  };

  const updateSection = (idx: number, patch: Partial<CustomPageSection>) => {
    setCustomDraft((prev) => ({
      ...prev,
      sections: prev.sections.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    }));
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= customDraft.sections.length) return;
    setCustomDraft((prev) => {
      const next = [...prev.sections];
      const [removed] = next.splice(idx, 1);
      next.splice(target, 0, removed);
      return { ...prev, sections: next };
    });
  };

  const removeSection = (idx: number) => {
    setCustomDraft((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== idx),
    }));
  };

  // --- View Mode: Service Sub-Page Editor (/services/:slug) ---
  if (editingServiceSlug) {
    const targetService = skills.find(
      (s) => getServiceSlug(s) === editingServiceSlug || s.id === editingServiceSlug
    );
    if (targetService) {
      return (
        <AdminServiceSubPageEditor
          service={targetService}
          pagesContent={pagesContent}
          token={token}
          onPagesContentUpdated={onPagesContentUpdated}
          onPreviewRoute={onPreviewRoute}
          onNotify={onNotify}
          onBack={() => setEditingServiceSlug(null)}
        />
      );
    }
  }

  // --- View Mode 2: Built-In Page Content Editor ---
  if (editingBuiltIn) {
    const meta = BUILTIN_PAGES_LIST.find((p) => p.key === editingBuiltIn)!;

    const updateTextCards = (
      sectionKey: 'home' | 'about',
      field: 'whyUsItems' | 'valuesItems',
      items: TextCardItem[]
    ) => {
      setBuiltInDraft((prev) => ({
        ...prev,
        [sectionKey]: {
          ...prev[sectionKey],
          [field]: items,
        },
      }));
    };

    const updateStepCards = (
      sectionKey: 'home' | 'services',
      field: 'processSteps' | 'workflowSteps',
      items: StepCardItem[]
    ) => {
      setBuiltInDraft((prev) => ({
        ...prev,
        [sectionKey]: {
          ...prev[sectionKey],
          [field]: items,
        },
      }));
    };

    return (
      <form onSubmit={handleSaveBuiltIn} className="space-y-6">
        {/* Top Back Header */}
        <div className="bg-white border border-[#E7E7E7] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setEditingBuiltIn(null)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] hover:border-[#E50914] text-xs font-bold text-[#171717] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to All Pages</span>
            </button>
            <div>
              <h2 className="text-base font-bold text-[#171717]">Editing: {meta.title}</h2>
              <p className="text-[11px] font-mono text-[#626262]">Route: {meta.routePath}</p>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSavingBuiltIn}
            className="btn-brand-primary inline-flex items-center justify-center gap-2 bg-[#E50914] hover:bg-[#C6000D] text-white px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSavingBuiltIn ? 'Saving...' : 'Save Page Content'}</span>
          </button>
        </div>

        {/* HOME PAGE FIELDS */}
        {editingBuiltIn === 'home' && (
          <div className="space-y-5">
            <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">Hero Controls</h3>
              <p className="text-[11px] text-[#626262]">
                Note: Main Headline, Subheadline &amp; Bio can also be edited in Site &amp; Profile.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Hero Top Badge</label>
                  <input
                    type="text"
                    value={builtInDraft.home.heroBadge}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, heroBadge: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Trust Tagline</label>
                  <input
                    type="text"
                    value={builtInDraft.home.heroTrustLine}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, heroTrustLine: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Primary CTA Label</label>
                  <input
                    type="text"
                    value={builtInDraft.home.heroPrimaryCta}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, heroPrimaryCta: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Secondary CTA Label</label>
                  <input
                    type="text"
                    value={builtInDraft.home.heroSecondaryCta}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, heroSecondaryCta: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                Section Headings (Who We Are, Services, Featured Showcase)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Who We Are Badge</label>
                  <input
                    type="text"
                    value={builtInDraft.home.whoWeAreBadge}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, whoWeAreBadge: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Who We Are Heading</label>
                  <input
                    type="text"
                    value={builtInDraft.home.whoWeAreHeading}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, whoWeAreHeading: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Services Eyebrow</label>
                  <input
                    type="text"
                    value={builtInDraft.home.servicesEyebrow}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, servicesEyebrow: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Services Heading</label>
                  <input
                    type="text"
                    value={builtInDraft.home.servicesHeading}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, servicesHeading: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Featured Showcase Eyebrow</label>
                  <input
                    type="text"
                    value={builtInDraft.home.featuredEyebrow}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, featuredEyebrow: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Featured Showcase Heading</label>
                  <input
                    type="text"
                    value={builtInDraft.home.featuredHeading}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, featuredHeading: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
                  />
                </div>
              </div>
            </div>

            {/* Why Us Cards */}
            <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                  Why Choose Us Section &amp; Cards ({builtInDraft.home.whyUsItems.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    updateTextCards('home', 'whyUsItems', [
                      ...builtInDraft.home.whyUsItems,
                      { title: 'New Pillar', desc: 'Description here.' },
                    ])
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E7E7E7] hover:border-[#E50914] text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Card</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Eyebrow</label>
                  <input
                    type="text"
                    value={builtInDraft.home.whyUsEyebrow}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, whyUsEyebrow: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Heading</label>
                  <input
                    type="text"
                    value={builtInDraft.home.whyUsHeading}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, whyUsHeading: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#171717] mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={builtInDraft.home.whyUsSubtitle}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, whyUsSubtitle: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {builtInDraft.home.whyUsItems.map((card, cIdx) => (
                  <div key={cIdx} className="p-3.5 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-bold text-[#E50914]">
                        Card #{cIdx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateTextCards(
                            'home',
                            'whyUsItems',
                            builtInDraft.home.whyUsItems.filter((_, i) => i !== cIdx)
                          )
                        }
                        className="text-xs text-[#DC2626] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      type="text"
                      value={card.title}
                      onChange={(e) =>
                        updateTextCards(
                          'home',
                          'whyUsItems',
                          builtInDraft.home.whyUsItems.map((item, i) =>
                            i === cIdx ? { ...item, title: e.target.value } : item
                          )
                        )
                      }
                      className="w-full px-3 py-1.5 rounded border border-[#E7E7E7] bg-white text-xs font-semibold"
                    />
                    <textarea
                      rows={2}
                      value={card.desc}
                      onChange={(e) =>
                        updateTextCards(
                          'home',
                          'whyUsItems',
                          builtInDraft.home.whyUsItems.map((item, i) =>
                            i === cIdx ? { ...item, desc: e.target.value } : item
                          )
                        )
                      }
                      className="w-full px-3 py-1.5 rounded border border-[#E7E7E7] bg-white text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Process Steps */}
            <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                  Process Steps ({builtInDraft.home.processSteps.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    updateStepCards('home', 'processSteps', [
                      ...builtInDraft.home.processSteps,
                      {
                        step: `Step 0${builtInDraft.home.processSteps.length + 1}`,
                        title: 'New Step',
                        desc: 'Step details...',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E7E7E7] hover:border-[#E50914] text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Step</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Eyebrow</label>
                  <input
                    type="text"
                    value={builtInDraft.home.processEyebrow}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, processEyebrow: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Heading</label>
                  <input
                    type="text"
                    value={builtInDraft.home.processHeading}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, processHeading: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {builtInDraft.home.processSteps.map((stepObj, sIdx) => (
                  <div key={sIdx} className="p-3.5 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={stepObj.step}
                        onChange={(e) =>
                          updateStepCards(
                            'home',
                            'processSteps',
                            builtInDraft.home.processSteps.map((st, i) =>
                              i === sIdx ? { ...st, step: e.target.value } : st
                            )
                          )
                        }
                        className="w-28 px-2.5 py-1 rounded border border-[#E7E7E7] bg-white text-[11px] font-mono font-bold text-[#E50914]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateStepCards(
                            'home',
                            'processSteps',
                            builtInDraft.home.processSteps.filter((_, i) => i !== sIdx)
                          )
                        }
                        className="text-xs text-[#DC2626] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      type="text"
                      value={stepObj.title}
                      onChange={(e) =>
                        updateStepCards(
                          'home',
                          'processSteps',
                          builtInDraft.home.processSteps.map((st, i) =>
                            i === sIdx ? { ...st, title: e.target.value } : st
                          )
                        )
                      }
                      className="w-full px-3 py-1.5 rounded border border-[#E7E7E7] bg-white text-xs font-semibold"
                    />
                    <textarea
                      rows={2}
                      value={stepObj.desc}
                      onChange={(e) =>
                        updateStepCards(
                          'home',
                          'processSteps',
                          builtInDraft.home.processSteps.map((st, i) =>
                            i === sIdx ? { ...st, desc: e.target.value } : st
                          )
                        )
                      }
                      className="w-full px-3 py-1.5 rounded border border-[#E7E7E7] bg-white text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom CTA */}
            <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                Bottom Dark CTA Section
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Eyebrow</label>
                  <input
                    type="text"
                    value={builtInDraft.home.ctaEyebrow}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, ctaEyebrow: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Button Label</label>
                  <input
                    type="text"
                    value={builtInDraft.home.ctaButtonLabel}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, ctaButtonLabel: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#171717] mb-1">Heading</label>
                  <input
                    type="text"
                    value={builtInDraft.home.ctaHeading}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, ctaHeading: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#171717] mb-1">Subtitle</label>
                  <textarea
                    rows={2}
                    value={builtInDraft.home.ctaSubtitle}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, home: { ...p.home, ctaSubtitle: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#E7E7E7] rounded-xl p-5">
              <VideoUploadField
                label="Home Showcase Video Section (Optional)"
                value={builtInDraft.home.showcaseVideoUrl || ''}
                folder="pages"
                onChange={(url) =>
                  setBuiltInDraft((p) => ({ ...p, home: { ...p.home, showcaseVideoUrl: url } }))
                }
                onNotify={onNotify}
              />
            </div>
          </div>
        )}

        {/* ABOUT PAGE FIELDS */}
        {editingBuiltIn === 'about' && (
          <div className="space-y-5">
            <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">Top Banner</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Eyebrow</label>
                  <input
                    type="text"
                    value={builtInDraft.about.bannerEyebrow}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, about: { ...p.about, bannerEyebrow: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Main Heading</label>
                  <input
                    type="text"
                    value={builtInDraft.about.bannerHeading}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, about: { ...p.about, bannerHeading: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                Meet the Founder Spotlight
              </h3>
              <p className="text-[11px] text-[#626262]">
                Displays directly on /about. Portrait photos are automatically compressed to WebP (max 800px) and saved to Supabase Storage.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">
                    Eyebrow / Badge
                  </label>
                  <input
                    type="text"
                    value={builtInDraft.about.founderEyebrow ?? 'MEET THE FOUNDER'}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({
                        ...p,
                        about: { ...p.about, founderEyebrow: e.target.value },
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">
                    Founder Name
                  </label>
                  <input
                    type="text"
                    value={builtInDraft.about.founderName ?? 'Firoj Mahmud Maruf'}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({
                        ...p,
                        about: { ...p.about, founderName: e.target.value },
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#171717] mb-1">
                    Short Bio / Description
                  </label>
                  <textarea
                    rows={3}
                    value={
                      builtInDraft.about.founderBio ??
                      'Founder, Maruf Scale Labs | AI Automation, Digital Marketing, Web Dev, SaaS & Brand Design that helps businesses scale | B.Sc. in EEE | Rajshahi, Bangladesh'
                    }
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({
                        ...p,
                        about: { ...p.about, founderBio: e.target.value },
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div className="md:col-span-2 pt-2 border-t border-[#E7E7E7]">
                  <ImageUploadField
                    label="Founder Portrait Image"
                    value={builtInDraft.about.founderImage || ''}
                    folder="profile"
                    maxWidth={800}
                    quality={0.85}
                    uploadButtonLabel="Upload Portrait Photo"
                    helperText="Auto-compressed to WebP (max 800px, quality 0.85) • PNG, JPG, WEBP"
                    onChange={(url) =>
                      setBuiltInDraft((p) => ({
                        ...p,
                        about: { ...p.about, founderImage: url },
                      }))
                    }
                    onNotify={onNotify}
                  />
                </div>
              </div>
            </div>

            {/* Dedicated Founder Profile Page (/about/firoj-mahmud-maruf) */}
            {(() => {
              const fpDefaults = DEFAULT_PAGES_CONTENT.about.founderProfile!;
              const fp: FounderProfileContent = {
                ...fpDefaults,
                ...(builtInDraft.about.founderProfile || {}),
                introParagraphs:
                  builtInDraft.about.founderProfile?.introParagraphs || fpDefaults.introParagraphs,
                skillCategories:
                  builtInDraft.about.founderProfile?.skillCategories || fpDefaults.skillCategories,
                storyParagraphs:
                  builtInDraft.about.founderProfile?.storyParagraphs || fpDefaults.storyParagraphs,
              };
              const updateFp = (patch: Partial<FounderProfileContent>) =>
                setBuiltInDraft((p) => ({
                  ...p,
                  about: {
                    ...p.about,
                    founderProfile: {
                      ...fpDefaults,
                      ...(p.about.founderProfile || {}),
                      ...patch,
                    },
                  },
                }));

              return (
                <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E7E7] pb-3">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                        Dedicated Founder Profile Page (/about/firoj-mahmud-maruf)
                      </h3>
                      <p className="text-[11px] text-[#626262] mt-0.5">
                        Controls the full biography, contact links, categorized skills, founder story, and SEO tags on /about/firoj-mahmud-maruf.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onPreviewRoute('about', 'firoj-mahmud-maruf')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] hover:border-[#E50914] text-xs font-semibold text-[#171717] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#E50914]" />
                      <span>Preview Profile Page</span>
                    </button>
                  </div>

                  {/* Hero Identity & Direct Contact */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#171717] mb-1">
                        Role Title
                      </label>
                      <input
                        type="text"
                        value={fp.roleTitle}
                        onChange={(e) => updateFp({ roleTitle: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#171717] mb-1">
                        Education Credential
                      </label>
                      <input
                        type="text"
                        value={fp.education}
                        onChange={(e) => updateFp({ education: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#171717] mb-1">
                        Location
                      </label>
                      <input
                        type="text"
                        value={fp.location}
                        onChange={(e) => updateFp({ location: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#171717] mb-1">
                        Direct Phone / WhatsApp
                      </label>
                      <input
                        type="text"
                        value={fp.phone}
                        onChange={(e) => updateFp({ phone: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#171717] mb-1">
                        Direct Email
                      </label>
                      <input
                        type="email"
                        value={fp.email}
                        onChange={(e) => updateFp({ email: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#171717] mb-1">
                        WhatsApp Link (Optional Override)
                      </label>
                      <input
                        type="url"
                        value={fp.whatsappUrl || ''}
                        onChange={(e) => updateFp({ whatsappUrl: e.target.value })}
                        placeholder="https://wa.me/8801612750504"
                        className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-xs font-mono"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-[#171717] mb-1">
                        Facebook URL (Optional Override — otherwise uses Site &amp; Profile Facebook URL)
                      </label>
                      <input
                        type="url"
                        value={fp.facebookUrl || ''}
                        onChange={(e) => updateFp({ facebookUrl: e.target.value })}
                        placeholder="https://facebook.com/..."
                        className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-xs font-mono"
                      />
                    </div>
                  </div>

                  {/* Multi-Disciplinary Intro */}
                  <div className="pt-3 border-t border-[#E7E7E7] space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#171717]">
                      About Me &amp; Multi-Disciplinary Intro
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#171717] mb-1">
                          Section Eyebrow
                        </label>
                        <input
                          type="text"
                          value={fp.introEyebrow}
                          onChange={(e) => updateFp({ introEyebrow: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#171717] mb-1">
                          Section Heading
                        </label>
                        <input
                          type="text"
                          value={fp.introHeading}
                          onChange={(e) => updateFp({ introHeading: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#171717] mb-1">
                        Introduction Paragraphs (separate paragraphs with a blank line)
                      </label>
                      <textarea
                        rows={5}
                        value={fp.introParagraphs.join('\n\n')}
                        onChange={(e) =>
                          updateFp({
                            introParagraphs: e.target.value
                              .split(/\n\s*\n/)
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                      />
                    </div>
                  </div>

                  {/* Categorized Skill Cards */}
                  <div className="pt-3 border-t border-[#E7E7E7] space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#171717]">
                        Categorized Skill Cards ({fp.skillCategories.length})
                      </h4>
                      <button
                        type="button"
                        onClick={() =>
                          updateFp({
                            skillCategories: [
                              ...fp.skillCategories,
                              {
                                id: `cat-${Date.now().toString(36)}`,
                                title: 'New Skill Domain',
                                summary: '',
                                items: ['Skill 1', 'Skill 2'],
                              },
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#E50914] hover:underline cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Category
                      </button>
                    </div>
                    <div className="space-y-3">
                      {fp.skillCategories.map((cat, cIdx) => {
                        const updateCat = (patch: Partial<FounderSkillCategory>) => {
                          const next = [...fp.skillCategories];
                          next[cIdx] = { ...next[cIdx], ...patch };
                          updateFp({ skillCategories: next });
                        };
                        return (
                          <div
                            key={cat.id || cIdx}
                            className="p-3.5 rounded-lg bg-[#F8F9FB] border border-[#E7E7E7] space-y-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <input
                                type="text"
                                value={cat.title}
                                onChange={(e) => updateCat({ title: e.target.value })}
                                placeholder="Category Title"
                                className="flex-1 px-3 py-1.5 rounded border border-[#E7E7E7] bg-white text-sm font-semibold"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateFp({
                                    skillCategories: fp.skillCategories.filter((_, i) => i !== cIdx),
                                  })
                                }
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                aria-label="Delete skill category"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <input
                              type="text"
                              value={cat.summary || ''}
                              onChange={(e) => updateCat({ summary: e.target.value })}
                              placeholder="Short category summary"
                              className="w-full px-3 py-1.5 rounded border border-[#E7E7E7] bg-white text-xs"
                            />
                            <div>
                              <label className="block text-[11px] font-semibold text-[#626262] mb-1">
                                Skills / Badges (comma or newline separated)
                              </label>
                              <textarea
                                rows={2}
                                value={cat.items.join(', ')}
                                onChange={(e) =>
                                  updateCat({
                                    items: e.target.value
                                      .split(/[,\n]+/)
                                      .map((s) => s.trim())
                                      .filter(Boolean),
                                  })
                                }
                                className="w-full px-3 py-1.5 rounded border border-[#E7E7E7] bg-white text-xs"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Why I Started Maruf Scale Labs */}
                  <div className="pt-3 border-t border-[#E7E7E7] space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#171717]">
                      Why I Started Maruf Scale Labs (Story &amp; CTA)
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#171717] mb-1">
                          Story Eyebrow
                        </label>
                        <input
                          type="text"
                          value={fp.storyEyebrow}
                          onChange={(e) => updateFp({ storyEyebrow: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#171717] mb-1">
                          Story Heading
                        </label>
                        <input
                          type="text"
                          value={fp.storyHeading}
                          onChange={(e) => updateFp({ storyHeading: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#171717] mb-1">
                        Founder Story Paragraphs (separate paragraphs with a blank line)
                      </label>
                      <textarea
                        rows={6}
                        value={fp.storyParagraphs.join('\n\n')}
                        onChange={(e) =>
                          updateFp({
                            storyParagraphs: e.target.value
                              .split(/\n\s*\n/)
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#171717] mb-1">
                          Profile Closing CTA Heading
                        </label>
                        <input
                          type="text"
                          value={fp.ctaHeading}
                          onChange={(e) => updateFp({ ctaHeading: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#171717] mb-1">
                          Profile Closing CTA Subtitle
                        </label>
                        <input
                          type="text"
                          value={fp.ctaSubtitle}
                          onChange={(e) => updateFp({ ctaSubtitle: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* SEO Settings for /about/firoj-mahmud-maruf */}
                  <div className="pt-3 border-t border-[#E7E7E7] grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#171717] mb-1">
                        SEO Page Title (&lt;title&gt;)
                      </label>
                      <input
                        type="text"
                        value={fp.seoTitle || ''}
                        onChange={(e) => updateFp({ seoTitle: e.target.value })}
                        placeholder="Firoj Mahmud Maruf — Founder, Maruf Scale Labs"
                        className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#171717] mb-1">
                        SEO Meta Description
                      </label>
                      <input
                        type="text"
                        value={fp.seoDescription || ''}
                        onChange={(e) => updateFp({ seoDescription: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-xs"
                      />
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                  Core Values ({builtInDraft.about.valuesItems.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    updateTextCards('about', 'valuesItems', [
                      ...builtInDraft.about.valuesItems,
                      { title: 'New Value', desc: 'Description here.' },
                    ])
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E7E7E7] hover:border-[#E50914] text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Value</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Eyebrow</label>
                  <input
                    type="text"
                    value={builtInDraft.about.valuesEyebrow}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, about: { ...p.about, valuesEyebrow: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Heading</label>
                  <input
                    type="text"
                    value={builtInDraft.about.valuesHeading}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, about: { ...p.about, valuesHeading: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#171717] mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={builtInDraft.about.valuesSubtitle}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, about: { ...p.about, valuesSubtitle: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {builtInDraft.about.valuesItems.map((val, idx) => (
                  <div key={idx} className="p-3.5 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-bold text-[#E50914]">#{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateTextCards(
                            'about',
                            'valuesItems',
                            builtInDraft.about.valuesItems.filter((_, i) => i !== idx)
                          )
                        }
                        className="text-xs text-[#DC2626] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      type="text"
                      value={val.title}
                      onChange={(e) =>
                        updateTextCards(
                          'about',
                          'valuesItems',
                          builtInDraft.about.valuesItems.map((v, i) =>
                            i === idx ? { ...v, title: e.target.value } : v
                          )
                        )
                      }
                      className="w-full px-3 py-1.5 rounded border border-[#E7E7E7] bg-white text-xs font-semibold"
                    />
                    <textarea
                      rows={2}
                      value={val.desc}
                      onChange={(e) =>
                        updateTextCards(
                          'about',
                          'valuesItems',
                          builtInDraft.about.valuesItems.map((v, i) =>
                            i === idx ? { ...v, desc: e.target.value } : v
                          )
                        )
                      }
                      className="w-full px-3 py-1.5 rounded border border-[#E7E7E7] bg-white text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                Methodology Section &amp; Closing CTA
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Eyebrow</label>
                  <input
                    type="text"
                    value={builtInDraft.about.approachEyebrow}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, about: { ...p.about, approachEyebrow: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Heading</label>
                  <input
                    type="text"
                    value={builtInDraft.about.approachHeading}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, about: { ...p.about, approachHeading: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#171717] mb-1">
                    Methodology Paragraphs (separate paragraphs with a blank line)
                  </label>
                  <textarea
                    rows={6}
                    value={builtInDraft.about.approachParagraphs.join('\n\n')}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          approachParagraphs: e.target.value
                            .split(/\n{2,}/)
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Closing CTA Heading</label>
                  <input
                    type="text"
                    value={builtInDraft.about.ctaHeading}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, about: { ...p.about, ctaHeading: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Closing CTA Button</label>
                  <input
                    type="text"
                    value={builtInDraft.about.ctaButtonLabel}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, about: { ...p.about, ctaButtonLabel: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#171717] mb-1">Closing CTA Subtitle</label>
                  <input
                    type="text"
                    value={builtInDraft.about.ctaSubtitle}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, about: { ...p.about, ctaSubtitle: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div className="md:col-span-2 pt-2 border-t border-[#E7E7E7]">
                  <VideoUploadField
                    label="About Page Video Section (Optional)"
                    value={builtInDraft.about.sectionVideoUrl || ''}
                    folder="pages"
                    onChange={(url) =>
                      setBuiltInDraft((p) => ({ ...p, about: { ...p.about, sectionVideoUrl: url } }))
                    }
                    onNotify={onNotify}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SERVICES PAGE FIELDS */}
        {editingBuiltIn === 'services' && (
          <div className="space-y-5">
            <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">Top Banner</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Eyebrow</label>
                  <input
                    type="text"
                    value={builtInDraft.services.bannerEyebrow}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, services: { ...p.services, bannerEyebrow: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Main Heading</label>
                  <input
                    type="text"
                    value={builtInDraft.services.bannerHeading}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, services: { ...p.services, bannerHeading: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#171717] mb-1">Subtitle</label>
                  <textarea
                    rows={2}
                    value={builtInDraft.services.bannerSubtitle}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, services: { ...p.services, bannerSubtitle: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                  Workflow Timeline Steps ({builtInDraft.services.workflowSteps.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    updateStepCards('services', 'workflowSteps', [
                      ...builtInDraft.services.workflowSteps,
                      {
                        step: `0${builtInDraft.services.workflowSteps.length + 1}`,
                        title: 'New Stage',
                        desc: 'Stage details...',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E7E7E7] hover:border-[#E50914] text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Stage</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Eyebrow</label>
                  <input
                    type="text"
                    value={builtInDraft.services.workflowEyebrow}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, services: { ...p.services, workflowEyebrow: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Heading</label>
                  <input
                    type="text"
                    value={builtInDraft.services.workflowHeading}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, services: { ...p.services, workflowHeading: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#171717] mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={builtInDraft.services.workflowSubtitle}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, services: { ...p.services, workflowSubtitle: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {builtInDraft.services.workflowSteps.map((st, sIdx) => (
                  <div key={sIdx} className="p-3.5 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] space-y-2">
                    <div className="flex items-center justify-between">
                      <input
                        type="text"
                        value={st.step}
                        onChange={(e) =>
                          updateStepCards(
                            'services',
                            'workflowSteps',
                            builtInDraft.services.workflowSteps.map((item, i) =>
                              i === sIdx ? { ...item, step: e.target.value } : item
                            )
                          )
                        }
                        className="w-20 px-2.5 py-1 rounded border border-[#E7E7E7] bg-white text-[11px] font-mono font-bold text-[#E50914]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateStepCards(
                            'services',
                            'workflowSteps',
                            builtInDraft.services.workflowSteps.filter((_, i) => i !== sIdx)
                          )
                        }
                        className="text-xs text-[#DC2626] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      type="text"
                      value={st.title}
                      onChange={(e) =>
                        updateStepCards(
                          'services',
                          'workflowSteps',
                          builtInDraft.services.workflowSteps.map((item, i) =>
                            i === sIdx ? { ...item, title: e.target.value } : item
                          )
                        )
                      }
                      className="w-full px-3 py-1.5 rounded border border-[#E7E7E7] bg-white text-xs font-semibold"
                    />
                    <textarea
                      rows={2}
                      value={st.desc}
                      onChange={(e) =>
                        updateStepCards(
                          'services',
                          'workflowSteps',
                          builtInDraft.services.workflowSteps.map((item, i) =>
                            i === sIdx ? { ...item, desc: e.target.value } : item
                          )
                        )
                      }
                      className="w-full px-3 py-1.5 rounded border border-[#E7E7E7] bg-white text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">Bottom CTA</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">CTA Heading</label>
                  <input
                    type="text"
                    value={builtInDraft.services.ctaHeading}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, services: { ...p.services, ctaHeading: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] mb-1">Button Label</label>
                  <input
                    type="text"
                    value={builtInDraft.services.ctaButtonLabel}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, services: { ...p.services, ctaButtonLabel: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#171717] mb-1">CTA Subtitle</label>
                  <textarea
                    rows={2}
                    value={builtInDraft.services.ctaSubtitle}
                    onChange={(e) =>
                      setBuiltInDraft((p) => ({ ...p, services: { ...p.services, ctaSubtitle: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                  />
                </div>
                <div className="md:col-span-2 pt-2 border-t border-[#E7E7E7]">
                  <VideoUploadField
                    label="Services Overview Video Section (Optional)"
                    value={builtInDraft.services.sectionVideoUrl || ''}
                    folder="pages"
                    onChange={(url) =>
                      setBuiltInDraft((p) => ({ ...p, services: { ...p.services, sectionVideoUrl: url } }))
                    }
                    onNotify={onNotify}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PORTFOLIO OR BLOG INDEX PAGE FIELDS */}
        {(editingBuiltIn === 'portfolio' || editingBuiltIn === 'blog') && (
          <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
              {editingBuiltIn === 'portfolio' ? 'Portfolio' : 'Blog Index'} Copy &amp; CTA
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#171717] mb-1">Banner Eyebrow</label>
                <input
                  type="text"
                  value={builtInDraft[editingBuiltIn].bannerEyebrow}
                  onChange={(e) =>
                    setBuiltInDraft((p) => ({
                      ...p,
                      [editingBuiltIn]: { ...p[editingBuiltIn], bannerEyebrow: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#171717] mb-1">Banner Heading</label>
                <input
                  type="text"
                  value={builtInDraft[editingBuiltIn].bannerHeading}
                  onChange={(e) =>
                    setBuiltInDraft((p) => ({
                      ...p,
                      [editingBuiltIn]: { ...p[editingBuiltIn], bannerHeading: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-[#171717] mb-1">Banner Subtitle</label>
                <textarea
                  rows={2}
                  value={builtInDraft[editingBuiltIn].bannerSubtitle}
                  onChange={(e) =>
                    setBuiltInDraft((p) => ({
                      ...p,
                      [editingBuiltIn]: { ...p[editingBuiltIn], bannerSubtitle: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#171717] mb-1">Bottom CTA Eyebrow</label>
                <input
                  type="text"
                  value={builtInDraft[editingBuiltIn].ctaEyebrow}
                  onChange={(e) =>
                    setBuiltInDraft((p) => ({
                      ...p,
                      [editingBuiltIn]: { ...p[editingBuiltIn], ctaEyebrow: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#171717] mb-1">Bottom CTA Button</label>
                <input
                  type="text"
                  value={builtInDraft[editingBuiltIn].ctaButtonLabel}
                  onChange={(e) =>
                    setBuiltInDraft((p) => ({
                      ...p,
                      [editingBuiltIn]: { ...p[editingBuiltIn], ctaButtonLabel: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-[#171717] mb-1">Bottom CTA Heading</label>
                <input
                  type="text"
                  value={builtInDraft[editingBuiltIn].ctaHeading}
                  onChange={(e) =>
                    setBuiltInDraft((p) => ({
                      ...p,
                      [editingBuiltIn]: { ...p[editingBuiltIn], ctaHeading: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-[#171717] mb-1">Bottom CTA Subtitle</label>
                <textarea
                  rows={2}
                  value={builtInDraft[editingBuiltIn].ctaSubtitle}
                  onChange={(e) =>
                    setBuiltInDraft((p) => ({
                      ...p,
                      [editingBuiltIn]: { ...p[editingBuiltIn], ctaSubtitle: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                />
              </div>
              <div className="md:col-span-2 pt-2 border-t border-[#E7E7E7]">
                <VideoUploadField
                  label={`${editingBuiltIn === 'portfolio' ? 'Portfolio' : 'Blog'} Showcase Video Section (Optional)`}
                  value={builtInDraft[editingBuiltIn].sectionVideoUrl || ''}
                  folder="pages"
                  onChange={(url) =>
                    setBuiltInDraft((p) => ({
                      ...p,
                      [editingBuiltIn]: { ...p[editingBuiltIn], sectionVideoUrl: url },
                    }))
                  }
                  onNotify={onNotify}
                />
              </div>
            </div>
          </div>
        )}

        {/* CONTACT PAGE FIELDS */}
        {editingBuiltIn === 'contact' && (
          <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
              Contact Page Content
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#171717] mb-1">Banner Eyebrow</label>
                <input
                  type="text"
                  value={builtInDraft.contact.bannerEyebrow}
                  onChange={(e) =>
                    setBuiltInDraft((p) => ({ ...p, contact: { ...p.contact, bannerEyebrow: e.target.value } }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#171717] mb-1">Submit Button Label</label>
                <input
                  type="text"
                  value={builtInDraft.contact.submitButtonLabel}
                  onChange={(e) =>
                    setBuiltInDraft((p) => ({ ...p, contact: { ...p.contact, submitButtonLabel: e.target.value } }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-[#171717] mb-1">Banner Heading</label>
                <input
                  type="text"
                  value={builtInDraft.contact.bannerHeading}
                  onChange={(e) =>
                    setBuiltInDraft((p) => ({ ...p, contact: { ...p.contact, bannerHeading: e.target.value } }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-[#171717] mb-1">Banner Subtitle</label>
                <textarea
                  rows={2}
                  value={builtInDraft.contact.bannerSubtitle}
                  onChange={(e) =>
                    setBuiltInDraft((p) => ({ ...p, contact: { ...p.contact, bannerSubtitle: e.target.value } }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#171717] mb-1">Channels Box Heading</label>
                <input
                  type="text"
                  value={builtInDraft.contact.channelsHeading}
                  onChange={(e) =>
                    setBuiltInDraft((p) => ({ ...p, contact: { ...p.contact, channelsHeading: e.target.value } }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#171717] mb-1">Quote Headline</label>
                <input
                  type="text"
                  value={builtInDraft.contact.quoteText}
                  onChange={(e) =>
                    setBuiltInDraft((p) => ({ ...p, contact: { ...p.contact, quoteText: e.target.value } }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-[#171717] mb-1">Channels Subtitle</label>
                <input
                  type="text"
                  value={builtInDraft.contact.channelsSubtitle}
                  onChange={(e) =>
                    setBuiltInDraft((p) => ({ ...p, contact: { ...p.contact, channelsSubtitle: e.target.value } }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-[#171717] mb-1">Quote Subtext</label>
                <input
                  type="text"
                  value={builtInDraft.contact.quoteSubtext}
                  onChange={(e) =>
                    setBuiltInDraft((p) => ({ ...p, contact: { ...p.contact, quoteSubtext: e.target.value } }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
                />
              </div>
              <div className="md:col-span-2 pt-2 border-t border-[#E7E7E7]">
                <VideoUploadField
                  label="Contact Page Intro Video (Optional)"
                  value={builtInDraft.contact.sectionVideoUrl || ''}
                  folder="pages"
                  onChange={(url) =>
                    setBuiltInDraft((p) => ({ ...p, contact: { ...p.contact, sectionVideoUrl: url } }))
                  }
                  onNotify={onNotify}
                />
              </div>
            </div>
          </div>
        )}

        {/* FOOTER & LEGAL FIELDS */}
        {editingBuiltIn === 'footer' && (
          <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-5">
            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">
                Copyright Suffix Note
              </label>
              <input
                type="text"
                value={builtInDraft.footer.copyrightNote}
                onChange={(e) =>
                  setBuiltInDraft((p) => ({
                    ...p,
                    footer: { ...p.footer, copyrightNote: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>

            <p className="text-xs text-[#626262] bg-[#F8F9FB] border border-[#E7E7E7] rounded-lg px-3.5 py-2.5">
              Formatting tip: Separate sections with a blank line. Start a section with a heading on the first line and its body paragraph on the next line.
            </p>

            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">
                Privacy Policy Sections (/privacy-policy)
              </label>
              <textarea
                rows={7}
                value={builtInDraft.footer.privacyParagraphs.join('\n\n')}
                onChange={(e) =>
                  setBuiltInDraft((p) => ({
                    ...p,
                    footer: {
                      ...p.footer,
                      privacyParagraphs: e.target.value
                        .split(/\n{2,}/)
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  }))
                }
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">
                Terms of Service Sections (/terms-of-service)
              </label>
              <textarea
                rows={7}
                value={builtInDraft.footer.termsParagraphs.join('\n\n')}
                onChange={(e) =>
                  setBuiltInDraft((p) => ({
                    ...p,
                    footer: {
                      ...p.footer,
                      termsParagraphs: e.target.value
                        .split(/\n{2,}/)
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  }))
                }
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">
                Refund Policy Sections (/refund-policy)
              </label>
              <textarea
                rows={7}
                value={builtInDraft.footer.refundParagraphs.join('\n\n')}
                onChange={(e) =>
                  setBuiltInDraft((p) => ({
                    ...p,
                    footer: {
                      ...p.footer,
                      refundParagraphs: e.target.value
                        .split(/\n{2,}/)
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  }))
                }
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>
          </div>
        )}
      </form>
    );
  }

  // --- View Mode 3: Custom Page Builder / Editor ---
  if (editingCustomId) {
    return (
      <form onSubmit={handleSaveCustom} className="space-y-6">
        <div className="bg-white border border-[#E7E7E7] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setEditingCustomId(null)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] hover:border-[#E50914] text-xs font-bold text-[#171717] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to All Pages</span>
            </button>
            <div>
              <h2 className="text-base font-bold text-[#171717]">
                {editingCustomId === 'new' ? 'Create New Page' : `Edit Page: ${customDraft.title}`}
              </h2>
              <p className="text-[11px] font-mono text-[#626262]">
                URL: /{toSlug(customDraft.slug || customDraft.title) || 'new-page'}
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSavingCustom}
            className="btn-brand-primary inline-flex items-center justify-center gap-2 bg-[#E50914] hover:bg-[#C6000D] text-white px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSavingCustom ? 'Saving...' : editingCustomId === 'new' ? 'Publish Page' : 'Save Page'}</span>
          </button>
        </div>

        {/* Page Settings & Navigation Visibility */}
        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
            Page Route &amp; Visibility
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">Page Name (Menu Label) *</label>
              <input
                type="text"
                required
                value={customDraft.title}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomDraft((p) => ({
                    ...p,
                    title: val,
                    slug: !slugTouched ? toSlug(val) : p.slug,
                  }));
                }}
                placeholder="e.g. Pricing Packages"
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">URL Slug *</label>
              <div className="flex items-center rounded-lg border border-[#E7E7E7] overflow-hidden focus-within:ring-2 focus-within:ring-[#E50914]">
                <span className="px-3 py-2 bg-[#F8F9FB] text-xs font-mono text-[#626262] border-r border-[#E7E7E7]">
                  /
                </span>
                <input
                  type="text"
                  required
                  value={customDraft.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setCustomDraft((p) => ({ ...p, slug: e.target.value }));
                  }}
                  placeholder="pricing-packages"
                  className="flex-1 px-3 py-2 text-xs font-mono focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 pt-1 text-xs font-semibold text-[#171717]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={customDraft.published}
                onChange={(e) => setCustomDraft((p) => ({ ...p, published: e.target.checked }))}
                className="w-4 h-4 accent-[#E50914]"
              />
              <span>Published (Visible Live)</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={customDraft.showInNav}
                onChange={(e) => setCustomDraft((p) => ({ ...p, showInNav: e.target.checked }))}
                className="w-4 h-4 accent-[#E50914]"
              />
              <span>Show in Top Navigation Bar</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={customDraft.showInFooter}
                onChange={(e) => setCustomDraft((p) => ({ ...p, showInFooter: e.target.checked }))}
                className="w-4 h-4 accent-[#E50914]"
              />
              <span>Show in Footer Links</span>
            </label>
          </div>
        </div>

        {/* Hero Section */}
        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
            Page Hero Banner
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">Eyebrow Label</label>
              <input
                type="text"
                value={customDraft.heroEyebrow}
                onChange={(e) => setCustomDraft((p) => ({ ...p, heroEyebrow: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">Hero Headline</label>
              <input
                type="text"
                value={customDraft.heroTitle}
                onChange={(e) => setCustomDraft((p) => ({ ...p, heroTitle: e.target.value }))}
                placeholder="Defaults to Page Name"
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-[#171717] mb-1">Hero Subtitle</label>
              <textarea
                rows={2}
                value={customDraft.heroSubtitle}
                onChange={(e) => setCustomDraft((p) => ({ ...p, heroSubtitle: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">Hero CTA Button (optional)</label>
              <input
                type="text"
                value={customDraft.heroCtaLabel || ''}
                onChange={(e) => setCustomDraft((p) => ({ ...p, heroCtaLabel: e.target.value }))}
                placeholder="Leave blank to hide"
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">Hero CTA Target URL / Route</label>
              <input
                type="text"
                value={customDraft.heroCtaTarget || ''}
                onChange={(e) => setCustomDraft((p) => ({ ...p, heroCtaTarget: e.target.value }))}
                placeholder="/contact or https://..."
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-xs font-mono"
              />
            </div>
            <div className="md:col-span-2 pt-2 border-t border-[#E7E7E7]">
              <VideoUploadField
                label="Hero Banner Video (Optional)"
                value={customDraft.heroVideoUrl || ''}
                folder="pages"
                onChange={(url) => setCustomDraft((p) => ({ ...p, heroVideoUrl: url }))}
                onNotify={onNotify}
              />
            </div>
          </div>
        </div>

        {/* Flexible Sections Builder */}
        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                Page Content Sections ({customDraft.sections.length})
              </h3>
              <p className="text-[11px] text-[#626262]">Add, reorder, or remove modular content blocks.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => addSection('text')}
                className="px-3 py-1.5 rounded-lg border border-[#E7E7E7] hover:border-[#E50914] text-xs font-bold cursor-pointer"
              >
                + Text Block
              </button>
              <button
                type="button"
                onClick={() => addSection('cards')}
                className="px-3 py-1.5 rounded-lg border border-[#E7E7E7] hover:border-[#E50914] text-xs font-bold cursor-pointer"
              >
                + Cards Grid
              </button>
              <button
                type="button"
                onClick={() => addSection('cta')}
                className="px-3 py-1.5 rounded-lg border border-[#E7E7E7] hover:border-[#E50914] text-xs font-bold cursor-pointer"
              >
                + Dark CTA Banner
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {customDraft.sections.map((sec, idx) => (
              <div key={sec.id} className="p-4 rounded-xl border border-[#E7E7E7] bg-[#F8F9FB] space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E7E7E7]">
                  <span className="text-xs font-mono font-bold uppercase text-[#E50914]">
                    Section {idx + 1} • {sec.type === 'cards' ? 'Cards Grid' : sec.type === 'cta' ? 'CTA Banner' : 'Text Block'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveSection(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 rounded border border-[#E7E7E7] bg-white disabled:opacity-40 cursor-pointer"
                      title="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, 1)}
                      disabled={idx === customDraft.sections.length - 1}
                      className="p-1 rounded border border-[#E7E7E7] bg-white disabled:opacity-40 cursor-pointer"
                      title="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSection(idx)}
                      className="p-1 rounded border border-[#E7E7E7] bg-white text-[#DC2626] hover:border-[#DC2626] cursor-pointer"
                      title="Delete section"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#171717] mb-1">Heading</label>
                  <input
                    type="text"
                    value={sec.heading}
                    onChange={(e) => updateSection(idx, { heading: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E7E7E7] bg-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#171717] mb-1">
                    {sec.type === 'cards' ? 'Grid Intro Copy' : 'Body Copy'}
                  </label>
                  <textarea
                    rows={sec.type === 'text' ? 4 : 2}
                    value={sec.body}
                    onChange={(e) => updateSection(idx, { body: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E7E7E7] bg-white text-sm"
                  />
                </div>

                <div className="pt-2 border-t border-[#E7E7E7]">
                  <VideoUploadField
                    label={`Section ${idx + 1} Video (Optional)`}
                    value={sec.videoUrl || ''}
                    folder="sections"
                    compact
                    onChange={(url) => updateSection(idx, { videoUrl: url })}
                    onNotify={onNotify}
                  />
                </div>

                {sec.type === 'cta' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#171717] mb-1">CTA Button Label</label>
                      <input
                        type="text"
                        value={sec.buttonLabel || ''}
                        onChange={(e) => updateSection(idx, { buttonLabel: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#E7E7E7] bg-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#171717] mb-1">Target URL / Route</label>
                      <input
                        type="text"
                        value={sec.buttonTarget || ''}
                        onChange={(e) => updateSection(idx, { buttonTarget: e.target.value })}
                        placeholder="/contact or https://..."
                        className="w-full px-3 py-1.5 rounded-lg border border-[#E7E7E7] bg-white text-xs font-mono"
                      />
                    </div>
                  </div>
                )}

                {sec.type === 'cards' && (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#626262]">
                        Cards ({(sec.items || []).length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(idx, {
                            items: [...(sec.items || []), { title: 'New Item', desc: 'Details here.' }],
                          })
                        }
                        className="text-xs font-bold text-[#E50914] hover:underline cursor-pointer"
                      >
                        + Add Card
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {(sec.items || []).map((card, cIdx) => (
                        <div key={cIdx} className="p-3 bg-white border border-[#E7E7E7] rounded-lg space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono text-[#626262]">Card #{cIdx + 1}</span>
                            <button
                              type="button"
                              onClick={() =>
                                updateSection(idx, {
                                  items: (sec.items || []).filter((_, i) => i !== cIdx),
                                })
                              }
                              className="text-[11px] text-[#DC2626] hover:underline cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                          <input
                            type="text"
                            value={card.title}
                            onChange={(e) =>
                              updateSection(idx, {
                                items: (sec.items || []).map((it, i) =>
                                  i === cIdx ? { ...it, title: e.target.value } : it
                                ),
                              })
                            }
                            className="w-full px-2.5 py-1 rounded border border-[#E7E7E7] text-xs font-semibold"
                          />
                          <textarea
                            rows={2}
                            value={card.desc}
                            onChange={(e) =>
                              updateSection(idx, {
                                items: (sec.items || []).map((it, i) =>
                                  i === cIdx ? { ...it, desc: e.target.value } : it
                                ),
                              })
                            }
                            className="w-full px-2.5 py-1 rounded border border-[#E7E7E7] text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* SEO Meta */}
        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
            Page SEO Settings
          </h3>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">Meta Title</label>
              <input
                type="text"
                value={customDraft.metaTitle}
                onChange={(e) => setCustomDraft((p) => ({ ...p, metaTitle: e.target.value }))}
                placeholder="Defaults to Page Title"
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">Meta Description</label>
              <textarea
                rows={2}
                value={customDraft.metaDescription}
                onChange={(e) => setCustomDraft((p) => ({ ...p, metaDescription: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>
          </div>
        </div>
      </form>
    );
  }

  // --- View Mode 1: All Built-In Pages + Custom Pages Directory ---
  return (
    <div className="space-y-6">
      {/* Custom Pages Panel */}
      <div className="bg-white border border-[#E7E7E7] rounded-xl overflow-hidden">
        <div className="p-5 border-b border-[#E7E7E7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#171717] flex items-center gap-2">
              <LayoutTemplate className="w-4 h-4 text-[#E50914]" />
              <span>Custom Pages ({customPages.length})</span>
            </h2>
            <p className="text-xs text-[#626262] mt-0.5">
              Create unlimited new pages with custom URL slugs, modular sections, SEO meta, and automatic menu placement.
            </p>
          </div>
          <button
            onClick={openCustomCreate}
            className="btn-brand-primary inline-flex items-center justify-center gap-2 bg-[#E50914] hover:bg-[#C6000D] text-white px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Page</span>
          </button>
        </div>

        {customPages.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#626262]">
            No custom pages created yet. Click <strong>Create New Page</strong> above to publish a new page (such as Pricing, Case Studies, or FAQ).
          </div>
        ) : (
          <div className="divide-y divide-[#E7E7E7]">
            {customPages.map((pg) => (
              <div
                key={pg.id}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8F9FB] transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#171717]">{pg.title}</span>
                    <span className="text-[11px] font-mono text-[#626262]">/{pg.slug}</span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        pg.published
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-gray-100 text-gray-600 border border-gray-200'
                      }`}
                    >
                      {pg.published ? 'Published' : 'Draft'}
                    </span>
                    {pg.showInNav && (
                      <span className="text-[10px] font-semibold text-[#626262]">In Navbar</span>
                    )}
                    {pg.showInFooter && (
                      <span className="text-[10px] font-semibold text-[#626262]">In Footer</span>
                    )}
                  </div>
                  <p className="text-xs text-[#626262] truncate mt-0.5">
                    {pg.sections.length} content {pg.sections.length === 1 ? 'section' : 'sections'}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {pg.published && (
                    <button
                      onClick={() => onPreviewRoute('custom', pg.slug)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E7E7E7] text-xs font-semibold text-[#171717] hover:border-[#E50914] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                  )}
                  <button
                    onClick={() => openCustomEdit(pg)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E7E7E7] text-xs font-bold text-[#171717] hover:border-[#E50914] hover:text-[#E50914] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  {confirmDeleteId === pg.id ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => handleDeleteCustom(pg.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 rounded-lg border border-[#E7E7E7] text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(pg.id)}
                      className="p-1.5 rounded-lg border border-[#E7E7E7] text-[#626262] hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
                      title="Delete Page"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dedicated Service Sub-Pages (/services/*) */}
      <div className="bg-white border border-[#E7E7E7] rounded-xl overflow-hidden">
        <div className="p-5 border-b border-[#E7E7E7] bg-[#F8F9FB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#171717] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#E50914]" />
              <span>Service Sub-Pages ({skills.length})</span>
            </h2>
            <p className="text-xs text-[#626262] mt-0.5">
              Dedicated /services/* pages. Open any page below to add new priced services, edit packages, or update FAQs—all synced directly to Supabase.
            </p>
          </div>
          {onManageSkills && (
            <button
              type="button"
              onClick={onManageSkills}
              className="btn-brand-primary inline-flex items-center justify-center gap-2 bg-[#E50914] hover:bg-[#C6000D] text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Service Page</span>
            </button>
          )}
        </div>

        <div className="divide-y divide-[#E7E7E7]">
          {skills.map((svc) => {
            const slug = getServiceSlug(svc);
            const detail = getServiceSubPageDetail(svc, pagesContent.serviceDetails);
            const offeringsCount = detail.offerings?.length || 0;

            return (
              <div
                key={svc.id}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8F9FB]/70 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#171717]">{svc.title}</span>
                    <span className="text-[11px] font-mono text-[#626262] bg-[#F8F9FB] border border-[#E7E7E7] px-2 py-0.5 rounded">
                      /services/{slug}
                    </span>
                    <span className="text-[11px] font-mono font-bold text-[#E50914] bg-red-50 border border-red-100 px-2 py-0.5 rounded tabular-nums">
                      {offeringsCount} {offeringsCount === 1 ? 'service' : 'services'}
                    </span>
                  </div>
                  <p className="text-xs text-[#626262] mt-1 truncate">{svc.shortDesc}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onPreviewRoute('services', slug)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E7E7E7] bg-white text-xs font-semibold text-[#171717] hover:border-[#E50914] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openServiceSubPageEditor(slug)}
                    className="btn-brand-dark inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#171717] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Manage &amp; Add Services</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Core Website Pages Content Directory */}
      <div className="bg-white border border-[#E7E7E7] rounded-xl overflow-hidden">
        <div className="p-5 border-b border-[#E7E7E7] bg-[#F8F9FB]">
          <h2 className="text-base font-bold text-[#171717] flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#E50914]" />
            <span>Built-In Website Pages ({BUILTIN_PAGES_LIST.length})</span>
          </h2>
          <p className="text-xs text-[#626262] mt-0.5">
            Edit headlines, eyebrows, subtitles, core values cards, workflow steps, CTAs, and legal notices for every built-in page.
          </p>
        </div>

        <div className="divide-y divide-[#E7E7E7]">
          {BUILTIN_PAGES_LIST.map((pg) => (
            <div
              key={pg.key}
              className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8F9FB]/70 transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="text-sm font-bold text-[#171717]">{pg.title}</span>
                  <span className="text-[11px] font-mono text-[#626262] bg-[#F8F9FB] border border-[#E7E7E7] px-2 py-0.5 rounded">
                    {pg.routePath}
                  </span>
                </div>
                <p className="text-xs text-[#626262] mt-1">{pg.summary}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => onPreviewRoute(pg.previewRoute)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E7E7E7] bg-white text-xs font-semibold text-[#171717] hover:border-[#E50914] cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>
                <button
                  onClick={() => openBuiltInEditor(pg.key)}
                  className="btn-brand-dark inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#171717] text-white text-xs font-bold cursor-pointer"
                >
                  <FileEdit className="w-3.5 h-3.5" />
                  <span>Edit Content</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
