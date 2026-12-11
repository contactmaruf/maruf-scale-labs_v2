import { ServiceOfferingItem, SkillServiceItem } from '../types';
import { getServiceSlug } from './serviceSlug';

import serviceAiAutomationImg from '../assets/images/service_ai_automation_1797003008686.jpg';
import serviceDigitalGrowthImg from '../assets/images/service_digital_growth_1797003007691.jpg';
import serviceVideoCreativeImg from '../assets/images/service_video_creative_1797003010123.jpg';
import serviceWebEngineeringImg from '../assets/images/service_web_engineering_1797003009304.jpg';
import serviceSaasPlatformImg from '../assets/images/service_saas_platform_1797003009358.jpg';
import serviceBrandDesignImg from '../assets/images/service_brand_design_1797003009735.jpg';

import aiWorkflowImg from '../assets/images/ai_workflow_concept_1792303614823.jpg';
import beverageCampaignImg from '../assets/images/beverage_campaign_1792303615917.jpg';
import websiteRedesignImg from '../assets/images/website_redesign_1792303615661.jpg';
import socialMarketingImg from '../assets/images/social_marketing_campaign_1792303631709.jpg';
import motionGraphicsImg from '../assets/images/motion_graphics_brand_1792303615246.jpg';
import landingPageImg from '../assets/images/landing_page_concept_1792303631830.jpg';

