import { ProjectItem, SkillServiceItem, SiteProfile, SeoSettings, TrackingSettings } from '../types';
import aiWorkflowImg from '../assets/images/ai_workflow_concept_1792303614823.jpg';
import beverageCampaignImg from '../assets/images/beverage_campaign_1792303615917.jpg';
import websiteRedesignImg from '../assets/images/website_redesign_1792303615661.jpg';
import socialMarketingImg from '../assets/images/social_marketing_campaign_1792303631709.jpg';
import motionGraphicsImg from '../assets/images/motion_graphics_brand_1792303615246.jpg';
import landingPageImg from '../assets/images/landing_page_concept_1792303631830.jpg';

export const BUNDLED_PROJECT_IMAGES: Record<string, string> = {
  'proj-1': aiWorkflowImg,
  'proj-2': beverageCampaignImg,
  'proj-3': websiteRedesignImg,
  'proj-4': socialMarketingImg,
  'proj-5': motionGraphicsImg,
  'proj-6': landingPageImg,
};

export function resolveProjectImage(project: ProjectItem): string {
  if (project.image && project.image.trim().length > 0) {
    return project.image;
  }
  if (project.imageKey && BUNDLED_PROJECT_IMAGES[project.imageKey]) {
    return BUNDLED_PROJECT_IMAGES[project.imageKey];
  }
  if (BUNDLED_PROJECT_IMAGES[project.id]) {
    return BUNDLED_PROJECT_IMAGES[project.id];
  }
  return aiWorkflowImg;
}

export const PORTFOLIO_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-1',
    title: 'AI-Powered Workflow Concept',
    category: 'AI & Automation',
    typeLabel: 'Concept Project',
    shortDesc: 'Automated data categorization and client triage pipeline built with custom LLM connectors.',
    fullDesc: 'A demonstration architecture designed for high-volume enterprise operations. It integrates LLM-based parsing with internal ERP hooks to triage inbound client tickets, generate draft summaries, and route high-priority accounts autonomously.',
    deliverables: ['Custom LLM Prompt Pipelines', 'Automated Triage Logic', 'Audit Trail Dashboard', 'API Webhook Architecture'],
    tools: ['OpenAI API', 'Python', 'FastAPI', 'Redis', 'React'],
    image: aiWorkflowImg,
    imageKey: 'proj-1',
    imageAlt: 'AI-Powered Workflow Concept architecture preview',
    featured: true,
  },
  {
    id: 'proj-2',
    title: 'Premium Beverage Advertising Campaign',
    category: 'Marketing',
    typeLabel: 'Demo Project',
    shortDesc: 'Multi-channel acquisition concept pairing high-contrast studio imagery with targeted search keywords.',
    fullDesc: 'A comprehensive growth campaign concept created for direct-to-consumer luxury beverage branding. Combines precise demographic positioning, targeted visual storytelling, and retargeting workflows designed for sustained engagement.',
    deliverables: ['Creative Ad Variations', 'Audience Segmentation Model', 'High-Converting Landing Pages', 'Attribution Matrix'],
    tools: ['Meta Ads Manager', 'Google Ads', 'Figma', 'Google Analytics 4'],
    image: beverageCampaignImg,
    imageKey: 'proj-2',
    imageAlt: 'Premium Beverage Advertising Campaign creative showcase',
    featured: false,
  },
  {
    id: 'proj-3',
    title: 'Corporate Website Redesign',
    category: 'Web Design',
    typeLabel: 'Demo Project',
    shortDesc: 'High-speed corporate platform with minimalist typography, white-space balance, and top performance metrics.',
    fullDesc: 'A flagship corporate web presence architecture developed to showcase engineering excellence. Designed using a strict white aesthetic with red highlights, complete responsive adaptation, and semantic accessibility standards.',
    deliverables: ['Responsive Web Portal', 'Design System Library', 'Interactive Component Specs', 'Accessibility Compliance'],
    tools: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'Figma'],
    image: websiteRedesignImg,
    imageKey: 'proj-3',
    imageAlt: 'Corporate Website Redesign user interface layout',
    featured: true,
  },
  {
    id: 'proj-4',
    title: 'Social Media Marketing Campaign',
    category: 'Marketing',
    typeLabel: 'Concept Project',
    shortDesc: 'Omnichannel content rollout strategy leveraging interactive short-form video sequences.',
    fullDesc: 'An integrated social distribution model engineered to expand organic brand reach across LinkedIn, Instagram, and YouTube. Includes content pillars, scheduling frameworks, and iterative engagement tracking mechanisms.',
    deliverables: ['30-Day Content Roadmap', 'Platform-Specific Formats', 'Video Motion Hooks', 'Audience Retargeting Setup'],
    tools: ['Adobe Premiere', 'Canva Pro', 'Sprout Social', 'CapCut'],
    image: socialMarketingImg,
    imageKey: 'proj-4',
    imageAlt: 'Social Media Marketing Campaign content production visual',
    featured: false,
  },
  {
    id: 'proj-5',
    title: 'Motion Graphics Brand Explainer',
    category: 'Video & Motion Graphics',
    typeLabel: 'Concept Project',
    shortDesc: 'Kinetic typography and 3D ribbon animation introducing complex technical infrastructure in 60 seconds.',
    fullDesc: 'A dynamic visual narrative crafted to demystify cloud infrastructure for non-technical executive buyers. Utilizes smooth kinetic vectors, custom sound design, and on-brand red visual cues.',
    deliverables: ['60s Master Commercial Spot', '15s Social Cutdowns', 'Custom Vector Illustrations', 'Voiceover Master Track'],
    tools: ['After Effects', 'Illustrator', 'Cinema 4D', 'Audition'],
    image: motionGraphicsImg,
    imageKey: 'proj-5',
    imageAlt: 'Motion Graphics Brand Explainer frame design',
    featured: true,
  },
  {
    id: 'proj-6',
    title: 'High-Converting Landing Page Concept',
    category: 'Web Design',
    typeLabel: 'Demo Project',
    shortDesc: 'Optimized conversion funnel engineered with interactive product calculators and zero layout shifts.',
    fullDesc: 'An interactive conversion page prototype created to turn cold traffic into sales-qualified meetings. Incorporates responsive pricing comparisons, FAQ accordions, and frictionless lead capture forms.',
    deliverables: ['Funnel Architecture', 'A/B Testing Variants', 'Interactive ROI Estimator', 'Lead Capture Endpoints'],
    tools: ['React', 'Tailwind CSS', 'HTML5', 'PostCSS'],
    image: landingPageImg,
    imageKey: 'proj-6',
    imageAlt: 'High-Converting Landing Page Concept wireframe and UI',
    featured: false,
  },
];

