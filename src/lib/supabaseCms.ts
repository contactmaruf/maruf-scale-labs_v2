import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  BlogCategory,
  BlogPost,
  BuiltInPagesContent,
  ContactFormData,
  ContactMessage,
  CustomPage,
  CustomPageSection,
  FounderSkillCategory,
  ProjectItem,
  SeoSettings,
  SiteBootstrapData,
  SiteProfile,
  SkillServiceItem,
  StepCardItem,
  TextCardItem,
  TrackingSettings,
} from '../types';
import {
  DEFAULT_PROFILE_DATA,
  DEFAULT_SEO_SETTINGS,
  DEFAULT_SKILLS_LIST,
  DEFAULT_TRACKING_SETTINGS,
  PORTFOLIO_PROJECTS,
} from '../data/projects';
import { DEFAULT_PAGES_CONTENT } from '../data/defaultPagesContent';
import { BLOG_POSTS } from '../data/blogPosts';
import { getServiceSlug, slugifyServiceTitle } from '../utils/serviceSlug';
import { sanitizeServiceDetailsMap } from '../data/servicePageDetails';
import {
  extractGa4Id,
  extractGtmId,
  extractMetaPixelId,
  extractMetaVerificationToken,
} from '../utils/trackingParsers';
import { isSupabaseConfigured, supabase } from './supabase';

const RESERVED_PAGE_SLUGS = new Set([
  'home',
  'about',
  'services',
  'portfolio',
  'blog',
  'contact',
  'privacy',
  'privacy-policy',
  'terms',
  'terms-of-service',
  'refund-policy',
  'admin',
  'api',
  'sitemap.xml',
  'robots.txt',
]);

function shortRandomHex(): string {
  const bytes = new Uint8Array(3);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2, 8);
}

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `msg-${Date.now().toString(36)}-${shortRandomHex()}`;
}

function sanitizeSafeUrl(raw: unknown, allowDataImage = false): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  if (allowDataImage) {
    const dataImgPattern = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
    if (dataImgPattern.test(trimmed)) {
      return trimmed.slice(0, 3_500_000);
    }
  }

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed.slice(0, 1000);
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed.slice(0, 1000);
    }
  } catch {
    // invalid URL
  }
  return '';
}

function sanitizeSlug(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function sanitizeActionTarget(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('#/') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return trimmed.slice(0, 300);
  }
  return sanitizeSafeUrl(trimmed);
}

function sanitizeTextCards(raw: unknown, fallback: TextCardItem[]): TextCardItem[] {
  if (!Array.isArray(raw)) return fallback;
  return raw
    .slice(0, 12)
    .map((item) => ({
      title: String((item as Partial<TextCardItem>)?.title || '').trim().slice(0, 120),
      desc: String((item as Partial<TextCardItem>)?.desc || '').trim().slice(0, 600),
    }))
    .filter((item) => item.title || item.desc);
}

function sanitizeStepCards(raw: unknown, fallback: StepCardItem[]): StepCardItem[] {
  if (!Array.isArray(raw)) return fallback;
  return raw
    .slice(0, 10)
    .map((item, idx) => ({
      step: String((item as Partial<StepCardItem>)?.step || `0${idx + 1}`).trim().slice(0, 30),
      title: String((item as Partial<StepCardItem>)?.title || '').trim().slice(0, 120),
      desc: String((item as Partial<StepCardItem>)?.desc || '').trim().slice(0, 600),
    }))
    .filter((item) => item.title || item.desc);
}

function sanitizeParagraphList(raw: unknown, fallback: string[]): string[] {
  if (!Array.isArray(raw)) return fallback;
  return raw
    .slice(0, 20)
    .map((p) => String(p || '').trim().slice(0, 2000))
    .filter(Boolean);
}

function sanitizeCustomSections(raw: unknown): CustomPageSection[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 20).map((sec, idx) => {
    const s = (sec || {}) as Partial<CustomPageSection>;
    const type: CustomPageSection['type'] =
      s.type === 'cards' || s.type === 'cta' ? s.type : 'text';
    const videoUrl = sanitizeSafeUrl(s.videoUrl || '');
    return {
      id:
        typeof s.id === 'string' && s.id.trim()
          ? s.id.trim().slice(0, 60)
          : `sec-${Date.now().toString(36)}-${idx}`,
      type,
      heading: String(s.heading || '').trim().slice(0, 180),
      body: String(s.body || '').trim().slice(0, 5000),
      videoUrl: videoUrl || undefined,
      items: type === 'cards' ? sanitizeTextCards(s.items, []) : undefined,
      buttonLabel: typeof s.buttonLabel === 'string' ? s.buttonLabel.trim().slice(0, 60) : undefined,
      buttonTarget: sanitizeActionTarget(s.buttonTarget),
    };
  });
}

function sanitizeBlogCategory(raw: unknown, fallback: BlogCategory = 'AI & Automation'): BlogCategory {
  const valid: BlogCategory[] = [
    'AI & Automation',
    'SEO & Marketing',
    'Video & Creative',
    'Web Engineering',
  ];
  return valid.includes(raw as BlogCategory) ? (raw as BlogCategory) : fallback;
}

const LEGACY_PRIVACY_PREFIX = 'Maruf Scale Labs respects client confidentiality. Information submitted through our inquiries';
const LEGACY_TERMS_PREFIX = 'All project engagements entered into with Maruf Scale Labs are governed by mutual statements of work (SOW)';

function sanitizeFounderSkillCategories(
  raw: unknown,
  fallback: FounderSkillCategory[]
): FounderSkillCategory[] {
  if (!Array.isArray(raw)) return fallback;
  const cleaned = raw
    .slice(0, 12)
    .map((item, idx) => {
      const cat = (item || {}) as Partial<FounderSkillCategory>;
      const title = String(cat.title || '').trim().slice(0, 140);
      const summary = String(cat.summary || '').trim().slice(0, 800);
      const items = Array.isArray(cat.items)
        ? cat.items
            .slice(0, 24)
            .map((entry) => String(entry || '').trim().slice(0, 120))
            .filter(Boolean)
        : [];
      return {
        id:
          typeof cat.id === 'string' && cat.id.trim()
            ? cat.id.trim().slice(0, 60)
            : `cat-${idx + 1}`,
        title,
        summary,
        items,
      };
    })
    .filter((cat) => cat.title);
  return cleaned.length > 0 ? cleaned : fallback;
}

function sanitizeFounderProfile(
  raw: unknown,
  fallback: NonNullable<BuiltInPagesContent['about']['founderProfile']>
): NonNullable<BuiltInPagesContent['about']['founderProfile']> {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(fallback);
  }
  const cleanStr = (val: unknown, fb: string, maxLen = 600): string =>
    typeof val === 'string' && val.trim() ? val.trim().slice(0, maxLen) : fb;
  const f = raw as Partial<NonNullable<BuiltInPagesContent['about']['founderProfile']>>;
  return {
    roleTitle: cleanStr(f.roleTitle, fallback.roleTitle, 140),
    education: cleanStr(f.education, fallback.education, 200),
    location: cleanStr(f.location, fallback.location, 140),
    phone: cleanStr(f.phone, fallback.phone, 60),
    email: cleanStr(f.email, fallback.email, 180),
    whatsappUrl: f.whatsappUrl !== undefined ? sanitizeSafeUrl(f.whatsappUrl) : fallback.whatsappUrl || '',
    facebookUrl: f.facebookUrl !== undefined ? sanitizeSafeUrl(f.facebookUrl) : fallback.facebookUrl || '',
    introEyebrow: cleanStr(f.introEyebrow, fallback.introEyebrow, 100),
    introHeading: cleanStr(f.introHeading, fallback.introHeading, 200),
    introParagraphs: sanitizeParagraphList(f.introParagraphs, fallback.introParagraphs),
    skillCategories: sanitizeFounderSkillCategories(f.skillCategories, fallback.skillCategories),
    storyEyebrow: cleanStr(f.storyEyebrow, fallback.storyEyebrow, 100),
    storyHeading: cleanStr(f.storyHeading, fallback.storyHeading, 200),
    storyParagraphs: sanitizeParagraphList(f.storyParagraphs, fallback.storyParagraphs),
    ctaHeading: cleanStr(f.ctaHeading, fallback.ctaHeading, 180),
    ctaSubtitle: cleanStr(f.ctaSubtitle, fallback.ctaSubtitle, 600),
    seoTitle: cleanStr(f.seoTitle, fallback.seoTitle || '', 140),
    seoDescription: cleanStr(f.seoDescription, fallback.seoDescription || '', 320),
  };
}

