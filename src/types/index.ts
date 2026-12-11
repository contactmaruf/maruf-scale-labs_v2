export type PageRoute =
  | 'home'
  | 'about'
  | 'services'
  | 'portfolio'
  | 'blog'
  | 'contact'
  | 'privacy-policy'
  | 'terms-of-service'
  | 'refund-policy'
  | 'admin'
  | 'custom';

export type BlogCategory =
  | 'AI & Automation'
  | 'SEO & Marketing'
  | 'Video & Creative'
  | 'Web Engineering';

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  imageUrl?: string;
  imageAlt?: string;
  videoUrl?: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  metaDescription: string;
  keywords: string[];
  category: BlogCategory;
  publishedAt: string;
  readTime: string;
  excerpt: string;
  image?: string;
  imageAlt?: string;
  videoUrl?: string;
  sections: BlogSection[];
  keyTakeaway: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  typeLabel: string;
  shortDesc: string;
  fullDesc: string;
  deliverables: string[];
  tools: string[];
  image: string;
  videoUrl?: string;
  imageKey?: string;
  imageAlt?: string;
  liveUrl?: string;
  githubUrl?: string;
  featured?: boolean;
}

export type ServiceIconKey = 'sparkles' | 'trending' | 'video' | 'code' | 'layers' | 'saas' | 'palette';

export interface SkillServiceItem {
  id: string;
  slug?: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  deliverables: string[];
  skills: string[];
  icon: ServiceIconKey;
  imageUrl?: string;
  imageAlt?: string;
  videoUrl?: string;
}

export interface ServiceProcessStep {
  step: string;
  title: string;
  desc: string;
}

export interface ServiceFaqItem {
  question: string;
  answer: string;
}

export interface ServiceOfferingItem {
  id: string;
  title: string;
  priceRange: string;
  pricePlaceholder: string;
  briefDesc: string;
  imageUrl?: string;
  imageAlt?: string;
  includedServices?: string[];
  priceNote?: string;
}

export interface ServiceSubPageDetail {
  eyebrow: string;
  overviewHeading: string;
  overviewParagraphs: string[];
  offerings?: ServiceOfferingItem[];
  idealFor: string[];
  outcomes: string[];
  processSteps: ServiceProcessStep[];
  faqs: ServiceFaqItem[];
}

export interface SocialLinks {
  linkedin: string;
  facebook?: string;
  github: string;
  twitter: string;
  youtube: string;
  instagram: string;
}

export interface FounderSkillCategory {
  id: string;
  title: string;
  summary?: string;
  items: string[];
}

export interface FounderProfileContent {
  roleTitle: string;
  education: string;
  location: string;
  phone: string;
  email: string;
  whatsappUrl?: string;
  facebookUrl?: string;
  introEyebrow: string;
  introHeading: string;
  introParagraphs: string[];
  skillCategories: FounderSkillCategory[];
  storyEyebrow: string;
  storyHeading: string;
  storyParagraphs: string[];
  ctaHeading: string;
  ctaSubtitle: string;
  seoTitle?: string;
  seoDescription?: string;
}

export interface SiteProfile {
  brandName: string;
  name: string;
  headline: string;
  subheadline: string;
  bio: string;
  mission: string;
  vision: string;
  profileImage: string;
  email: string;
  phone: string;
  location: string;
  operatingHours: string;
  socialLinks: SocialLinks;
}

export interface TextCardItem {
  title: string;
  desc: string;
}

export interface StepCardItem {
  step: string;
  title: string;
  desc: string;
}