export const DEFAULT_SKILLS_LIST: SkillServiceItem[] = [
  {
    id: 'svc-1',
    slug: 'ai-solutions-automation',
    title: 'AI Solutions & Automation',
    shortDesc: 'Streamline operations, automate repetitive workflows, and leverage smart model integration to scale output without increasing headcount.',
    fullDesc: 'We empower organizations to incorporate modern artificial intelligence into their day-to-day operations, eliminating manual friction points and maximizing knowledge worker productivity.',
    deliverables: [
      'AI workflow automation to eliminate repetitive operational tasks',
      'AI-assisted business processes tailored to your specific tools',
      'Intelligent productivity solutions and custom knowledge retrieval',
      'AI content workflows for accelerated media generation',
      'Business process optimization and AI readiness assessments',
    ],
    skills: ['LLM Pipelines', 'API Webhooks', 'Process Automation', 'RAG Knowledge Bases'],
    icon: 'sparkles',
  },
  {
    id: 'svc-2',
    slug: 'digital-marketing-growth',
    title: 'Digital Marketing & Growth',
    shortDesc: 'Search engine visibility, targeted social media distribution, and data-backed creative testing to acquire qualified customer pipelines.',
    fullDesc: 'Data-guided multi-channel campaigns designed to amplify organic reach and systematically attract prospects ready to engage with your products and services.',
    deliverables: [
      'Search engine optimization (SEO) architecture and organic authority building',
      'Social media marketing with continuous demographic audience targeting',
      'Content strategy focused on industry thought leadership',
      'Campaign creative development and iterative A/B testing',
      'Performance-focused marketing support and attribution insights',
    ],
    skills: ['Technical SEO', 'Meta & Google Ads', 'Content Strategy', 'Conversion Analytics'],
    icon: 'trending',
  },
  {
    id: 'svc-3',
    slug: 'video-production-creative-content',
    title: 'Video Production & Creative Content',
    shortDesc: 'High-converting motion graphics, promotional spots, and creative assets designed to capture audience attention in crowded digital spaces.',
    fullDesc: 'Compelling motion design and branded video assets crafted to communicate complex corporate value propositions with clarity and emotional resonance.',
    deliverables: [
      'AI-assisted video production and prompt-engineered visual generation',
      'Promotional and advertising videos optimized for conversions',
      'Motion graphics, title sequences, and graphic explanations',
      'Social media video content optimized for vertical feeds',
      'Creative campaign asset libraries for marketing teams',
    ],
    skills: ['Motion Graphics', 'Brand Explainers', 'Short-Form Video', 'Creative Direction'],
    icon: 'video',
  },
  {
    id: 'svc-4',
    slug: 'website-design-development',
    title: 'Website Design & Development',
    shortDesc: 'Fast, ultra-responsive corporate websites and landing pages engineered for intuitive user experiences, accessibility, and high conversion.',
    fullDesc: 'Clean-coded, accessible, lightning-fast web presences built on modern stacks that turn visitors into long-term commercial relationships.',
    deliverables: [
      'Corporate website design with clean typography and whitespace systems',
      'Responsive website development adapted to mobile, tablet, and desktop',
      'High-conversion landing pages engineered for specific marketing funnels',
      'UI/UX design prototypes with validated user journeys',
      'Website usability and performance improvements for rapid page loads',
    ],
    skills: ['React & TypeScript', 'Tailwind CSS', 'UI/UX Systems', 'Core Web Vitals'],
    icon: 'code',
  },
  {
    id: 'svc-5',
    slug: 'software-as-a-service-saas',
    title: 'Software as a Service (SaaS)',
    shortDesc: 'End-to-end SaaS product engineering—multi-tenant architecture, authentication, subscription billing, and customer dashboards built to scale.',
    fullDesc: 'We design and engineer production-grade Software as a Service platforms built for recurring revenue, reliability, and rapid product iteration. From MVP architecture to multi-tenant enterprise platforms, we handle cloud infrastructure, billing, APIs, and UX seamlessly.',
    deliverables: [
      'Multi-tenant SaaS architecture and relational database modeling',
      'Role-based authentication, team workspaces, and access permissions',
      'Subscription billing integration, tiered plans, and customer portals',
      'Interactive analytics dashboards and real-time operational workflows',
      'REST API engineering, webhook pipelines, and automated cloud deployment',
    ],
    skills: ['Multi-Tenant SaaS', 'Subscription Billing', 'Full-Stack Engineering', 'API Architecture'],
    icon: 'saas',
  },
  {
    id: 'svc-6',
    slug: 'brand-design',
    title: 'Brand Design',
    shortDesc: 'Cohesive visual identity systems, logo marks, typography, and brand guidelines that give ambitious businesses unmistakable presence.',
    fullDesc: 'Memorable brands create instant clarity and trust across every customer touchpoint. We craft complete visual identity systems—logo architecture, color palettes, typography hierarchies, and living brand guidelines—designed for web, product, and campaigns.',
    deliverables: [
      'Logo mark, wordmark, and responsive icon variations for digital & print',
      'Strategic color system, typographic scale, and layout proportions',
      'Comprehensive brand guidelines documentation and asset kits',
      'UI design system tokens and reusable component styling foundations',
      'Social media templates, pitch deck themes, and marketing collateral',
    ],
    skills: ['Visual Identity', 'Logo & Wordmark', 'Brand Guidelines', 'Design Systems'],
    icon: 'palette',
  },
];