function mergePagesContent(raw?: Partial<BuiltInPagesContent>): BuiltInPagesContent {
  const def = structuredClone(DEFAULT_PAGES_CONTENT);
  if (!raw || typeof raw !== 'object') {
    return {
      ...def,
      serviceDetails: sanitizeServiceDetailsMap(undefined),
    };
  }

  const rawFooter = raw.footer;
  const hasCustomPrivacy =
    Array.isArray(rawFooter?.privacyParagraphs) &&
    rawFooter.privacyParagraphs.length > 0 &&
    !(
      rawFooter.privacyParagraphs.length === 3 &&
      typeof rawFooter.privacyParagraphs[0] === 'string' &&
      rawFooter.privacyParagraphs[0].startsWith(LEGACY_PRIVACY_PREFIX)
    );
  const hasCustomTerms =
    Array.isArray(rawFooter?.termsParagraphs) &&
    rawFooter.termsParagraphs.length > 0 &&
    !(
      rawFooter.termsParagraphs.length === 3 &&
      typeof rawFooter.termsParagraphs[0] === 'string' &&
      rawFooter.termsParagraphs[0].startsWith(LEGACY_TERMS_PREFIX)
    );
  const hasCustomRefund =
    Array.isArray(rawFooter?.refundParagraphs) && rawFooter.refundParagraphs.length > 0;

  return {
    home: { ...def.home, ...(raw.home || {}) },
    about: {
      ...def.about,
      ...(raw.about || {}),
      founderProfile: sanitizeFounderProfile(raw.about?.founderProfile, def.about.founderProfile!),
    },
    services: { ...def.services, ...(raw.services || {}) },
    portfolio: { ...def.portfolio, ...(raw.portfolio || {}) },
    blog: { ...def.blog, ...(raw.blog || {}) },
    contact: { ...def.contact, ...(raw.contact || {}) },
    footer: {
      ...def.footer,
      ...(rawFooter || {}),
      privacyParagraphs: hasCustomPrivacy ? rawFooter!.privacyParagraphs : def.footer.privacyParagraphs,
      termsParagraphs: hasCustomTerms ? rawFooter!.termsParagraphs : def.footer.termsParagraphs,
      refundParagraphs: hasCustomRefund ? rawFooter!.refundParagraphs : def.footer.refundParagraphs,
    },
    serviceDetails: sanitizeServiceDetailsMap(raw.serviceDetails),
  };
}

const LEGACY_DEFAULT_LOCATION = 'Remote • Distributed Agency Operations';
const LEGACY_DEFAULT_OPERATING_HOURS = '24/7 • 365 Days';

function mergeProfile(raw?: Partial<SiteProfile> | null): SiteProfile {
  const p = raw && typeof raw === 'object' ? raw : {};
  const resolvedLocation =
    typeof p.location === 'string' &&
    p.location.trim() &&
    p.location.trim() !== LEGACY_DEFAULT_LOCATION
      ? p.location
      : DEFAULT_PROFILE_DATA.location;

  const resolvedOperatingHours =
    typeof p.operatingHours === 'string' &&
    p.operatingHours.trim() &&
    p.operatingHours.trim() !== LEGACY_DEFAULT_OPERATING_HOURS
      ? p.operatingHours
      : DEFAULT_PROFILE_DATA.operatingHours;

  return {
    ...DEFAULT_PROFILE_DATA,
    ...p,
    location: resolvedLocation,
    operatingHours: resolvedOperatingHours,
    socialLinks: {
      ...DEFAULT_PROFILE_DATA.socialLinks,
      ...(p.socialLinks || {}),
    },
  };
}

function mergeSeo(raw?: Partial<SeoSettings> | null): SeoSettings {
  const s = raw && typeof raw === 'object' ? raw : {};
  return {
    ...DEFAULT_SEO_SETTINGS,
    ...s,
    focusKeywords: Array.isArray(s.focusKeywords) ? s.focusKeywords : DEFAULT_SEO_SETTINGS.focusKeywords,
  };
}

function mergeTracking(raw?: Partial<TrackingSettings> | null): TrackingSettings {
  const t = raw && typeof raw === 'object' ? raw : {};
  const merged = {
    ...DEFAULT_TRACKING_SETTINGS,
    ...t,
  };
  return {
    ...merged,
    gtmId: merged.gtmId ? extractGtmId(merged.gtmId) || merged.gtmId : '',
    ga4Id: merged.ga4Id ? extractGa4Id(merged.ga4Id) || merged.ga4Id : '',
    metaPixelId: merged.metaPixelId ? extractMetaPixelId(merged.metaPixelId) || merged.metaPixelId : '',
    gscVerification: merged.gscVerification
      ? extractMetaVerificationToken(merged.gscVerification)
      : '',
    bingVerification: merged.bingVerification
      ? extractMetaVerificationToken(merged.bingVerification)
      : '',
  };
}

const DEFAULT_SEED_PROJECTS: ProjectItem[] = PORTFOLIO_PROJECTS.map((p) => ({
  ...p,
  image: '',
}));

interface SiteSettingsRow {
  id: number;
  profile?: Partial<SiteProfile> | null;
  seo?: Partial<SeoSettings> | null;
  tracking?: Partial<TrackingSettings> | null;
  pages_content?: Partial<BuiltInPagesContent> | null;
  custom_pages?: CustomPage[] | null;
  blogs?: BlogPost[] | null;
}

interface ProjectRow {
  id: string;
  title: string;
  category: string;
  type_label?: string | null;
  short_desc?: string | null;
  full_desc?: string | null;
  deliverables?: unknown;
  tools?: unknown;
  image?: string | null;
  video_url?: string | null;
  image_key?: string | null;
  image_alt?: string | null;
  live_url?: string | null;
  github_url?: string | null;
  featured?: boolean | null;
  created_at?: string | null;
}

interface SkillRow {
  id: string;
  title: string;
  short_desc?: string | null;
  full_desc?: string | null;
  deliverables?: unknown;
  skills?: unknown;
  icon?: string | null;
  image_url?: string | null;
  video_url?: string | null;
  sort_order?: number | null;
  created_at?: string | null;
}

interface MessageRow {
  id: string | number;
  reference_id?: string | null;
  full_name?: string | null;
  name?: string | null;
  sender_name?: string | null;
  work_email?: string | null;
  email?: string | null;
  sender_email?: string | null;
  company_name?: string | null;
  service?: string | null;
  subject?: string | null;
  budget?: string | null;
  message?: string | null;
  read?: boolean | null;
  is_read?: boolean | null;
  submitted_at?: string | null;
  created_at?: string | null;
}

function isMissingVideoUrlColumnError(err: { message?: string; code?: string } | null | undefined): boolean {
  const msg = String(err?.message || '').toLowerCase();
  return msg.includes('video_url') && (msg.includes('schema cache') || msg.includes('column') || err?.code === 'PGRST204');
}

function isMissingImageUrlColumnError(err: { message?: string; code?: string } | null | undefined): boolean {
  const msg = String(err?.message || '').toLowerCase();
  return msg.includes('image_url') && (msg.includes('schema cache') || msg.includes('column') || err?.code === 'PGRST204');
}

function isMissingSkillColumnError(err: { message?: string; code?: string } | null | undefined): boolean {
  return isMissingVideoUrlColumnError(err) || isMissingImageUrlColumnError(err);
}

function mapProjectRow(row: ProjectRow): ProjectItem {
  return {
    id: String(row.id),
    title: String(row.title || 'Untitled Project'),
    category: String(row.category || 'Web Design'),
    typeLabel: String(row.type_label || 'Concept Project'),
    shortDesc: String(row.short_desc || ''),
    fullDesc: String(row.full_desc || row.short_desc || ''),
    deliverables: Array.isArray(row.deliverables) ? row.deliverables.map(String) : [],
    tools: Array.isArray(row.tools) ? row.tools.map(String) : [],
    image: String(row.image || ''),
    videoUrl: row.video_url ? String(row.video_url) : '',
    imageKey: row.image_key ? String(row.image_key) : undefined,
    imageAlt: row.image_alt ? String(row.image_alt) : String(row.title || ''),
    liveUrl: row.live_url ? String(row.live_url) : '',
    githubUrl: row.github_url ? String(row.github_url) : '',
    featured: Boolean(row.featured),
  };
}

function mapProjectToRow(item: ProjectItem): Omit<ProjectRow, 'created_at'> {
  return {
    id: item.id,
    title: item.title,
    category: item.category,
    type_label: item.typeLabel,
    short_desc: item.shortDesc,
    full_desc: item.fullDesc,
    deliverables: item.deliverables,
    tools: item.tools,
    image: item.image,
    video_url: item.videoUrl || '',
    image_key: item.imageKey || null,
    image_alt: item.imageAlt || item.title,
    live_url: item.liveUrl || '',
    github_url: item.githubUrl || '',
    featured: Boolean(item.featured),
  };
}

function mapSkillRow(row: SkillRow): SkillServiceItem {
  const validIcons = new Set(['sparkles', 'trending', 'video', 'code', 'layers', 'saas', 'palette']);
  const icon = validIcons.has(String(row.icon))
    ? (row.icon as SkillServiceItem['icon'])
    : 'layers';
  const title = String(row.title || 'Service');
  return {
    id: String(row.id),
    slug: slugifyServiceTitle(title),
    title,
    shortDesc: String(row.short_desc || ''),
    fullDesc: String(row.full_desc || row.short_desc || ''),
    deliverables: Array.isArray(row.deliverables) ? row.deliverables.map(String) : [],
    skills: Array.isArray(row.skills) ? row.skills.map(String) : [],
    icon,
    imageUrl: row.image_url ? String(row.image_url) : '',
    videoUrl: row.video_url ? String(row.video_url) : '',
  };
}

function getRemovedDefaultSkillIds(pagesContent?: Partial<BuiltInPagesContent> | null): string[] {
  const raw = (pagesContent as (Partial<BuiltInPagesContent> & { removedDefaultSkillIds?: unknown }) | null | undefined)
    ?.removedDefaultSkillIds;
  return Array.isArray(raw) ? raw.map(String) : [];
}