const unsplashUrl = (photoId: string): string =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=900&q=80`;

/**
 * 6 Main Services — each mapped to a strictly unique, topic-matched image URL.
 */
export const SERVICE_IMAGE_BY_SLUG: Record<string, string> = {
  'ai-solutions-automation': unsplashUrl('photo-1485827404703-89b55fcc595e'),
  'digital-marketing-growth': unsplashUrl('photo-1460925895917-afdab827c52f'),
  'video-production-creative-content': unsplashUrl('photo-1485846234645-a62644f84728'),
  'website-design-development': unsplashUrl('photo-1498050108023-c5249f4df085'),
  'software-as-a-service-saas': unsplashUrl('photo-1556155092-490a1ba16284'),
  'brand-design': unsplashUrl('photo-1558655146-d09347e92766'),
};

/**
 * 25 Sub-Services — each mapped to a strictly unique, topic-matched image URL
 * with zero overlap across main services or sibling sub-service cards.
 */
export const OFFERING_IMAGE_BY_ID: Record<string, string> = {
  // AI Solutions & Automation
  'ai-workflow-automation': unsplashUrl('photo-1518770660439-4636190af475'),
  'ai-batch-image-creation': unsplashUrl('photo-1505740420928-5e560c06d30e'),
  'ai-commercial-videos-ugc': unsplashUrl('photo-1516035069371-29a1b244cc32'),
  'ai-chatbots': unsplashUrl('photo-1673407456341-8bddce1157eb'),

  // Digital Marketing & Growth
  'mkt-meta-ads': unsplashUrl('photo-1483985988355-763728e1935b'),
  'mkt-google-ads': unsplashUrl('photo-1504868584819-f8e8b4b6d7e3'),
  'mkt-chatgpt-ads': unsplashUrl('photo-1715490187538-30a365fa05bd'),
  'mkt-ga4-server-tracking': unsplashUrl('photo-1551288049-bebda4e38f71'),

  // Video Production & Creative Content
  'video-motion-graphics': unsplashUrl('photo-1618005182384-a83a8bd57fbe'),
  'video-brand-explainer': unsplashUrl('photo-1574717024653-61fd2cf4d44d'),
  'video-short-form': unsplashUrl('photo-1553532435-93d532a45f15'),

  // Website Design & Development
  'web-portfolio-website': unsplashUrl('photo-1542744094-24638eff58bb'),
  'web-ecommerce-website': unsplashUrl('photo-1607082348824-0a96f2a4b9da'),
  'web-company-website': unsplashUrl('photo-1497366216548-37526070297c'),
  'web-uiux-figma': unsplashUrl('photo-1581291518633-83b4ebd1d83e'),
  'web-to-app-conversion': unsplashUrl('photo-1551650975-87deedd944c3'),

  // Software as a Service (SaaS)
  'saas-school-management': unsplashUrl('photo-1580582932707-520aed937b7b'),
  'saas-doctors-chamber': unsplashUrl('photo-1519494140681-8b17d830a3e9'),
  'saas-guest-house': unsplashUrl('photo-1566073771259-6a8506099945'),
  'saas-restaurant-management': unsplashUrl('photo-1556742393-d75f468bfcb0'),
  'saas-inventory-management': unsplashUrl('photo-1586528116311-ad8dd3c8310d'),

  // Brand Design
  'brand-logo-design': unsplashUrl('photo-1523275335684-37898b6baf30'),
  'brand-banner-poster-flyer': unsplashUrl('photo-1579783900882-c0d3dad7b119'),
  'brand-image-to-vector': unsplashUrl('photo-1632900112366-ce054a609422'),
  'brand-identity-design': unsplashUrl('photo-1522335789203-aabd1fc54bc9'),
};

/**
 * Reserve unique pool for any newly created custom services or sub-services
 * added via /admin without an uploaded Supabase Storage image.
 */
const EXTRA_DYNAMIC_UNSPLASH_POOL: string[] = [
  unsplashUrl('photo-1686061594225-3e92c0cd51b0'),
  unsplashUrl('photo-1689182339141-ce4448e34bd7'),
  unsplashUrl('photo-1556740714-a8395b3bf30f'),
  unsplashUrl('photo-1531482615713-2afd69097998'),
  unsplashUrl('photo-1578632767115-351597cf2477'),
];

const LOCAL_SERVICE_STUDIO_BY_SLUG: Record<string, string> = {
  'ai-solutions-automation': serviceAiAutomationImg,
  'digital-marketing-growth': serviceDigitalGrowthImg,
  'video-production-creative-content': serviceVideoCreativeImg,
  'website-design-development': serviceWebEngineeringImg,
  'software-as-a-service-saas': serviceSaasPlatformImg,
  'brand-design': serviceBrandDesignImg,
};

const LOCAL_OFFERING_STUDIO_BY_ID: Record<string, string> = {
  'ai-workflow-automation': serviceAiAutomationImg,
  'ai-batch-image-creation': serviceBrandDesignImg,
  'ai-commercial-videos-ugc': socialMarketingImg,
  'ai-chatbots': aiWorkflowImg,
  'mkt-meta-ads': socialMarketingImg,
  'mkt-google-ads': landingPageImg,
  'mkt-chatgpt-ads': aiWorkflowImg,
  'mkt-ga4-server-tracking': serviceDigitalGrowthImg,
  'video-motion-graphics': motionGraphicsImg,
  'video-brand-explainer': serviceVideoCreativeImg,
  'video-short-form': beverageCampaignImg,
  'web-portfolio-website': websiteRedesignImg,
  'web-ecommerce-website': landingPageImg,
  'web-company-website': serviceWebEngineeringImg,
  'web-uiux-figma': motionGraphicsImg,
  'web-to-app-conversion': serviceSaasPlatformImg,
  'saas-school-management': serviceSaasPlatformImg,
  'saas-doctors-chamber': websiteRedesignImg,
  'saas-guest-house': landingPageImg,
  'saas-restaurant-management': beverageCampaignImg,
  'saas-inventory-management': serviceDigitalGrowthImg,
  'brand-logo-design': serviceBrandDesignImg,
  'brand-banner-poster-flyer': beverageCampaignImg,
  'brand-image-to-vector': motionGraphicsImg,
  'brand-identity-design': serviceBrandDesignImg,
};

function isUsableUrl(raw?: string): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  );
}

function stableHashIndex(key: string, length: number): number {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return length > 0 ? hash % length : 0;
}

function matchLocalStudioByKeywords(text: string): string | null {
  const lower = text.toLowerCase();
  if (/(meta\s*ads|facebook|instagram|social|ugc)/.test(lower)) return socialMarketingImg;
  if (/(google\s*ads|ppc|landing|funnel|conversion|ecommerce|e-commerce|shop)/.test(lower)) {
    return landingPageImg;
  }
  if (/(analytics|ga4|seo|tracking|marketing|growth|roas)/.test(lower)) return serviceDigitalGrowthImg;
  if (/(chatbot|bot|rag|llm|agent|n8n|zapier|no-code|automation|workflow|ai)/.test(lower)) {
    return serviceAiAutomationImg;
  }
  if (/(motion|kinetic|reel|short-form|explainer|video|commercial|production)/.test(lower)) {
    return serviceVideoCreativeImg;
  }
  if (/(saas|software|platform|inventory|school|chamber|restaurant|guest\s*house|portal|app)/.test(lower)) {
    return serviceSaasPlatformImg;
  }
  if (/(brand|logo|vector|poster|flyer|banner|identity|design\s*system)/.test(lower)) {
    return serviceBrandDesignImg;
  }
  if (/(web|website|frontend|figma|ui\/ux|react)/.test(lower)) {
    return serviceWebEngineeringImg;
  }
  return null;
}

export function getLocalStudioFallbackServiceImage(
  service: Pick<SkillServiceItem, 'id' | 'slug' | 'title' | 'icon'>
): string {
  const slug = getServiceSlug(service);
  if (LOCAL_SERVICE_STUDIO_BY_SLUG[slug]) {
    return LOCAL_SERVICE_STUDIO_BY_SLUG[slug];
  }
  const keywordMatch = matchLocalStudioByKeywords(`${slug} ${service.title}`);
  if (keywordMatch) return keywordMatch;

  switch (service.icon) {
    case 'sparkles':
      return serviceAiAutomationImg;
    case 'trending':
      return serviceDigitalGrowthImg;
    case 'video':
      return serviceVideoCreativeImg;
    case 'code':
      return serviceWebEngineeringImg;
    case 'saas':
      return serviceSaasPlatformImg;
    case 'palette':
      return serviceBrandDesignImg;
    default:
      return serviceAiAutomationImg;
  }
}

export function getLocalStudioFallbackOfferingImage(
  offering: Pick<ServiceOfferingItem, 'id' | 'title'>,
  parentService?: Pick<SkillServiceItem, 'id' | 'slug' | 'title' | 'icon'>
): string {
  if (LOCAL_OFFERING_STUDIO_BY_ID[offering.id]) {
    return LOCAL_OFFERING_STUDIO_BY_ID[offering.id];
  }
  const keywordMatch = matchLocalStudioByKeywords(`${offering.id} ${offering.title}`);
  if (keywordMatch) {
    return keywordMatch;
  }
  if (parentService) {
    return getLocalStudioFallbackServiceImage(parentService);
  }
  return serviceAiAutomationImg;
}

export function getFallbackServiceImage(
  service: Pick<SkillServiceItem, 'id' | 'slug' | 'title' | 'icon'>
): string {
  const slug = getServiceSlug(service);
  if (SERVICE_IMAGE_BY_SLUG[slug]) {
    return SERVICE_IMAGE_BY_SLUG[slug];
  }
  return EXTRA_DYNAMIC_UNSPLASH_POOL[
    stableHashIndex(`${slug}:${service.id}:${service.title}`, EXTRA_DYNAMIC_UNSPLASH_POOL.length)
  ];
}

export function resolveServiceImage(service: SkillServiceItem): string {
  if (isUsableUrl(service.imageUrl)) {
    return service.imageUrl.trim();
  }
  return getFallbackServiceImage(service);
}

export function getFallbackOfferingImage(
  offering: Pick<ServiceOfferingItem, 'id' | 'title'>,
  parentService?: Pick<SkillServiceItem, 'id' | 'slug' | 'title' | 'icon'>
): string {
  if (OFFERING_IMAGE_BY_ID[offering.id]) {
    return OFFERING_IMAGE_BY_ID[offering.id];
  }
  const key = `${offering.id}:${offering.title}:${parentService?.id ?? ''}`;
  return EXTRA_DYNAMIC_UNSPLASH_POOL[stableHashIndex(key, EXTRA_DYNAMIC_UNSPLASH_POOL.length)];
}

export function resolveOfferingImage(
  offering: ServiceOfferingItem,
  parentService?: SkillServiceItem
): string {
  if (isUsableUrl(offering.imageUrl)) {
    return offering.imageUrl.trim();
  }
  return getFallbackOfferingImage(offering, parentService);
}