export interface BuiltInPagesContent {
  home: {
    heroBadge: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    heroTrustLine: string;
    whoWeAreBadge: string;
    whoWeAreHeading: string;
    servicesEyebrow: string;
    servicesHeading: string;
    whyUsEyebrow: string;
    whyUsHeading: string;
    whyUsSubtitle: string;
    whyUsItems: TextCardItem[];
    processEyebrow: string;
    processHeading: string;
    processSteps: StepCardItem[];
    featuredEyebrow: string;
    featuredHeading: string;
    ctaEyebrow: string;
    ctaHeading: string;
    ctaSubtitle: string;
    ctaButtonLabel: string;
    showcaseVideoUrl?: string;
  };
  about: {
    bannerEyebrow: string;
    bannerHeading: string;
    founderEyebrow?: string;
    founderName?: string;
    founderBio?: string;
    founderImage?: string;
    founderProfile?: FounderProfileContent;
    valuesEyebrow: string;
    valuesHeading: string;
    valuesSubtitle: string;
    valuesItems: TextCardItem[];
    approachEyebrow: string;
    approachHeading: string;
    approachParagraphs: string[];
    ctaHeading: string;
    ctaSubtitle: string;
    ctaButtonLabel: string;
    sectionVideoUrl?: string;
  };
  services: {
    bannerEyebrow: string;
    bannerHeading: string;
    bannerSubtitle: string;
    workflowEyebrow: string;
    workflowHeading: string;
    workflowSubtitle: string;
    workflowSteps: StepCardItem[];
    ctaHeading: string;
    ctaSubtitle: string;
    ctaButtonLabel: string;
    sectionVideoUrl?: string;
  };
  portfolio: {
    bannerEyebrow: string;
    bannerHeading: string;
    bannerSubtitle: string;
    ctaEyebrow: string;
    ctaHeading: string;
    ctaSubtitle: string;
    ctaButtonLabel: string;
    sectionVideoUrl?: string;
  };
  blog: {
    bannerEyebrow: string;
    bannerHeading: string;
    bannerSubtitle: string;
    ctaEyebrow: string;
    ctaHeading: string;
    ctaSubtitle: string;
    ctaButtonLabel: string;
    sectionVideoUrl?: string;
  };
  contact: {
    bannerEyebrow: string;
    bannerHeading: string;
    bannerSubtitle: string;
    channelsHeading: string;
    channelsSubtitle: string;
    quoteText: string;
    quoteSubtext: string;
    submitButtonLabel: string;
    sectionVideoUrl?: string;
  };
  footer: {
    privacyParagraphs: string[];
    termsParagraphs: string[];
    refundParagraphs: string[];
    copyrightNote: string;
  };
  serviceDetails?: Record<string, ServiceSubPageDetail>;
}

export interface CustomPageSection {
  id: string;
  type: 'text' | 'cards' | 'cta';
  heading: string;
  body: string;
  videoUrl?: string;
  items?: TextCardItem[];
  buttonLabel?: string;
  buttonTarget?: string;
}

export interface CustomPage {
  id: string;
  slug: string;
  title: string;
  published: boolean;
  showInNav: boolean;
  showInFooter: boolean;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroVideoUrl?: string;
  heroCtaLabel?: string;
  heroCtaTarget?: string;
  sections: CustomPageSection[];
  metaTitle: string;
  metaDescription: string;
  updatedAt: string;
}

export interface SeoSettings {
  metaTitle: string;
  metaDescription: string;
  focusKeywords: string[];
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  canonicalUrl: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
}

export interface TrackingSettings {
  gtmEnabled: boolean;
  gtmId: string;
  ga4Enabled: boolean;
  ga4Id: string;
  metaPixelEnabled: boolean;
  metaPixelId: string;
  gscVerification: string;
  bingVerification: string;
  customHeadEnabled: boolean;
  customHeadScripts: string;
  customBodyEnabled: boolean;
  customBodyScripts: string;
}

export interface ContactMessage {
  id: string;
  referenceId: string;
  fullName: string;
  workEmail: string;
  companyName: string;
  service: string;
  budget: string;
  message: string;
  submittedAt: string;
  read: boolean;
}

export interface SiteBootstrapData {
  profile: SiteProfile;
  projects: ProjectItem[];
  skills: SkillServiceItem[];
  pagesContent: BuiltInPagesContent;
  customPages: CustomPage[];
  blogs: BlogPost[];
  seo: SeoSettings;
  tracking: TrackingSettings;
}

export interface AdminAuthStatus {
  configured: boolean;
  viaEnv: boolean;
  provider?: string;
  emailHint?: string;
}

export interface AdminSessionResponse {
  authenticated: boolean;
  email?: string;
}

export interface ContactFormData {
  fullName: string;
  workEmail: string;
  companyName: string;
  service: string;
  budget: string;
  message: string;
}

export interface FormErrors {
  fullName?: string;
  workEmail?: string;
  service?: string;
  message?: string;
}