function mergeDefaultNewServices(
  rows: SkillServiceItem[],
  pagesContent?: Partial<BuiltInPagesContent> | null
): SkillServiceItem[] {
  const removedIds = new Set(getRemovedDefaultSkillIds(pagesContent));
  const merged = [...rows];
  for (const def of DEFAULT_SKILLS_LIST) {
    if (def.id !== 'svc-5' && def.id !== 'svc-6') continue;
    if (removedIds.has(def.id)) continue;
    const exists = merged.some(
      (item) => item.id === def.id || getServiceSlug(item) === getServiceSlug(def)
    );
    if (!exists) {
      merged.push(structuredClone(def));
    }
  }
  return merged;
}

function mapSkillToRow(item: SkillServiceItem, sortOrder: number): Omit<SkillRow, 'created_at'> {
  return {
    id: item.id,
    title: item.title,
    short_desc: item.shortDesc,
    full_desc: item.fullDesc,
    deliverables: item.deliverables,
    skills: item.skills,
    icon: item.icon,
    image_url: item.imageUrl || '',
    video_url: item.videoUrl || '',
    sort_order: sortOrder,
  };
}

function mapMessageRow(row: MessageRow): ContactMessage {
  return {
    id: String(row.id),
    referenceId: String(row.reference_id || `MSG-${String(row.id).slice(0, 8).toUpperCase()}`),
    fullName: String(row.full_name || row.name || row.sender_name || ''),
    workEmail: String(row.work_email || row.email || row.sender_email || ''),
    companyName: String(row.company_name || ''),
    service: String(row.service || row.subject || ''),
    budget: String(row.budget || ''),
    message: String(row.message || ''),
    read: Boolean(row.read ?? row.is_read),
    submittedAt: String(row.submitted_at || row.created_at || new Date().toISOString()),
  };
}

function getClient(): SupabaseClient {
  if (!supabase || !isSupabaseConfigured) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment variables.'
    );
  }
  return supabase;
}

async function requireAuthedClient(): Promise<SupabaseClient> {
  const client = getClient();
  const { data } = await client.auth.getSession();
  if (!data?.session?.access_token) {
    throw new Error('Authentication required. Please sign in to the Admin Dashboard.');
  }
  return client;
}

