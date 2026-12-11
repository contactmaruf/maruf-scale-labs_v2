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

const SERVICE_IMAGE_BY_SLUG: Record<string, string> = {
  'ai-solutions-automation': serviceAiAutomationImg,
  'digital-marketing-growth': serviceDigitalGrowthImg,
  'video-production-creative-content': serviceVideoCreativeImg,
  'website-design-development': serviceWebEngineeringImg,
  'software-as-a-service-saas': serviceSaasPlatformImg,
  'brand-design': serviceBrandDesignImg,
};

const OFFERING_IMAGE_BY_ID: Record<string, string> = {
  // AI Solutions & Automation
  'ai-workflow-automation': serviceAiAutomationImg,
  'ai-batch-image-creation': serviceBrandDesignImg,
  'ai-commercial-videos-ugc': socialMarketingImg,
  'ai-chatbots': aiWorkflowImg,

  // Digital Marketing & Growth
  'mkt-meta-ads': socialMarketingImg,
  'mkt-google-ads': landingPageImg,
  'mkt-chatgpt-ads': aiWorkflowImg,
  'mkt-ga4-server-tracking': serviceDigitalGrowthImg,

  // Video Production & Creative Content
  'video-motion-graphics': motionGraphicsImg,
  'video-brand-explainer': serviceVideoCreativeImg,
  'video-short-form': beverageCampaignImg,

  // Website Design & Development
  'web-portfolio-website': websiteRedesignImg,
  'web-ecommerce-website': landingPageImg,
  'web-company-website': serviceWebEngineeringImg,
  'web-uiux-figma': motionGraphicsImg,
  'web-to-app-conversion': serviceSaasPlatformImg,

  // SaaS
  'saas-school-management': serviceSaasPlatformImg,
  'saas-doctors-chamber': websiteRedesignImg,
  'saas-guest-house': landingPageImg,
  'saas-restaurant-management': beverageCampaignImg,
  'saas-inventory-management': serviceDigitalGrowthImg,

  // Brand Design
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

function matchImageByKeywords(text: string): string | null {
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

export function getFallbackServiceImage(service: Pick<SkillServiceItem, 'id' | 'slug' | 'title' | 'icon'>): string {
  const slug = getServiceSlug(service);
  if (SERVICE_IMAGE_BY_SLUG[slug]) {
    return SERVICE_IMAGE_BY_SLUG[slug];
  }
  const keywordMatch = matchImageByKeywords(`${slug} ${service.title}`);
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
  const keywordMatch = matchImageByKeywords(`${offering.id} ${offering.title}`);
  if (keywordMatch) {
    return keywordMatch;
  }
  if (parentService) {
    return getFallbackServiceImage(parentService);
  }
  return serviceAiAutomationImg;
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
