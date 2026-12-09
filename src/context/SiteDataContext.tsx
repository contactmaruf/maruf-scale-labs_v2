import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  BlogPost,
  BuiltInPagesContent,
  CustomPage,
  ProjectItem,
  SeoSettings,
  SiteProfile,
  SkillServiceItem,
  TrackingSettings,
} from '../types';
import {
  DEFAULT_PROFILE_DATA,
  DEFAULT_SEO_SETTINGS,
  DEFAULT_SKILLS_LIST,
  DEFAULT_TRACKING_SETTINGS,
  PORTFOLIO_PROJECTS,
  resolveProjectImage,
} from '../data/projects';
import { DEFAULT_PAGES_CONTENT } from '../data/defaultPagesContent';
import { BLOG_POSTS } from '../data/blogPosts';
import { siteApi } from '../services/siteApi';
import { supabase } from '../lib/supabase';

interface SiteDataContextValue {
  profile: SiteProfile;
  projects: ProjectItem[];
  skills: SkillServiceItem[];
  pagesContent: BuiltInPagesContent;
  customPages: CustomPage[];
  blogs: BlogPost[];
  seo: SeoSettings;
  tracking: TrackingSettings;
  isLoaded: boolean;
  adminToken: string | null;
  adminEmail: string | null;
  setAdminSession: (token: string | null, email: string | null) => void;
  setProfile: React.Dispatch<React.SetStateAction<SiteProfile>>;
  setProjects: (items: ProjectItem[]) => void;
  setSkills: React.Dispatch<React.SetStateAction<SkillServiceItem[]>>;
  setPagesContent: React.Dispatch<React.SetStateAction<BuiltInPagesContent>>;
  setCustomPages: React.Dispatch<React.SetStateAction<CustomPage[]>>;
  setBlogs: React.Dispatch<React.SetStateAction<BlogPost[]>>;
  setSeo: React.Dispatch<React.SetStateAction<SeoSettings>>;
  setTracking: React.Dispatch<React.SetStateAction<TrackingSettings>>;
  refreshSiteData: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

function normalizeProjects(items: ProjectItem[]): ProjectItem[] {
  return items.map((item) => ({
    ...item,
    image: resolveProjectImage(item),
  }));
}

export const SiteDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<SiteProfile>(DEFAULT_PROFILE_DATA);
  const [projectsRaw, setProjectsRaw] = useState<ProjectItem[]>(PORTFOLIO_PROJECTS);
  const [skills, setSkills] = useState<SkillServiceItem[]>(DEFAULT_SKILLS_LIST);
  const [pagesContent, setPagesContent] = useState<BuiltInPagesContent>(DEFAULT_PAGES_CONTENT);
  const [customPages, setCustomPages] = useState<CustomPage[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>(BLOG_POSTS);
  const [seo, setSeo] = useState<SeoSettings>(DEFAULT_SEO_SETTINGS);
  const [tracking, setTracking] = useState<TrackingSettings>(DEFAULT_TRACKING_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  const setAdminSession = useCallback((token: string | null, email: string | null) => {
    setAdminToken(token);
    setAdminEmail(email);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const session = data.session;
      setAdminToken(session?.access_token ?? null);
      setAdminEmail(session?.user?.email ?? null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setAdminToken(session?.access_token ?? null);
      setAdminEmail(session?.user?.email ?? null);
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const setProjects = useCallback((items: ProjectItem[]) => {
    setProjectsRaw(normalizeProjects(items));
  }, []);

  const refreshSiteData = useCallback(async () => {
    try {
      const data = await siteApi.getBootstrap();
      if (data.profile) setProfile(data.profile);
      if (Array.isArray(data.projects)) setProjectsRaw(normalizeProjects(data.projects));
      if (Array.isArray(data.skills)) setSkills(data.skills);
      if (data.pagesContent) setPagesContent(data.pagesContent);
      if (Array.isArray(data.customPages)) setCustomPages(data.customPages);
      if (Array.isArray(data.blogs)) setBlogs(data.blogs);
      if (data.seo) setSeo(data.seo);
      if (data.tracking) setTracking(data.tracking);
    } catch {
      // Fall back gracefully to bundled defaults if server is temporarily unavailable
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    refreshSiteData();
  }, [refreshSiteData]);

  return (
    <SiteDataContext.Provider
      value={{
        profile,
        projects: projectsRaw,
        skills,
        pagesContent,
        customPages,
        blogs,
        seo,
        tracking,
        isLoaded,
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
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
};

export function useSiteData(): SiteDataContextValue {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error('useSiteData must be used inside a SiteDataProvider');
  }
  return ctx;
}