async function fetchSiteSettingsRow(client: SupabaseClient): Promise<SiteSettingsRow | null> {
  const { data, error } = await client
    .from('site_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();
  if (error) return null;
  return (data as SiteSettingsRow) || null;
}

async function ensureProjectsSeededIfEmpty(client: SupabaseClient): Promise<void> {
  const { count } = await client
    .from('projects')
    .select('id', { count: 'exact', head: true });
  if (count === 0) {
    const rows = DEFAULT_SEED_PROJECTS.map((item) => mapProjectToRow(item));
    const { error } = await client.from('projects').upsert(rows, { onConflict: 'id' });
    if (error && isMissingVideoUrlColumnError(error)) {
      const legacyRows = rows.map(({ video_url: _v, ...rest }) => rest);
      await client.from('projects').upsert(legacyRows, { onConflict: 'id' });
    }
  }
}

async function ensureSkillsSeededIfEmpty(client: SupabaseClient): Promise<void> {
  const { count } = await client
    .from('skills_services')
    .select('id', { count: 'exact', head: true });
  if (count === 0) {
    const rows = DEFAULT_SKILLS_LIST.map((item, idx) => mapSkillToRow(item, idx));
    const { error } = await client.from('skills_services').upsert(rows, { onConflict: 'id' });
    if (error && isMissingSkillColumnError(error)) {
      const legacyRows = rows.map(({ video_url: _v, image_url: _i, ...rest }) => rest);
      await client.from('skills_services').upsert(legacyRows, { onConflict: 'id' });
    }
  }
}

export const supabaseCms = {
  isAvailable(): boolean {
    return Boolean(supabase) && isSupabaseConfigured;
  },

  async getBootstrap(): Promise<SiteBootstrapData> {
    const client = getClient();
    const [settingsRow, projRes, skillsRes] = await Promise.all([
      fetchSiteSettingsRow(client),
      client.from('projects').select('*').order('created_at', { ascending: false }),
      client
        .from('skills_services')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
    ]);

    const projectRows = (projRes.data || []) as ProjectRow[];
    const projects =
      !projRes.error && projectRows.length > 0
        ? projectRows.map(mapProjectRow)
        : structuredClone(DEFAULT_SEED_PROJECTS);

    const skillRows = (skillsRes.data || []) as SkillRow[];
    const skills =
      !skillsRes.error && skillRows.length > 0
        ? mergeDefaultNewServices(skillRows.map(mapSkillRow), settingsRow?.pages_content)
        : structuredClone(DEFAULT_SKILLS_LIST);

    const rawBlogs = settingsRow?.blogs;
    const blogs =
      Array.isArray(rawBlogs) && rawBlogs.length > 0 ? rawBlogs : structuredClone(BLOG_POSTS);

    return {
      profile: mergeProfile(settingsRow?.profile),
      projects,
      skills,
      pagesContent: mergePagesContent(settingsRow?.pages_content || undefined),
      customPages: Array.isArray(settingsRow?.custom_pages) ? settingsRow.custom_pages : [],
      blogs,
      seo: mergeSeo(settingsRow?.seo),
      tracking: mergeTracking(settingsRow?.tracking),
    };
  },

  async updateProfile(input: Partial<SiteProfile>): Promise<SiteProfile> {
    const client = await requireAuthedClient();
    const existingRow = await fetchSiteSettingsRow(client);
    const current = mergeProfile(existingRow?.profile);

    const updated: SiteProfile = {
      brandName:
        typeof input.brandName === 'string' && input.brandName.trim()
          ? input.brandName.trim().slice(0, 120)
          : current.brandName,
      name: typeof input.name === 'string' ? input.name.trim().slice(0, 120) : current.name,
      headline:
        typeof input.headline === 'string' && input.headline.trim()
          ? input.headline.trim().slice(0, 180)
          : current.headline,
      subheadline:
        typeof input.subheadline === 'string'
          ? input.subheadline.trim().slice(0, 600)
          : current.subheadline,
      bio: typeof input.bio === 'string' ? input.bio.trim().slice(0, 2000) : current.bio,
      mission:
        typeof input.mission === 'string' ? input.mission.trim().slice(0, 600) : current.mission,
      vision: typeof input.vision === 'string' ? input.vision.trim().slice(0, 600) : current.vision,
      profileImage:
        input.profileImage !== undefined
          ? sanitizeSafeUrl(input.profileImage, true)
          : current.profileImage,
      email:
        typeof input.email === 'string' && input.email.trim()
          ? input.email.trim().slice(0, 180)
          : current.email,
      phone: typeof input.phone === 'string' ? input.phone.trim().slice(0, 60) : current.phone,
      location:
        typeof input.location === 'string' ? input.location.trim().slice(0, 180) : current.location,
      operatingHours:
        typeof input.operatingHours === 'string'
          ? input.operatingHours.trim().slice(0, 120)
          : current.operatingHours,
      socialLinks: {
        linkedin:
          input.socialLinks?.linkedin !== undefined
            ? sanitizeSafeUrl(input.socialLinks.linkedin)
            : current.socialLinks.linkedin,
        facebook:
          input.socialLinks?.facebook !== undefined
            ? sanitizeSafeUrl(input.socialLinks.facebook)
            : current.socialLinks.facebook || '',
        github:
          input.socialLinks?.github !== undefined
            ? sanitizeSafeUrl(input.socialLinks.github)
            : current.socialLinks.github,
        twitter:
          input.socialLinks?.twitter !== undefined
            ? sanitizeSafeUrl(input.socialLinks.twitter)
            : current.socialLinks.twitter,
        youtube:
          input.socialLinks?.youtube !== undefined
            ? sanitizeSafeUrl(input.socialLinks.youtube)
            : current.socialLinks.youtube,
        instagram:
          input.socialLinks?.instagram !== undefined
            ? sanitizeSafeUrl(input.socialLinks.instagram)
            : current.socialLinks.instagram,
      },
    };

    const { error } = await client
      .from('site_settings')
      .upsert({ id: 1, profile: updated, updated_at: new Date().toISOString() }, { onConflict: 'id' });

    if (error) {
      throw new Error(error.message || 'Failed to save profile settings to Supabase.');
    }
    return updated;
  },

  async createProject(input: Partial<ProjectItem>): Promise<ProjectItem> {
    const client = await requireAuthedClient();
    await ensureProjectsSeededIfEmpty(client);

    const id = `proj-${Date.now().toString(36)}-${shortRandomHex()}`;
    const item: ProjectItem = {
      id,
      title: String(input.title || 'Untitled Project').trim().slice(0, 140),
      category: String(input.category || 'Web Design').trim().slice(0, 80),
      typeLabel: String(input.typeLabel || 'Concept Project').trim().slice(0, 60),
      shortDesc: String(input.shortDesc || '').trim().slice(0, 400),
      fullDesc: String(input.fullDesc || input.shortDesc || '').trim().slice(0, 2000),
      deliverables: Array.isArray(input.deliverables)
        ? input.deliverables.map((d) => String(d).trim()).filter(Boolean).slice(0, 20)
        : [],
      tools: Array.isArray(input.tools)
        ? input.tools.map((t) => String(t).trim()).filter(Boolean).slice(0, 20)
        : [],
      image: sanitizeSafeUrl(input.image || '', true),
      videoUrl: sanitizeSafeUrl(input.videoUrl || ''),
      imageKey: typeof input.imageKey === 'string' ? input.imageKey : undefined,
      imageAlt: String(input.imageAlt || input.title || '').trim().slice(0, 200),
      liveUrl: sanitizeSafeUrl(input.liveUrl || ''),
      githubUrl: sanitizeSafeUrl(input.githubUrl || ''),
      featured: Boolean(input.featured),
    };

    const rowPayload = mapProjectToRow(item);
    let { data, error } = await client.from('projects').insert(rowPayload).select().single();

    if (error && isMissingVideoUrlColumnError(error)) {
      if (item.videoUrl) {
        throw new Error(
          'Your Supabase projects table is missing the "video_url" column. Please re-run supabase/schema.sql in Supabase SQL Editor.'
        );
      }
      const { video_url: _v, ...legacyPayload } = rowPayload;
      const retry = await client.from('projects').insert(legacyPayload).select().single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      throw new Error(error.message || 'Failed to create project in Supabase.');
    }
    return mapProjectRow(data as ProjectRow);
  },

  async updateProject(id: string, input: Partial<ProjectItem>): Promise<ProjectItem> {
    const client = await requireAuthedClient();
    await ensureProjectsSeededIfEmpty(client);

    const { data: existingRow, error: fetchError } = await client
      .from('projects')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (fetchError) {
      throw new Error(fetchError.message || 'Failed to read project from Supabase.');
    }
    if (!existingRow) {
      throw new Error('Project not found.');
    }

    const existing = mapProjectRow(existingRow as ProjectRow);
    const updated: ProjectItem = {
      ...existing,
      title:
        typeof input.title === 'string' && input.title.trim()
          ? input.title.trim().slice(0, 140)
          : existing.title,
      category:
        typeof input.category === 'string' && input.category.trim()
          ? input.category.trim().slice(0, 80)
          : existing.category,
      typeLabel:
        typeof input.typeLabel === 'string' && input.typeLabel.trim()
          ? input.typeLabel.trim().slice(0, 60)
          : existing.typeLabel,
      shortDesc:
        typeof input.shortDesc === 'string' ? input.shortDesc.trim().slice(0, 400) : existing.shortDesc,
      fullDesc:
        typeof input.fullDesc === 'string' ? input.fullDesc.trim().slice(0, 2000) : existing.fullDesc,
      deliverables: Array.isArray(input.deliverables)
        ? input.deliverables.map((d) => String(d).trim()).filter(Boolean).slice(0, 20)
        : existing.deliverables,
      tools: Array.isArray(input.tools)
        ? input.tools.map((t) => String(t).trim()).filter(Boolean).slice(0, 20)
        : existing.tools,
      image: input.image !== undefined ? sanitizeSafeUrl(input.image, true) : existing.image,
      videoUrl:
        input.videoUrl !== undefined ? sanitizeSafeUrl(input.videoUrl) : existing.videoUrl,
      imageAlt:
        typeof input.imageAlt === 'string' ? input.imageAlt.trim().slice(0, 200) : existing.imageAlt,
      liveUrl: input.liveUrl !== undefined ? sanitizeSafeUrl(input.liveUrl) : existing.liveUrl,
      githubUrl:
        input.githubUrl !== undefined ? sanitizeSafeUrl(input.githubUrl) : existing.githubUrl,
      featured: typeof input.featured === 'boolean' ? input.featured : existing.featured,
    };

    const rowPayload = mapProjectToRow(updated);
    let { data, error } = await client
      .from('projects')
      .update(rowPayload)
      .eq('id', id)
      .select()
      .single();

    if (error && isMissingVideoUrlColumnError(error)) {
      if (updated.videoUrl) {
        throw new Error(
          'Your Supabase projects table is missing the "video_url" column. Please re-run supabase/schema.sql in Supabase SQL Editor.'
        );
      }
      const { video_url: _v, ...legacyPayload } = rowPayload;
      const retry = await client
        .from('projects')
        .update(legacyPayload)
        .eq('id', id)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      throw new Error(error.message || 'Failed to update project in Supabase.');
    }
    return mapProjectRow(data as ProjectRow);
  },

  async deleteProject(id: string): Promise<{ ok: boolean }> {
    const client = await requireAuthedClient();
    await ensureProjectsSeededIfEmpty(client);

    const { error } = await client.from('projects').delete().eq('id', id);
    if (error) {
      throw new Error(error.message || 'Failed to delete project in Supabase.');
    }
    return { ok: true };
  },

  async createSkill(input: Partial<SkillServiceItem>): Promise<SkillServiceItem> {
    const client = await requireAuthedClient();
    await ensureSkillsSeededIfEmpty(client);

    const { count } = await client
      .from('skills_services')
      .select('id', { count: 'exact', head: true });

    const validIcons = new Set(['sparkles', 'trending', 'video', 'code', 'layers', 'saas', 'palette']);
    const icon = validIcons.has(String(input.icon))
      ? (input.icon as SkillServiceItem['icon'])
      : 'layers';

    const title = String(input.title || 'New Service').trim().slice(0, 120);
    const item: SkillServiceItem = {
      id: `svc-${Date.now().toString(36)}-${shortRandomHex()}`,
      slug: slugifyServiceTitle(title),
      title,
      shortDesc: String(input.shortDesc || '').trim().slice(0, 400),
      fullDesc: String(input.fullDesc || input.shortDesc || '').trim().slice(0, 1200),
      deliverables: Array.isArray(input.deliverables)
        ? input.deliverables.map((d) => String(d).trim()).filter(Boolean).slice(0, 15)
        : [],
      skills: Array.isArray(input.skills)
        ? input.skills.map((s) => String(s).trim()).filter(Boolean).slice(0, 15)
        : [],
      icon,
      imageUrl: sanitizeSafeUrl(input.imageUrl || '', true),
      videoUrl: sanitizeSafeUrl(input.videoUrl || ''),
    };

    const rowPayload = mapSkillToRow(item, (count || 0) + 1);
    let { data, error } = await client.from('skills_services').insert(rowPayload).select().single();

    if (error && isMissingSkillColumnError(error)) {
      if (isMissingImageUrlColumnError(error) && item.imageUrl) {
        throw new Error(
          'Your Supabase skills_services table is missing the "image_url" column. Run: ALTER TABLE public.skills_services ADD COLUMN IF NOT EXISTS image_url TEXT NOT NULL DEFAULT \'\';'
        );
      }
      if (isMissingVideoUrlColumnError(error) && item.videoUrl) {
        throw new Error(
          'Your Supabase skills_services table is missing the "video_url" column. Please re-run supabase/schema.sql in Supabase SQL Editor.'
        );
      }
      const { video_url: _v, image_url: _i, ...legacyPayload } = rowPayload;
      const fallbackPayload = isMissingImageUrlColumnError(error)
        ? isMissingVideoUrlColumnError(error)
          ? legacyPayload
          : { ...legacyPayload, video_url: rowPayload.video_url }
        : { ...legacyPayload, image_url: rowPayload.image_url };
      const retry = await client.from('skills_services').insert(fallbackPayload).select().single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      throw new Error(error.message || 'Failed to create service in Supabase.');
    }
    return mapSkillRow(data as SkillRow);
  },

  async updateSkill(id: string, input: Partial<SkillServiceItem>): Promise<SkillServiceItem> {
    const client = await requireAuthedClient();
    await ensureSkillsSeededIfEmpty(client);

    const { data: existingRow, error: fetchError } = await client
      .from('skills_services')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (fetchError) {
      throw new Error(fetchError.message || 'Failed to read service from Supabase.');
    }

    const defaultFallback = DEFAULT_SKILLS_LIST.find((s) => s.id === id);
    if (!existingRow && !defaultFallback) {
      throw new Error('Service not found.');
    }

    const existing = existingRow ? mapSkillRow(existingRow as SkillRow) : structuredClone(defaultFallback!);
    const validIcons = new Set(['sparkles', 'trending', 'video', 'code', 'layers', 'saas', 'palette']);
    const nextTitle =
      typeof input.title === 'string' && input.title.trim()
        ? input.title.trim().slice(0, 120)
        : existing.title;

    const updated: SkillServiceItem = {
      ...existing,
      slug: slugifyServiceTitle(nextTitle),
      title: nextTitle,
      shortDesc:
        typeof input.shortDesc === 'string' ? input.shortDesc.trim().slice(0, 400) : existing.shortDesc,
      fullDesc:
        typeof input.fullDesc === 'string' ? input.fullDesc.trim().slice(0, 1200) : existing.fullDesc,
      deliverables: Array.isArray(input.deliverables)
        ? input.deliverables.map((d) => String(d).trim()).filter(Boolean).slice(0, 15)
        : existing.deliverables,
      skills: Array.isArray(input.skills)
        ? input.skills.map((s) => String(s).trim()).filter(Boolean).slice(0, 15)
        : existing.skills,
      icon: validIcons.has(String(input.icon))
        ? (input.icon as SkillServiceItem['icon'])
        : existing.icon,
      imageUrl:
        input.imageUrl !== undefined ? sanitizeSafeUrl(input.imageUrl, true) : existing.imageUrl,
      videoUrl:
        input.videoUrl !== undefined ? sanitizeSafeUrl(input.videoUrl) : existing.videoUrl,
    };

    const defaultSortOrder = Math.max(0, DEFAULT_SKILLS_LIST.findIndex((s) => s.id === id));
    const sortOrder = existingRow ? ((existingRow as SkillRow).sort_order ?? 0) : defaultSortOrder;
    const rowPayload = mapSkillToRow(updated, sortOrder);
    let { data, error } = existingRow
      ? await client.from('skills_services').update(rowPayload).eq('id', id).select().single()
      : await client.from('skills_services').upsert(rowPayload, { onConflict: 'id' }).select().single();

    if (error && isMissingSkillColumnError(error)) {
      if (isMissingImageUrlColumnError(error) && updated.imageUrl) {
        throw new Error(
          'Your Supabase skills_services table is missing the "image_url" column. Run: ALTER TABLE public.skills_services ADD COLUMN IF NOT EXISTS image_url TEXT NOT NULL DEFAULT \'\';'
        );
      }
      if (isMissingVideoUrlColumnError(error) && updated.videoUrl) {
        throw new Error(
          'Your Supabase skills_services table is missing the "video_url" column. Please re-run supabase/schema.sql in Supabase SQL Editor.'
        );
      }
      const { video_url: _v, image_url: _i, ...legacyPayload } = rowPayload;
      const fallbackPayload = isMissingImageUrlColumnError(error)
        ? isMissingVideoUrlColumnError(error)
          ? legacyPayload
          : { ...legacyPayload, video_url: rowPayload.video_url }
        : { ...legacyPayload, image_url: rowPayload.image_url };
      const retry = existingRow
        ? await client.from('skills_services').update(fallbackPayload).eq('id', id).select().single()
        : await client
            .from('skills_services')
            .upsert(fallbackPayload, { onConflict: 'id' })
            .select()
            .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      throw new Error(error.message || 'Failed to update service in Supabase.');
    }
    return mapSkillRow(data as SkillRow);
  },

  async deleteSkill(id: string): Promise<{ ok: boolean }> {
    const client = await requireAuthedClient();
    await ensureSkillsSeededIfEmpty(client);

    const { error } = await client.from('skills_services').delete().eq('id', id);
    if (error) {
      throw new Error(error.message || 'Failed to delete service in Supabase.');
    }

    if (id === 'svc-5' || id === 'svc-6') {
      const settingsRow = await fetchSiteSettingsRow(client);
      const removed = Array.from(new Set([...getRemovedDefaultSkillIds(settingsRow?.pages_content), id]));
      const nextPages = {
        ...(settingsRow?.pages_content || mergePagesContent(undefined)),
        removedDefaultSkillIds: removed,
      };
      await client
        .from('site_settings')
        .upsert(
          { id: 1, pages_content: nextPages, updated_at: new Date().toISOString() },
          { onConflict: 'id' }
        );
    }

    return { ok: true };
  },

  async updatePagesContent(input: Partial<BuiltInPagesContent>): Promise<BuiltInPagesContent> {
    const client = await requireAuthedClient();
    const existingRow = await fetchSiteSettingsRow(client);
    const cur = mergePagesContent(existingRow?.pages_content || undefined);
    const str = (v: unknown, fb: string, max = 600) =>
      typeof v === 'string' ? v.trim().slice(0, max) : fb;

    const updated: BuiltInPagesContent = {
      home: {
        heroBadge: str(input.home?.heroBadge, cur.home.heroBadge, 120),
        heroPrimaryCta: str(input.home?.heroPrimaryCta, cur.home.heroPrimaryCta, 80),
        heroSecondaryCta: str(input.home?.heroSecondaryCta, cur.home.heroSecondaryCta, 80),
        heroTrustLine: str(input.home?.heroTrustLine, cur.home.heroTrustLine, 200),
        whoWeAreBadge: str(input.home?.whoWeAreBadge, cur.home.whoWeAreBadge, 80),
        whoWeAreHeading: str(input.home?.whoWeAreHeading, cur.home.whoWeAreHeading, 180),
        servicesEyebrow: str(input.home?.servicesEyebrow, cur.home.servicesEyebrow, 80),
        servicesHeading: str(input.home?.servicesHeading, cur.home.servicesHeading, 180),
        whyUsEyebrow: str(input.home?.whyUsEyebrow, cur.home.whyUsEyebrow, 80),
        whyUsHeading: str(input.home?.whyUsHeading, cur.home.whyUsHeading, 180),
        whyUsSubtitle: str(input.home?.whyUsSubtitle, cur.home.whyUsSubtitle, 600),
        whyUsItems: sanitizeTextCards(input.home?.whyUsItems, cur.home.whyUsItems),
        processEyebrow: str(input.home?.processEyebrow, cur.home.processEyebrow, 80),
        processHeading: str(input.home?.processHeading, cur.home.processHeading, 180),
        processSteps: sanitizeStepCards(input.home?.processSteps, cur.home.processSteps),
        featuredEyebrow: str(input.home?.featuredEyebrow, cur.home.featuredEyebrow, 80),
        featuredHeading: str(input.home?.featuredHeading, cur.home.featuredHeading, 180),
        ctaEyebrow: str(input.home?.ctaEyebrow, cur.home.ctaEyebrow, 80),
        ctaHeading: str(input.home?.ctaHeading, cur.home.ctaHeading, 180),
        ctaSubtitle: str(input.home?.ctaSubtitle, cur.home.ctaSubtitle, 600),
        ctaButtonLabel: str(input.home?.ctaButtonLabel, cur.home.ctaButtonLabel, 80),
        showcaseVideoUrl:
          input.home?.showcaseVideoUrl !== undefined
            ? sanitizeSafeUrl(input.home.showcaseVideoUrl)
            : cur.home.showcaseVideoUrl || '',
      },
      about: {
        bannerEyebrow: str(input.about?.bannerEyebrow, cur.about.bannerEyebrow, 100),
        bannerHeading: str(input.about?.bannerHeading, cur.about.bannerHeading, 200),
        founderEyebrow: str(input.about?.founderEyebrow, cur.about.founderEyebrow || 'MEET THE FOUNDER', 80),
        founderName: str(input.about?.founderName, cur.about.founderName || 'Firoj Mahmud Maruf', 120),
        founderBio: str(
          input.about?.founderBio,
          cur.about.founderBio ||
            'Founder, Maruf Scale Labs | AI Automation, Digital Marketing, Web Dev, SaaS & Brand Design that helps businesses scale | B.Sc. in EEE | Rajshahi, Bangladesh',
          600
        ),
        founderImage:
          input.about?.founderImage !== undefined
            ? sanitizeSafeUrl(input.about.founderImage, true)
            : cur.about.founderImage || '',
        founderProfile: sanitizeFounderProfile(
          input.about?.founderProfile,
          cur.about.founderProfile || DEFAULT_PAGES_CONTENT.about.founderProfile!
        ),
        valuesEyebrow: str(input.about?.valuesEyebrow, cur.about.valuesEyebrow, 80),
        valuesHeading: str(input.about?.valuesHeading, cur.about.valuesHeading, 180),
        valuesSubtitle: str(input.about?.valuesSubtitle, cur.about.valuesSubtitle, 600),
        valuesItems: sanitizeTextCards(input.about?.valuesItems, cur.about.valuesItems),
        approachEyebrow: str(input.about?.approachEyebrow, cur.about.approachEyebrow, 80),
        approachHeading: str(input.about?.approachHeading, cur.about.approachHeading, 180),
        approachParagraphs: sanitizeParagraphList(
          input.about?.approachParagraphs,
          cur.about.approachParagraphs
        ),
        ctaHeading: str(input.about?.ctaHeading, cur.about.ctaHeading, 180),
        ctaSubtitle: str(input.about?.ctaSubtitle, cur.about.ctaSubtitle, 600),
        ctaButtonLabel: str(input.about?.ctaButtonLabel, cur.about.ctaButtonLabel, 80),
        sectionVideoUrl:
          input.about?.sectionVideoUrl !== undefined
            ? sanitizeSafeUrl(input.about.sectionVideoUrl)
            : cur.about.sectionVideoUrl || '',
      },
      services: {
        bannerEyebrow: str(input.services?.bannerEyebrow, cur.services.bannerEyebrow, 100),
        bannerHeading: str(input.services?.bannerHeading, cur.services.bannerHeading, 200),
        bannerSubtitle: str(input.services?.bannerSubtitle, cur.services.bannerSubtitle, 600),
        workflowEyebrow: str(input.services?.workflowEyebrow, cur.services.workflowEyebrow, 80),
        workflowHeading: str(input.services?.workflowHeading, cur.services.workflowHeading, 200),
        workflowSubtitle: str(input.services?.workflowSubtitle, cur.services.workflowSubtitle, 600),
        workflowSteps: sanitizeStepCards(input.services?.workflowSteps, cur.services.workflowSteps),
        ctaHeading: str(input.services?.ctaHeading, cur.services.ctaHeading, 180),
        ctaSubtitle: str(input.services?.ctaSubtitle, cur.services.ctaSubtitle, 600),
        ctaButtonLabel: str(input.services?.ctaButtonLabel, cur.services.ctaButtonLabel, 80),
        sectionVideoUrl:
          input.services?.sectionVideoUrl !== undefined
            ? sanitizeSafeUrl(input.services.sectionVideoUrl)
            : cur.services.sectionVideoUrl || '',
      },
      portfolio: {
        bannerEyebrow: str(input.portfolio?.bannerEyebrow, cur.portfolio.bannerEyebrow, 100),
        bannerHeading: str(input.portfolio?.bannerHeading, cur.portfolio.bannerHeading, 200),
        bannerSubtitle: str(input.portfolio?.bannerSubtitle, cur.portfolio.bannerSubtitle, 600),
        ctaEyebrow: str(input.portfolio?.ctaEyebrow, cur.portfolio.ctaEyebrow, 80),
        ctaHeading: str(input.portfolio?.ctaHeading, cur.portfolio.ctaHeading, 180),
        ctaSubtitle: str(input.portfolio?.ctaSubtitle, cur.portfolio.ctaSubtitle, 600),
        ctaButtonLabel: str(input.portfolio?.ctaButtonLabel, cur.portfolio.ctaButtonLabel, 80),
        sectionVideoUrl:
          input.portfolio?.sectionVideoUrl !== undefined
            ? sanitizeSafeUrl(input.portfolio.sectionVideoUrl)
            : cur.portfolio.sectionVideoUrl || '',
      },
      blog: {
        bannerEyebrow: str(input.blog?.bannerEyebrow, cur.blog.bannerEyebrow, 100),
        bannerHeading: str(input.blog?.bannerHeading, cur.blog.bannerHeading, 200),
        bannerSubtitle: str(input.blog?.bannerSubtitle, cur.blog.bannerSubtitle, 600),
        ctaEyebrow: str(input.blog?.ctaEyebrow, cur.blog.ctaEyebrow, 80),
        ctaHeading: str(input.blog?.ctaHeading, cur.blog.ctaHeading, 180),
        ctaSubtitle: str(input.blog?.ctaSubtitle, cur.blog.ctaSubtitle, 600),
        ctaButtonLabel: str(input.blog?.ctaButtonLabel, cur.blog.ctaButtonLabel, 80),
        sectionVideoUrl:
          input.blog?.sectionVideoUrl !== undefined
            ? sanitizeSafeUrl(input.blog.sectionVideoUrl)
            : cur.blog.sectionVideoUrl || '',
      },
      contact: {
        bannerEyebrow: str(input.contact?.bannerEyebrow, cur.contact.bannerEyebrow, 100),
        bannerHeading: str(input.contact?.bannerHeading, cur.contact.bannerHeading, 200),
        bannerSubtitle: str(input.contact?.bannerSubtitle, cur.contact.bannerSubtitle, 600),
        channelsHeading: str(input.contact?.channelsHeading, cur.contact.channelsHeading, 120),
        channelsSubtitle: str(input.contact?.channelsSubtitle, cur.contact.channelsSubtitle, 400),
        quoteText: str(input.contact?.quoteText, cur.contact.quoteText, 220),
        quoteSubtext: str(input.contact?.quoteSubtext, cur.contact.quoteSubtext, 300),
        submitButtonLabel: str(input.contact?.submitButtonLabel, cur.contact.submitButtonLabel, 80),
        sectionVideoUrl:
          input.contact?.sectionVideoUrl !== undefined
            ? sanitizeSafeUrl(input.contact.sectionVideoUrl)
            : cur.contact.sectionVideoUrl || '',
      },
      footer: {
        privacyParagraphs: sanitizeParagraphList(
          input.footer?.privacyParagraphs,
          cur.footer.privacyParagraphs
        ),
        termsParagraphs: sanitizeParagraphList(
          input.footer?.termsParagraphs,
          cur.footer.termsParagraphs
        ),
        refundParagraphs: sanitizeParagraphList(
          input.footer?.refundParagraphs,
          cur.footer.refundParagraphs
        ),
        copyrightNote: str(input.footer?.copyrightNote, cur.footer.copyrightNote, 180),
      },
      serviceDetails:
        input.serviceDetails !== undefined
          ? sanitizeServiceDetailsMap(input.serviceDetails)
          : cur.serviceDetails || sanitizeServiceDetailsMap(undefined),
    };

    const removedDefaultSkillIds = getRemovedDefaultSkillIds(existingRow?.pages_content);
    const payload =
      removedDefaultSkillIds.length > 0
        ? { ...updated, removedDefaultSkillIds }
        : updated;

    const { error } = await client
      .from('site_settings')
      .upsert(
        { id: 1, pages_content: payload, updated_at: new Date().toISOString() },
        { onConflict: 'id' }
      );

    if (error) {
      throw new Error(error.message || 'Failed to save page content to Supabase.');
    }
    return updated;
  },

  async createCustomPage(input: Partial<CustomPage>): Promise<CustomPage> {
    const client = await requireAuthedClient();
    const row = await fetchSiteSettingsRow(client);
    const existingList = Array.isArray(row?.custom_pages) ? [...row.custom_pages] : [];
    const profile = mergeProfile(row?.profile);

    const title = String(input.title || '').trim().slice(0, 120);
    if (title.length < 2) {
      throw new Error('Page title must be at least 2 characters.');
    }
    const slug = sanitizeSlug(input.slug || title);
    if (!slug || slug.length < 2) {
      throw new Error('Please provide a valid URL slug (letters, numbers, hyphens).');
    }
    if (RESERVED_PAGE_SLUGS.has(slug)) {
      throw new Error(`The slug "/${slug}" is reserved for a core system route. Choose another slug.`);
    }
    if (existingList.some((p) => p.slug === slug)) {
      throw new Error(`A custom page with slug "/${slug}" already exists.`);
    }

    const page: CustomPage = {
      id: `page-${Date.now().toString(36)}-${shortRandomHex()}`,
      slug,
      title,
      published: input.published !== false,
      showInNav: Boolean(input.showInNav),
      showInFooter: input.showInFooter !== false,
      heroEyebrow: String(input.heroEyebrow || 'Custom Page').trim().slice(0, 100),
      heroTitle: String(input.heroTitle || title).trim().slice(0, 180),
      heroSubtitle: String(input.heroSubtitle || '').trim().slice(0, 800),
      heroVideoUrl: sanitizeSafeUrl(input.heroVideoUrl || '') || undefined,
      heroCtaLabel: String(input.heroCtaLabel || '').trim().slice(0, 60),
      heroCtaTarget: sanitizeActionTarget(input.heroCtaTarget),
      sections: sanitizeCustomSections(input.sections),
      metaTitle: String(input.metaTitle || `${title} — ${profile.brandName}`).trim().slice(0, 140),
      metaDescription: String(input.metaDescription || input.heroSubtitle || '').trim().slice(0, 320),
      updatedAt: new Date().toISOString(),
    };

    const nextList = [...existingList, page];
    const { error } = await client
      .from('site_settings')
      .upsert(
        { id: 1, custom_pages: nextList, updated_at: new Date().toISOString() },
        { onConflict: 'id' }
      );

    if (error) {
      throw new Error(error.message || 'Failed to save custom page in Supabase.');
    }
    return page;
  },

  async updateCustomPage(id: string, input: Partial<CustomPage>): Promise<CustomPage> {
    const client = await requireAuthedClient();
    const row = await fetchSiteSettingsRow(client);
    const existingList = Array.isArray(row?.custom_pages) ? [...row.custom_pages] : [];

    const idx = existingList.findIndex((p) => p.id === id);
    if (idx === -1) {
      throw new Error('Custom page not found.');
    }
    const existing = existingList[idx];

    const nextSlug = input.slug !== undefined ? sanitizeSlug(input.slug) : existing.slug;
    if (!nextSlug || nextSlug.length < 2) {
      throw new Error('Please provide a valid URL slug (at least 2 characters).');
    }
    if (RESERVED_PAGE_SLUGS.has(nextSlug)) {
      throw new Error(`The slug "/${nextSlug}" is reserved for a core system route.`);
    }
    if (existingList.some((p) => p.slug === nextSlug && p.id !== id)) {
      throw new Error(`Another page already uses the slug "/${nextSlug}".`);
    }

    const updated: CustomPage = {
      ...existing,
      slug: nextSlug,
      title:
        typeof input.title === 'string' && input.title.trim()
          ? input.title.trim().slice(0, 120)
          : existing.title,
      published: typeof input.published === 'boolean' ? input.published : existing.published,
      showInNav: typeof input.showInNav === 'boolean' ? input.showInNav : existing.showInNav,
      showInFooter: typeof input.showInFooter === 'boolean' ? input.showInFooter : existing.showInFooter,
      heroEyebrow:
        typeof input.heroEyebrow === 'string'
          ? input.heroEyebrow.trim().slice(0, 100)
          : existing.heroEyebrow,
      heroTitle:
        typeof input.heroTitle === 'string' ? input.heroTitle.trim().slice(0, 180) : existing.heroTitle,
      heroSubtitle:
        typeof input.heroSubtitle === 'string'
          ? input.heroSubtitle.trim().slice(0, 800)
          : existing.heroSubtitle,
      heroVideoUrl:
        input.heroVideoUrl !== undefined
          ? sanitizeSafeUrl(input.heroVideoUrl) || undefined
          : existing.heroVideoUrl,
      heroCtaLabel:
        typeof input.heroCtaLabel === 'string'
          ? input.heroCtaLabel.trim().slice(0, 60)
          : existing.heroCtaLabel,
      heroCtaTarget:
        input.heroCtaTarget !== undefined
          ? sanitizeActionTarget(input.heroCtaTarget)
          : existing.heroCtaTarget,
      sections: input.sections !== undefined ? sanitizeCustomSections(input.sections) : existing.sections,
      metaTitle:
        typeof input.metaTitle === 'string' ? input.metaTitle.trim().slice(0, 140) : existing.metaTitle,
      metaDescription:
        typeof input.metaDescription === 'string'
          ? input.metaDescription.trim().slice(0, 320)
          : existing.metaDescription,
      updatedAt: new Date().toISOString(),
    };

    existingList[idx] = updated;
    const { error } = await client
      .from('site_settings')
      .upsert(
        { id: 1, custom_pages: existingList, updated_at: new Date().toISOString() },
        { onConflict: 'id' }
      );

    if (error) {
      throw new Error(error.message || 'Failed to update custom page in Supabase.');
    }
    return updated;
  },

  async deleteCustomPage(id: string): Promise<{ ok: boolean }> {
    const client = await requireAuthedClient();
    const row = await fetchSiteSettingsRow(client);
    const existingList = Array.isArray(row?.custom_pages) ? [...row.custom_pages] : [];
    const filtered = existingList.filter((p) => p.id !== id);

    const { error } = await client
      .from('site_settings')
      .upsert(
        { id: 1, custom_pages: filtered, updated_at: new Date().toISOString() },
        { onConflict: 'id' }
      );

    if (error) {
      throw new Error(error.message || 'Failed to delete custom page in Supabase.');
    }
    return { ok: true };
  },

  async createBlog(input: Partial<BlogPost>): Promise<BlogPost> {
    const client = await requireAuthedClient();
    const row = await fetchSiteSettingsRow(client);
    const existingList =
      Array.isArray(row?.blogs) && row.blogs.length > 0
        ? [...row.blogs]
        : structuredClone(BLOG_POSTS);

    const title = String(input.title || '').trim().slice(0, 180);
    if (title.length < 3) {
      throw new Error('Article title must be at least 3 characters.');
    }
    const slug = sanitizeSlug(input.slug || title);
    if (!slug || slug.length < 2) {
      throw new Error('Please provide a valid article URL slug.');
    }
    if (existingList.some((b) => b.slug === slug)) {
      throw new Error(`An article with slug "${slug}" already exists.`);
    }

    const sections = Array.isArray(input.sections)
      ? input.sections.slice(0, 20).map((sec) => {
          const secImageUrl = sanitizeSafeUrl(sec?.imageUrl || '', true);
          const secVideoUrl = sanitizeSafeUrl(sec?.videoUrl || '');
          const secImageAlt =
            typeof sec?.imageAlt === 'string' ? sec.imageAlt.trim().slice(0, 200) : '';
          return {
            heading: String(sec?.heading || '').trim().slice(0, 180),
            paragraphs: sanitizeParagraphList(sec?.paragraphs, []),
            bullets: Array.isArray(sec?.bullets)
              ? sec.bullets.map((b) => String(b).trim().slice(0, 400)).filter(Boolean).slice(0, 15)
              : undefined,
            imageUrl: secImageUrl || undefined,
            imageAlt: secImageAlt || undefined,
            videoUrl: secVideoUrl || undefined,
          };
        })
      : [];

    const postImageUrl = sanitizeSafeUrl(input.image || '', true);
    const postImageAlt =
      typeof input.imageAlt === 'string' ? input.imageAlt.trim().slice(0, 200) : '';
    const postVideoUrl = sanitizeSafeUrl(input.videoUrl || '');

    const post: BlogPost = {
      id: `post-${Date.now().toString(36)}-${shortRandomHex()}`,
      slug,
      title,
      metaDescription: String(input.metaDescription || input.excerpt || '').trim().slice(0, 320),
      keywords: Array.isArray(input.keywords)
        ? input.keywords.map((k) => String(k).trim()).filter(Boolean).slice(0, 20)
        : [],
      category: sanitizeBlogCategory(input.category),
      publishedAt:
        typeof input.publishedAt === 'string' && input.publishedAt.trim()
          ? input.publishedAt.trim().slice(0, 60)
          : new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      readTime: String(input.readTime || '5 min read').trim().slice(0, 40),
      excerpt: String(input.excerpt || '').trim().slice(0, 500),
      image: postImageUrl || undefined,
      imageAlt: postImageAlt || undefined,
      videoUrl: postVideoUrl || undefined,
      sections,
      keyTakeaway: String(input.keyTakeaway || '').trim().slice(0, 600),
    };

    const nextList = [post, ...existingList];
    const { error } = await client
      .from('site_settings')
      .upsert(
        { id: 1, blogs: nextList, updated_at: new Date().toISOString() },
        { onConflict: 'id' }
      );

    if (error) {
      throw new Error(error.message || 'Failed to create blog post in Supabase.');
    }
    return post;
  },

  async updateBlog(id: string, input: Partial<BlogPost>): Promise<BlogPost> {
    const client = await requireAuthedClient();
    const row = await fetchSiteSettingsRow(client);
    const existingList =
      Array.isArray(row?.blogs) && row.blogs.length > 0
        ? [...row.blogs]
        : structuredClone(BLOG_POSTS);

    const idx = existingList.findIndex((b) => b.id === id);
    if (idx === -1) {
      throw new Error('Blog article not found.');
    }
    const existing = existingList[idx];

    const nextSlug = input.slug !== undefined ? sanitizeSlug(input.slug) : existing.slug;
    if (!nextSlug || nextSlug.length < 2) {
      throw new Error('Please provide a valid article URL slug.');
    }
    if (existingList.some((b) => b.slug === nextSlug && b.id !== id)) {
      throw new Error(`Another article already uses slug "${nextSlug}".`);
    }

    const updated: BlogPost = {
      ...existing,
      slug: nextSlug,
      title:
        typeof input.title === 'string' && input.title.trim()
          ? input.title.trim().slice(0, 180)
          : existing.title,
      metaDescription:
        typeof input.metaDescription === 'string'
          ? input.metaDescription.trim().slice(0, 320)
          : existing.metaDescription,
      keywords: Array.isArray(input.keywords)
        ? input.keywords.map((k) => String(k).trim()).filter(Boolean).slice(0, 20)
        : existing.keywords,
      category: sanitizeBlogCategory(input.category, existing.category),
      publishedAt:
        typeof input.publishedAt === 'string' && input.publishedAt.trim()
          ? input.publishedAt.trim().slice(0, 60)
          : existing.publishedAt,
      readTime:
        typeof input.readTime === 'string' && input.readTime.trim()
          ? input.readTime.trim().slice(0, 40)
          : existing.readTime,
      excerpt: typeof input.excerpt === 'string' ? input.excerpt.trim().slice(0, 500) : existing.excerpt,
      image:
        input.image !== undefined
          ? sanitizeSafeUrl(input.image, true) || undefined
          : existing.image,
      imageAlt:
        input.imageAlt !== undefined
          ? (typeof input.imageAlt === 'string' ? input.imageAlt.trim().slice(0, 200) : '') || undefined
          : existing.imageAlt,
      videoUrl:
        input.videoUrl !== undefined
          ? sanitizeSafeUrl(input.videoUrl) || undefined
          : existing.videoUrl,
      sections: Array.isArray(input.sections)
        ? input.sections.slice(0, 20).map((sec) => {
            const secImageUrl = sanitizeSafeUrl(sec?.imageUrl || '', true);
            const secVideoUrl = sanitizeSafeUrl(sec?.videoUrl || '');
            const secImageAlt =
              typeof sec?.imageAlt === 'string' ? sec.imageAlt.trim().slice(0, 200) : '';
            return {
              heading: String(sec?.heading || '').trim().slice(0, 180),
              paragraphs: sanitizeParagraphList(sec?.paragraphs, []),
              bullets: Array.isArray(sec?.bullets)
                ? sec.bullets.map((b) => String(b).trim().slice(0, 400)).filter(Boolean).slice(0, 15)
                : undefined,
              imageUrl: secImageUrl || undefined,
              imageAlt: secImageAlt || undefined,
              videoUrl: secVideoUrl || undefined,
            };
          })
        : existing.sections,
      keyTakeaway:
        typeof input.keyTakeaway === 'string' ? input.keyTakeaway.trim().slice(0, 600) : existing.keyTakeaway,
    };

    existingList[idx] = updated;
    const { error } = await client
      .from('site_settings')
      .upsert(
        { id: 1, blogs: existingList, updated_at: new Date().toISOString() },
        { onConflict: 'id' }
      );

    if (error) {
      throw new Error(error.message || 'Failed to update blog post in Supabase.');
    }
    return updated;
  },

  async deleteBlog(id: string): Promise<{ ok: boolean }> {
    const client = await requireAuthedClient();
    const row = await fetchSiteSettingsRow(client);
    const existingList =
      Array.isArray(row?.blogs) && row.blogs.length > 0
        ? [...row.blogs]
        : structuredClone(BLOG_POSTS);

    const filtered = existingList.filter((b) => b.id !== id);
    const { error } = await client
      .from('site_settings')
      .upsert(
        { id: 1, blogs: filtered, updated_at: new Date().toISOString() },
        { onConflict: 'id' }
      );

    if (error) {
      throw new Error(error.message || 'Failed to delete blog post in Supabase.');
    }
    return { ok: true };
  },

  async updateSeo(input: Partial<SeoSettings>): Promise<SeoSettings> {
    const client = await requireAuthedClient();
    const row = await fetchSiteSettingsRow(client);
    const current = mergeSeo(row?.seo);

    const updated: SeoSettings = {
      metaTitle:
        typeof input.metaTitle === 'string'
          ? input.metaTitle.trim().slice(0, 140)
          : current.metaTitle,
      metaDescription:
        typeof input.metaDescription === 'string'
          ? input.metaDescription.trim().slice(0, 320)
          : current.metaDescription,
      focusKeywords: Array.isArray(input.focusKeywords)
        ? input.focusKeywords.map((k) => String(k).trim()).filter(Boolean).slice(0, 25)
        : current.focusKeywords,
      ogTitle: typeof input.ogTitle === 'string' ? input.ogTitle.trim().slice(0, 140) : current.ogTitle,
      ogDescription:
        typeof input.ogDescription === 'string'
          ? input.ogDescription.trim().slice(0, 320)
          : current.ogDescription,
      ogImage: input.ogImage !== undefined ? sanitizeSafeUrl(input.ogImage, true) : current.ogImage,
      canonicalUrl:
        input.canonicalUrl !== undefined
          ? sanitizeSafeUrl(input.canonicalUrl)
          : current.canonicalUrl,
      robotsIndex: typeof input.robotsIndex === 'boolean' ? input.robotsIndex : current.robotsIndex,
      robotsFollow:
        typeof input.robotsFollow === 'boolean' ? input.robotsFollow : current.robotsFollow,
    };

    const { error } = await client
      .from('site_settings')
      .upsert({ id: 1, seo: updated, updated_at: new Date().toISOString() }, { onConflict: 'id' });

    if (error) {
      throw new Error(error.message || 'Failed to save SEO settings in Supabase.');
    }
    return updated;
  },

  async updateTracking(input: Partial<TrackingSettings>): Promise<TrackingSettings> {
    const client = await requireAuthedClient();
    const row = await fetchSiteSettingsRow(client);
    const current = mergeTracking(row?.tracking);

    const rawGtm = typeof input.gtmId === 'string' ? input.gtmId.trim() : current.gtmId;
    const rawGa4 = typeof input.ga4Id === 'string' ? input.ga4Id.trim() : current.ga4Id;
    const rawPixel =
      typeof input.metaPixelId === 'string' ? input.metaPixelId.trim() : current.metaPixelId;
    const rawGsc =
      typeof input.gscVerification === 'string' ? input.gscVerification.trim() : current.gscVerification;
    const rawBing =
      typeof input.bingVerification === 'string'
        ? input.bingVerification.trim()
        : current.bingVerification;

    const extractedGtm = rawGtm ? extractGtmId(rawGtm) : '';
    const extractedGa4 = rawGa4 ? extractGa4Id(rawGa4) : '';
    const extractedPixel = rawPixel ? extractMetaPixelId(rawPixel) : '';
    const extractedGsc = rawGsc ? extractMetaVerificationToken(rawGsc) : '';
    const extractedBing = rawBing ? extractMetaVerificationToken(rawBing) : '';

    if (rawGtm && !extractedGtm) {
      throw new Error('Could not find a valid GTM Container ID (expected GTM-XXXXXXX) in your Google Tag Manager input.');
    }
    if (rawGa4 && !extractedGa4) {
      throw new Error('Could not find a valid GA4 Measurement ID (expected G-XXXXXXXXXX) in your Google Analytics 4 input.');
    }
    if (rawPixel && !extractedPixel) {
      throw new Error('Could not find a valid numeric Meta Pixel ID in your Facebook Pixel input.');
    }
    if (rawGsc && !extractedGsc) {
      throw new Error('Could not parse a valid verification token from your Google Search Console input.');
    }
    if (rawBing && !extractedBing) {
      throw new Error('Could not parse a valid verification token from your Bing Webmaster input.');
    }

    const updated: TrackingSettings = {
      gtmEnabled: typeof input.gtmEnabled === 'boolean' ? input.gtmEnabled : current.gtmEnabled,
      gtmId: extractedGtm,
      ga4Enabled: typeof input.ga4Enabled === 'boolean' ? input.ga4Enabled : current.ga4Enabled,
      ga4Id: extractedGa4,
      metaPixelEnabled:
        typeof input.metaPixelEnabled === 'boolean'
          ? input.metaPixelEnabled
          : current.metaPixelEnabled,
      metaPixelId: extractedPixel,
      gscVerification: extractedGsc,
      bingVerification: extractedBing,
      customHeadEnabled:
        typeof input.customHeadEnabled === 'boolean'
          ? input.customHeadEnabled
          : current.customHeadEnabled,
      customHeadScripts:
        typeof input.customHeadScripts === 'string'
          ? input.customHeadScripts.slice(0, 16_000)
          : current.customHeadScripts,
      customBodyEnabled:
        typeof input.customBodyEnabled === 'boolean'
          ? input.customBodyEnabled
          : current.customBodyEnabled,
      customBodyScripts:
        typeof input.customBodyScripts === 'string'
          ? input.customBodyScripts.slice(0, 16_000)
          : current.customBodyScripts,
    };

    const { error } = await client
      .from('site_settings')
      .upsert(
        { id: 1, tracking: updated, updated_at: new Date().toISOString() },
        { onConflict: 'id' }
      );

    if (error) {
      throw new Error(error.message || 'Failed to save tracking settings in Supabase.');
    }
    return updated;
  },

  async submitContact(form: ContactFormData): Promise<{ ok: boolean; referenceId: string }> {
    const client = getClient();
    const fullName = String(form.fullName || '').trim().slice(0, 120);
    const workEmail = String(form.workEmail || '').trim().slice(0, 180);
    const companyName = String(form.companyName || '').trim().slice(0, 140);
    const service = String(form.service || '').trim().slice(0, 140);
    const budget = String(form.budget || '').trim().slice(0, 120);
    const message = String(form.message || '').trim().slice(0, 4000);

    if (fullName.length < 2) {
      throw new Error('Please enter a valid full name.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail)) {
      throw new Error('Please enter a valid work email address.');
    }
    if (message.length < 10) {
      throw new Error('Please provide at least 10 characters describing your project.');
    }

    const referenceId = `MSL-${Date.now().toString(36).toUpperCase()}-${shortRandomHex().toUpperCase()}`;
    const payload: Record<string, unknown> = {
      id: `msg-${Date.now().toString(36)}-${shortRandomHex()}`,
      reference_id: referenceId,
      full_name: fullName,
      work_email: workEmail,
      company_name: companyName,
      service,
      budget,
      message,
      read: false,
      submitted_at: new Date().toISOString(),
    };

    const extraNotes: string[] = [];
    const triedAliases = new Set<string>();
    let triedUuid = false;

    for (let attempt = 0; attempt < 12; attempt++) {
      const { error } = await client.from('messages').insert(payload);
      if (!error) {
        return { ok: true, referenceId };
      }

      const errMsg = error.message || '';
      const missingMatch =
        errMsg.match(/Could not find the '([a-zA-Z0-9_]+)' column/i) ||
        errMsg.match(/column "([a-zA-Z0-9_]+)" of relation/i);
      const missingCol = missingMatch?.[1];

      if (missingCol && missingCol in payload) {
        delete payload[missingCol];

        if (missingCol === 'full_name' && !triedAliases.has('name')) {
          triedAliases.add('name');
          payload.name = fullName;
        } else if (missingCol === 'work_email' && !triedAliases.has('email')) {
          triedAliases.add('email');
          payload.email = workEmail;
        } else if (missingCol === 'service' && !triedAliases.has('subject')) {
          triedAliases.add('subject');
          payload.subject = service;
        } else if (missingCol === 'budget' && budget) {
          extraNotes.push(`Budget: ${budget}`);
        } else if (missingCol === 'company_name' && companyName) {
          extraNotes.push(`Company: ${companyName}`);
        } else if (missingCol === 'reference_id' && referenceId) {
          extraNotes.push(`Ref: ${referenceId}`);
        }

        if (extraNotes.length > 0 && 'message' in payload) {
          payload.message = `${message}\n\n[${extraNotes.join(' | ')}]`;
        }
        continue;
      }

      if (/invalid input syntax for type uuid/i.test(errMsg) && !triedUuid && 'id' in payload) {
        triedUuid = true;
        payload.id = generateUuid();
        continue;
      }

      if (/invalid input syntax for type (bigint|integer|smallint)/i.test(errMsg) && 'id' in payload) {
        delete payload.id;
        continue;
      }

      throw new Error(errMsg || 'Unable to submit your inquiry right now.');
    }

    throw new Error('Unable to submit your inquiry after schema check.');
  },

  async listMessages(): Promise<ContactMessage[]> {
    const client = await requireAuthedClient();
    const { data, error } = await client
      .from('messages')
      .select('*')
      .order('submitted_at', { ascending: false });

    if (error && /submitted_at/i.test(error.message || '')) {
      const retryCreatedAt = await client
        .from('messages')
        .select('*')
        .order('created_at', { ascending: false });

      if (!retryCreatedAt.error) {
        return ((retryCreatedAt.data || []) as MessageRow[]).map(mapMessageRow);
      }

      const retryUnordered = await client.from('messages').select('*');
      if (retryUnordered.error) {
        throw new Error(retryUnordered.error.message || 'Failed to fetch messages from Supabase.');
      }
      return ((retryUnordered.data || []) as MessageRow[])
        .map(mapMessageRow)
        .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
    }

    if (error) {
      throw new Error(error.message || 'Failed to fetch messages from Supabase.');
    }
    return ((data || []) as MessageRow[]).map(mapMessageRow);
  },

  async setMessageRead(id: string, read: boolean): Promise<ContactMessage> {
    const client = await requireAuthedClient();
    let { data, error } = await client
      .from('messages')
      .update({ read })
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error && /(Could not find the 'read' column|column "read")/i.test(error.message || '')) {
      const retryIsRead = await client
        .from('messages')
        .update({ is_read: read })
        .eq('id', id)
        .select()
        .maybeSingle();
      data = retryIsRead.data;
      error = retryIsRead.error;
    }

    if (error) {
      throw new Error(error.message || 'Failed to update message status in Supabase.');
    }
    if (!data) {
      throw new Error('Message not found.');
    }
    return mapMessageRow(data as MessageRow);
  },

  async deleteMessage(id: string): Promise<{ ok: boolean }> {
    const client = await requireAuthedClient();
    const { error } = await client.from('messages').delete().eq('id', id);
    if (error) {
      throw new Error(error.message || 'Failed to delete message in Supabase.');
    }
    return { ok: true };
  },
};