export const DEFAULT_PROFILE_DATA: SiteProfile = {
  brandName: 'Maruf Scale Labs',
  name: 'Maruf',
  headline: 'Scale Smarter. Grow Faster.',
  subheadline:
    'Maruf Scale Labs helps ambitious businesses unlock growth through AI-powered solutions, digital marketing, creative content, and scalable digital experiences.',
  bio: 'Maruf Scale Labs brings together creative thinking, modern technology, and strategic execution to help businesses strengthen their digital presence and scale with confidence.',
  mission:
    'To empower businesses with innovative digital solutions that make growth more accessible, efficient, and sustainable.',
  vision:
    'To become a trusted partner for ambitious businesses seeking meaningful growth through technology and creativity.',
  profileImage: '',
  email: 'contact.maruf26@gmail.com',
  phone: '+8801612750504',
  location: 'Kajla, Rajshahi, Bangladesh',
  operatingHours: '24/7 • 365 Days • Average response time 2hr',
  socialLinks: {
    linkedin: 'https://www.linkedin.com',
    facebook: '',
    github: 'https://github.com',
    twitter: 'https://x.com',
    youtube: 'https://www.youtube.com',
    instagram: 'https://www.instagram.com',
  },
};

export const DEFAULT_SEO_SETTINGS: SeoSettings = {
  metaTitle: 'Maruf Scale Labs — AI, Digital Marketing & Web Engineering',
  metaDescription:
    'Maruf Scale Labs helps ambitious businesses scale faster with AI workflow automation, performance digital marketing, creative video production, and modern web engineering.',
  focusKeywords: [
    'AI Solutions & Automation',
    'Digital Marketing Agency',
    'Web Design & Development',
    'Video Production',
    'Maruf Scale Labs',
  ],
  ogTitle: 'Maruf Scale Labs — Scale Smarter. Grow Faster.',
  ogDescription:
    'AI-powered digital growth, performance marketing, motion creative, and scalable web experiences engineered for high-growth teams.',
  ogImage: '',
  canonicalUrl: '',
  robotsIndex: true,
  robotsFollow: true,
};

export const DEFAULT_TRACKING_SETTINGS: TrackingSettings = {
  gtmEnabled: false,
  gtmId: '',
  ga4Enabled: false,
  ga4Id: '',
  metaPixelEnabled: false,
  metaPixelId: '',
  gscVerification: '',
  bingVerification: '',
  customHeadEnabled: false,
  customHeadScripts: '',
  customBodyEnabled: false,
  customBodyScripts: '',
};

export const FEATURED_PROJECTS: ProjectItem[] = [
  PORTFOLIO_PROJECTS[0],
  PORTFOLIO_PROJECTS[2],
  PORTFOLIO_PROJECTS[4],
];
