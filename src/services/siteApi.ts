import {
  AdminAuthStatus,
  AdminSessionResponse,
  BlogPost,
  BuiltInPagesContent,
  ContactFormData,
  ContactMessage,
  CustomPage,
  ProjectItem,
  SeoSettings,
  SiteBootstrapData,
  SiteProfile,
  SkillServiceItem,
  TrackingSettings,
} from '../types';
import { supabaseCms } from '../lib/supabaseCms';

async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(url, { ...options, headers });
  const raw = await response.text();

  let parsed: unknown = {};
  try {
    parsed = raw ? JSON.parse(raw) : {};
  } catch {
    throw new Error(`Unexpected server response (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    const errObj = parsed as { error?: string };
    throw new Error(errObj?.error || `Request failed with HTTP ${response.status}.`);
  }

  return parsed as T;
}

export const siteApi = {
  // Public bootstrap
  getBootstrap: () =>
    supabaseCms.isAvailable()
      ? supabaseCms.getBootstrap()
      : apiRequest<SiteBootstrapData>('/api/site'),

  // Contact inquiry submission
  submitContact: (payload: ContactFormData) =>
    supabaseCms.isAvailable()
      ? supabaseCms.submitContact(payload)
      : apiRequest<{ ok: boolean; referenceId: string }>('/api/contact', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),

  // Auth
  getAdminStatus: () =>
    supabaseCms.isAvailable()
      ? Promise.resolve<AdminAuthStatus>({
          configured: true,
          viaEnv: true,
          provider: 'supabase',
          emailHint: 'contact.maruf27@gmail.com',
        })
      : apiRequest<AdminAuthStatus>('/api/admin/status'),

  checkSession: (token: string) =>
    apiRequest<AdminSessionResponse>('/api/admin/session', {}, token),

  logoutAdmin: (token: string) =>
    supabaseCms.isAvailable()
      ? Promise.resolve({ ok: true })
      : apiRequest<{ ok: boolean }>('/api/admin/logout', { method: 'POST' }, token),

  // Profile
  updateProfile: (payload: Partial<SiteProfile>, token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.updateProfile(payload)
      : apiRequest<SiteProfile>(
          '/api/profile',
          { method: 'PUT', body: JSON.stringify(payload) },
          token
        ),

  // Projects
  createProject: (payload: Omit<ProjectItem, 'id'>, token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.createProject(payload)
      : apiRequest<ProjectItem>(
          '/api/projects',
          { method: 'POST', body: JSON.stringify(payload) },
          token
        ),

  updateProject: (id: string, payload: Partial<ProjectItem>, token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.updateProject(id, payload)
      : apiRequest<ProjectItem>(
          `/api/projects/${encodeURIComponent(id)}`,
          { method: 'PUT', body: JSON.stringify(payload) },
          token
        ),

  deleteProject: (id: string, token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.deleteProject(id)
      : apiRequest<{ ok: boolean }>(
          `/api/projects/${encodeURIComponent(id)}`,
          { method: 'DELETE' },
          token
        ),

  // Skills & Services
  createSkill: (payload: Omit<SkillServiceItem, 'id'>, token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.createSkill(payload)
      : apiRequest<SkillServiceItem>(
          '/api/skills',
          { method: 'POST', body: JSON.stringify(payload) },
          token
        ),

  updateSkill: (id: string, payload: Partial<SkillServiceItem>, token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.updateSkill(id, payload)
      : apiRequest<SkillServiceItem>(
          `/api/skills/${encodeURIComponent(id)}`,
          { method: 'PUT', body: JSON.stringify(payload) },
          token
        ),

  deleteSkill: (id: string, token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.deleteSkill(id)
      : apiRequest<{ ok: boolean }>(
          `/api/skills/${encodeURIComponent(id)}`,
          { method: 'DELETE' },
          token
        ),

  // Built-in Pages Content
  updatePagesContent: (payload: Partial<BuiltInPagesContent>, token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.updatePagesContent(payload)
      : apiRequest<BuiltInPagesContent>(
          '/api/pages-content',
          { method: 'PUT', body: JSON.stringify(payload) },
          token
        ),

  // Custom Pages
  createCustomPage: (payload: Omit<CustomPage, 'id' | 'updatedAt'>, token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.createCustomPage(payload)
      : apiRequest<CustomPage>(
          '/api/pages',
          { method: 'POST', body: JSON.stringify(payload) },
          token
        ),

  updateCustomPage: (id: string, payload: Partial<CustomPage>, token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.updateCustomPage(id, payload)
      : apiRequest<CustomPage>(
          `/api/pages/${encodeURIComponent(id)}`,
          { method: 'PUT', body: JSON.stringify(payload) },
          token
        ),

  deleteCustomPage: (id: string, token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.deleteCustomPage(id)
      : apiRequest<{ ok: boolean }>(
          `/api/pages/${encodeURIComponent(id)}`,
          { method: 'DELETE' },
          token
        ),

  // Blogs
  createBlog: (payload: Omit<BlogPost, 'id'>, token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.createBlog(payload)
      : apiRequest<BlogPost>(
          '/api/blogs',
          { method: 'POST', body: JSON.stringify(payload) },
          token
        ),

  updateBlog: (id: string, payload: Partial<BlogPost>, token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.updateBlog(id, payload)
      : apiRequest<BlogPost>(
          `/api/blogs/${encodeURIComponent(id)}`,
          { method: 'PUT', body: JSON.stringify(payload) },
          token
        ),

  deleteBlog: (id: string, token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.deleteBlog(id)
      : apiRequest<{ ok: boolean }>(
          `/api/blogs/${encodeURIComponent(id)}`,
          { method: 'DELETE' },
          token
        ),

  // SEO
  updateSeo: (payload: Partial<SeoSettings>, token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.updateSeo(payload)
      : apiRequest<SeoSettings>(
          '/api/seo',
          { method: 'PUT', body: JSON.stringify(payload) },
          token
        ),

  // Analytics & Tracking
  updateTracking: (payload: Partial<TrackingSettings>, token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.updateTracking(payload)
      : apiRequest<TrackingSettings>(
          '/api/tracking',
          { method: 'PUT', body: JSON.stringify(payload) },
          token
        ),

  // Messages Inbox
  listMessages: (token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.listMessages()
      : apiRequest<ContactMessage[]>('/api/messages', {}, token),

  setMessageRead: (id: string, read: boolean, token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.setMessageRead(id, read)
      : apiRequest<ContactMessage>(
          `/api/messages/${encodeURIComponent(id)}`,
          { method: 'PATCH', body: JSON.stringify({ read }) },
          token
        ),

  deleteMessage: (id: string, token: string) =>
    supabaseCms.isAvailable()
      ? supabaseCms.deleteMessage(id)
      : apiRequest<{ ok: boolean }>(
          `/api/messages/${encodeURIComponent(id)}`,
          { method: 'DELETE' },
          token
        ),
};
