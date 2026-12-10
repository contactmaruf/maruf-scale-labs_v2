import {
  BlogPost,
  BuiltInPagesContent,
  PageRoute,
  ProjectItem,
  ServiceSubPageDetail,
  SiteProfile,
  SkillServiceItem,
} from '../types';
import { BLOG_POSTS } from './blogPosts';
import { DEFAULT_PROFILE_DATA, DEFAULT_SKILLS_LIST, PORTFOLIO_PROJECTS } from './projects';
import { getServiceSlug } from '../utils/serviceSlug';
import { getServiceSubPageDetail, ServiceOfferingItem } from './servicePageDetails';

export interface WebsiteChatResponse {
  reply: string;
  ctaLabel: string;
  ctaPage: PageRoute;
  ctaService?: string;
  serviceSlug?: string;
  whatsappNumber?: string;
}

export interface ChatContextPayload {
  profile?: SiteProfile;
  projects?: ProjectItem[];
  skills?: SkillServiceItem[];
  blogs?: BlogPost[];
  pagesContent?: BuiltInPagesContent;
}

export const CHAT_QUICK_PROMPTS: string[] = [
  'What services & pricing do you offer?',
  'Tell me about AI Solutions & Automation',
  'Tell me about Digital Marketing & Growth',
  'Tell me about Video Production & Brand Design',
  'Tell me about SaaS & Website Development',
  'How can I book a service or contact you?',
];

const normalize = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9\s&+]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const scoreMatch = (query: string, keywords: string[], phrases: string[]): number => {
  let score = 0;

  for (const phrase of phrases) {
    const normPhrase = normalize(phrase);
    if (normPhrase && query.includes(normPhrase)) {
      score += 5;
    }
  }

  const tokens = query.split(' ');
  for (const rawKw of keywords) {
    const kw = normalize(rawKw);
    if (!kw) continue;
    if (kw.includes(' ')) {
      if (query.includes(kw)) score += 3;
    } else if (tokens.includes(kw)) {
      score += 2;
    } else if (tokens.some((t) => t.startsWith(kw) && kw.length >= 4)) {
      score += 1;
    }
  }

  return score;
};

const OFFERING_MATCH_HINTS: Record<string, { keywords: string[]; phrases: string[] }> = {
  // AI Solutions & Automation
  'ai-workflow-automation': {
    keywords: ['n8n', 'zapier', 'workflow', 'crm', 'webhook'],
    phrases: ['workflow automation', 'automate workflow', 'n8n zapier'],
  },
  'ai-batch-image-creation': {
    keywords: ['batch', 'photos', 'catalog', 'images'],
    phrases: ['batch image', 'batch image creation', 'product images', 'image creation'],
  },
  'ai-commercial-videos-ugc': {
    keywords: ['ugc', 'commercial'],
    phrases: ['ai commercial', 'commercial video', 'commercial videos', 'product ugc', 'ad creation', 'ai video'],
  },
  'ai-chatbots': {
    keywords: ['chatbot', 'chatbots', 'bot'],
    phrases: ['ai chatbot', 'ai chatbots', 'website chatbot', 'chat assistant'],
  },
  // Digital Marketing & Growth
  'mkt-meta-ads': {
    keywords: ['meta', 'facebook', 'instagram', 'fb', 'pixel', 'retargeting', 'roas'],
    phrases: ['meta ads', 'facebook ads', 'instagram ads', 'fb ads', 'meta pixel', 'lead generation funnel'],
  },
  'mkt-google-ads': {
    keywords: ['pmax', 'sem', 'adwords', 'ppc', 'search'],
    phrases: ['google ads', 'performance max', 'shopping ads', 'youtube ads', 'search ads', 'merchant center'],
  },
  'mkt-chatgpt-ads': {
    keywords: ['chatgpt'],
    phrases: ['chatgpt ads', 'chatgpt ad', 'ai search ads'],
  },
  'mkt-ga4-server-tracking': {
    keywords: ['ga4', 'gtm', 'capi', 'stape', 'analytics', 'tracking', 'attribution', 'deduplication'],
    phrases: ['google analytics 4', 'server side tracking', 'conversion tracking', 'tag manager', 'conversions api', 'consent mode'],
  },
  // Video Production & Creative Content
  'video-motion-graphics': {
    keywords: ['kinetic', 'infographics', 'sting', 'stings'],
    phrases: ['motion graphics', 'kinetic typography', 'logo animation', 'animated ui'],
  },
  'video-brand-explainer': {
    keywords: ['explainer', 'storyboard', 'voiceover'],
    phrases: ['brand explainer', 'explainer video', 'product explainer'],
  },
  'video-short-form': {
    keywords: ['reels', 'tiktok', 'shorts', 'vertical'],
    phrases: ['short form video', 'short form', 'instagram reels', 'youtube shorts'],
  },
  // Website Design & Development
  'web-portfolio-website': {
    keywords: ['portfolio'],
    phrases: ['portfolio website', 'personal website', 'agency portfolio'],
  },
  'web-ecommerce-website': {
    keywords: ['ecommerce', 'store', 'shop', 'checkout', 'cart', 'storefront'],
    phrases: ['e commerce website', 'ecommerce website', 'online store', 'shopping cart'],
  },
  'web-company-website': {
    keywords: ['corporate', 'company'],
    phrases: ['company website', 'corporate website', 'business website'],
  },
  'web-uiux-figma': {
    keywords: ['figma', 'wireframe', 'wireframes', 'prototype', 'ui', 'ux'],
    phrases: ['ui ux design', 'figma design', 'ui ux', 'design using figma'],
  },
  'web-to-app-conversion': {
    keywords: ['pwa', 'apk', 'ios', 'android'],
    phrases: ['website to app', 'app to website', 'convert website', 'vice versa'],
  },
  // Software as a Service (SaaS)
  'saas-school-management': {
    keywords: ['school', 'student', 'students', 'attendance', 'tuition', 'exam', 'principal'],
    phrases: ['school management', 'school software', 'school solution'],
  },
  'saas-doctors-chamber': {
    keywords: ['doctor', 'doctors', 'clinic', 'patient', 'patients', 'chamber', 'prescription', 'serial'],
    phrases: ['doctors chamber', 'doctor chamber', 'clinic management', 'chamber solution'],
  },
  'saas-guest-house': {
    keywords: ['guest', 'hospitality', 'hotel', 'room', 'housekeeping', 'occupancy'],
    phrases: ['guest house', 'guest house management', 'room booking'],
  },
  'saas-restaurant-management': {
    keywords: ['restaurant', 'pos', 'kds', 'kot', 'kitchen', 'menu', 'dine'],
    phrases: ['restaurant management', 'qr menu', 'kitchen display', 'restaurant pos'],
  },
  'saas-inventory-management': {
    keywords: ['inventory', 'stock', 'sku', 'warehouse', 'supplier', 'cogs'],
    phrases: ['inventory management', 'stock tracking', 'inventory solution'],
  },
  // Brand Design
  'brand-logo-design': {
    keywords: ['logo', 'wordmark', 'monogram', 'favicon'],
    phrases: ['logo design', 'custom logo', 'brand mark'],
  },
  'brand-banner-poster-flyer': {
    keywords: ['banner', 'banners', 'poster', 'posters', 'flyer', 'flyers', 'cmyk'],
    phrases: ['banner design', 'poster design', 'flyer design', 'banner poster and flyer'],
  },
  'brand-image-to-vector': {
    keywords: ['vector', 'vectorize', 'bezier', 'svg', 'eps', 'raster', 'tracing'],
    phrases: ['image to vector', 'vector file', 'convert to vector'],
  },
  'brand-identity-design': {
    keywords: ['identity', 'guidelines', 'stationery'],
    phrases: ['brand identity', 'brand guidelines', 'visual identity', 'brand identity design'],
  },
};

function formatOfferingReply(
  offering: ServiceOfferingItem,
  parentService: SkillServiceItem,
  whatsappNumber: string
): WebsiteChatResponse {
  const slug = getServiceSlug(parentService);
  const includedSummary =
    offering.includedServices && offering.includedServices.length > 0
      ? ` Includes: ${offering.includedServices.slice(0, 4).join('; ')}.`
      : '';
  const noteSuffix = offering.priceNote ? ` ${offering.priceNote}` : '';

  return {
    reply: `${offering.title} (${parentService.title}) — Price: ${offering.priceRange}.\n\n${offering.briefDesc}${includedSummary}${noteSuffix}\n\nOpen the ${parentService.title} page and click "Let's Do It" to submit your target price and brief, or message us on WhatsApp at ${whatsappNumber}.`,
    ctaLabel: `Quote for ${offering.title}`,
    ctaPage: 'contact',
    ctaService: offering.title,
    serviceSlug: slug,
    whatsappNumber,
  };
}

function formatServiceWithOfferingsReply(
  svc: SkillServiceItem,
  whatsappNumber: string,
  serviceDetailsMap?: Record<string, ServiceSubPageDetail>
): WebsiteChatResponse {
  const slug = getServiceSlug(svc);
  const detail = getServiceSubPageDetail(svc, serviceDetailsMap);
  const offerings = detail.offerings || [];

  if (offerings.length > 0) {
    const offeringLines = offerings
      .map((item) => `• ${item.title} (${item.priceRange})`)
      .join('\n');
    const sharedNote = offerings.find((item) => item.priceNote)?.priceNote;
    const noteLine = sharedNote ? `\n\n${sharedNote}` : '';

    return {
      reply: `${svc.title}: ${svc.fullDesc || svc.shortDesc}\n\nAvailable packages:\n${offeringLines}${noteLine}\n\nOn the dedicated ${svc.title} page, you can click "Let's Do It" under any package to propose your price or request a custom quote. WhatsApp: ${whatsappNumber}.`,
      ctaLabel: `Discuss ${svc.title}`,
      ctaPage: 'contact',
      ctaService: svc.title,
      serviceSlug: slug,
      whatsappNumber,
    };
  }

  const deliverablesSummary = svc.deliverables.slice(0, 4).join(', ');
  return {
    reply: `${svc.title}: ${svc.fullDesc || svc.shortDesc}${
      deliverablesSummary ? ` Key deliverables include ${deliverablesSummary}.` : ''
    } Message us on WhatsApp at ${whatsappNumber} to discuss this service or pricing.`,
    ctaLabel: `Discuss ${svc.title}`,
    ctaPage: 'contact',
    ctaService: svc.title,
    serviceSlug: slug,
    whatsappNumber,
  };
}

export function getWebsiteChatResponse(
  rawQuery: string,
  ctx: ChatContextPayload = {}
): WebsiteChatResponse {
  const profile = ctx.profile || DEFAULT_PROFILE_DATA;
  const projects = ctx.projects && ctx.projects.length > 0 ? ctx.projects : PORTFOLIO_PROJECTS;
  const skills = ctx.skills && ctx.skills.length > 0 ? ctx.skills : DEFAULT_SKILLS_LIST;
  const blogs = ctx.blogs && ctx.blogs.length > 0 ? ctx.blogs : BLOG_POSTS;
  const whatsappNumber = profile.phone || '+8801612750504';
  const query = normalize(rawQuery);

  if (!query) {
    return {
      reply: `Please ask a question about ${profile.brandName}—such as our services, packaged pricing, 5-phase workflow, portfolio projects, blog guides, or contact details.`,
      ctaLabel: 'Explore Our Services',
      ctaPage: 'services',
    };
  }

  // 1. Check for specific sub-service offerings across all service pages first
  let bestOfferingMatch: {
    offering: ServiceOfferingItem;
    parentService: SkillServiceItem;
    score: number;
  } | null = null;

  for (const svc of skills) {
    const detail = getServiceSubPageDetail(svc, ctx.pagesContent?.serviceDetails);
    const offerings = detail.offerings || [];
    for (const offering of offerings) {
      const hint = OFFERING_MATCH_HINTS[offering.id] || { keywords: [], phrases: [] };
      const titlePhrase = normalize(offering.title);
      const offeringScore = scoreMatch(query, hint.keywords, [
        ...(titlePhrase ? [titlePhrase] : []),
        ...hint.phrases,
      ]);

      if (offeringScore > (bestOfferingMatch?.score || 0)) {
        bestOfferingMatch = { offering, parentService: svc, score: offeringScore };
      }
    }
  }

  if (bestOfferingMatch && bestOfferingMatch.score >= 3) {
    return formatOfferingReply(
      bestOfferingMatch.offering,
      bestOfferingMatch.parentService,
      whatsappNumber
    );
  }

  // 2. Check if query closely matches a dynamically configured service title/tags
  const matchedSkill = skills.find(
    (s) =>
      query.includes(normalize(s.title)) ||
      s.skills.some((tag) => tag.length >= 3 && query.includes(normalize(tag)))
  );

  if (matchedSkill) {
    return formatServiceWithOfferingsReply(
      matchedSkill,
      whatsappNumber,
      ctx.pagesContent?.serviceDetails
    );
  }

  // 3. Score top-level intents and service categories
  const serviceKeywords = [
    {
      id: 'greeting',
      keywords: ['hi', 'hello', 'hey', 'greetings', 'good morning', 'good afternoon', 'good evening'],
      phrases: ['hi there', 'hello there', 'who are you', 'what can you do'],
    },
    {
      id: 'ai-automation',
      keywords: ['ai', 'automation', 'automate', 'workflow', 'llm', 'productivity', 'readiness', 'triage', 'n8n', 'zapier', 'ugc', 'chatbot'],
      phrases: ['ai solutions', 'ai automation', 'solutions & automation', 'business process optimization', 'knowledge retrieval', 'ai content workflows'],
    },
    {
      id: 'digital-marketing',
      keywords: ['marketing', 'seo', 'growth', 'social', 'ads', 'advertising', 'campaign', 'funnel', 'attribution', 'organic', 'ga4', 'meta', 'chatgpt'],
      phrases: ['digital marketing', 'marketing & growth', 'search engine optimization', 'social media marketing', 'content strategy', 'a/b testing', 'server side tracking', 'conversion tracking'],
    },
    {
      id: 'video-creative',
      keywords: ['video', 'motion', 'graphics', 'creative', 'reels', 'shorts', 'promotional', 'explainer', 'animation', 'kinetic'],
      phrases: ['video production', 'creative content', 'motion graphics', 'social media video', 'brand explainer', 'short form video'],
    },
    {
      id: 'web-development',
      keywords: ['website', 'web', 'site', 'landing', 'ui', 'ux', 'prototype', 'redesign', 'responsive', 'speed', 'performance', 'develop', 'ecommerce', 'figma', 'portfolio'],
      phrases: ['website design', 'web development', 'design & development', 'landing page', 'corporate website', 'build a website', 'redesign our website', 'website to app'],
    },
    {
      id: 'saas',
      keywords: ['saas', 'software', 'subscription', 'billing', 'tenant', 'workspace', 'portal', 'dashboard', 'mvp', 'platform', 'school', 'doctor', 'chamber', 'guest', 'restaurant', 'inventory'],
      phrases: ['software as a service', 'multi-tenant', 'saas platform', 'saas product', 'subscription billing', 'school management', 'doctors chamber', 'guest house', 'restaurant management', 'inventory management'],
    },
    {
      id: 'brand-design',
      keywords: ['brand', 'branding', 'logo', 'wordmark', 'identity', 'guidelines', 'typography', 'palette', 'collateral', 'banner', 'poster', 'flyer', 'vector'],
      phrases: ['brand design', 'visual identity', 'brand guidelines', 'logo design', 'design system', 'image to vector', 'brand identity design'],
    },
    {
      id: 'all-services',
      keywords: ['service', 'services', 'offer', 'capabilities', 'solutions', 'pillars', 'custom', 'hybrid', 'package', 'packages'],
      phrases: ['what do you do', 'what services', 'your services', 'core pillars', 'combination of services', 'services & pricing', 'recent services'],
    },
    {
      id: 'pricing-general',
      keywords: ['price', 'pricing', 'cost', 'budget', 'quote', 'proposal', 'rates', 'fee', 'fees', 'charge', 'charges', 'expensive', 'cheap', 'estimate'],
      phrases: ['how much', 'what does it cost', 'request proposal', 'get a quote', 'estimated budget', 'price list', 'service pricing', 'lets do it'],
    },
    {
      id: 'workflow-process',
      keywords: ['process', 'workflow', 'steps', 'phases', 'methodology', 'discover', 'strategize', 'planning', 'production', 'review', 'delivery'],
      phrases: ['how do you work', 'project process', 'workflow timeline', 'how does it work', 'how you work'],
    },
    {
      id: 'about-values',
      keywords: ['about', 'company', 'mission', 'vision', 'values', 'who', 'maruf', 'principles', 'transparency', 'innovation', 'quality', 'collaboration'],
      phrases: ['who are you', 'about maruf', 'core values', 'our mission', 'our vision', 'why choose'],
    },
    {
      id: 'portfolio',
      keywords: ['portfolio', 'project', 'projects', 'work', 'examples', 'demo', 'concept', 'case', 'showcase', 'beverage'],
      phrases: ['concept project', 'demo project', 'past work', 'case studies', 'show me your work', 'featured projects'],
    },
    {
      id: 'blog',
      keywords: ['blog', 'article', 'articles', 'post', 'posts', 'guide', 'guides', 'read', 'checklist', 'tips'],
      phrases: ['blog post', 'read more', 'your blog', 'technical seo checklist', 'clean data', 'three seconds'],
    },
    {
      id: 'contact',
      keywords: ['contact', 'email', 'reach', 'hours', 'open', 'location', 'address', 'rajshahi', 'kajla', 'bangladesh', '24/7', '365', '2hr', 'talk', 'start', 'hire', 'inquiry', 'form', 'book'],
      phrases: ['get in touch', 'start a project', 'start your project', 'contact us', 'business hours', 'operating hours', 'response time', 'email address', 'where are you located', 'book a service'],
    },
  ];

  let bestId = '';
  let bestScore = 0;

  for (const topic of serviceKeywords) {
    const score = scoreMatch(query, topic.keywords, topic.phrases);
    if (score > bestScore) {
      bestScore = score;
      bestId = topic.id;
    }
  }

  if (bestScore >= 2) {
    switch (bestId) {
      case 'greeting':
        return {
          reply: `Hello! Welcome to ${profile.brandName}. I can answer questions using information from our website—including all ${skills.length} services & packaged pricing (AI Automation, Digital Marketing & Ads, Video Production, Web Development, SaaS Solutions, and Brand Design), our workflow, portfolio projects, blog guides, and contact details.`,
          ctaLabel: 'Explore Our Services',
          ctaPage: 'services',
        };
      case 'ai-automation':
      case 'digital-marketing':
      case 'video-creative':
      case 'web-development':
      case 'saas':
      case 'brand-design': {
        const matchRules: Record<string, { id: string; pattern: RegExp }> = {
          'ai-automation': { id: 'svc-1', pattern: /ai|automation/i },
          'digital-marketing': { id: 'svc-2', pattern: /marketing|seo|growth/i },
          'video-creative': { id: 'svc-3', pattern: /video|motion|creative/i },
          'web-development': { id: 'svc-4', pattern: /website|web design/i },
          saas: { id: 'svc-5', pattern: /saas|software as a service/i },
          'brand-design': { id: 'svc-6', pattern: /brand/i },
        };
        const rule = matchRules[bestId];
        const svc =
          skills.find((s) => s.id === rule.id || rule.pattern.test(s.title)) || skills[0];
        if (svc) {
          return formatServiceWithOfferingsReply(
            svc,
            whatsappNumber,
            ctx.pagesContent?.serviceDetails
          );
        }
        break;
      }
      case 'all-services': {
        const summaryLines = skills
          .map((s, i) => {
            const offerings =
              getServiceSubPageDetail(s, ctx.pagesContent?.serviceDetails).offerings || [];
            const highlight =
              offerings.length > 0
                ? `: ${offerings.map((o) => `${o.title} (${o.priceRange})`).join(', ')}`
                : '';
            return `${i + 1}. ${s.title}${highlight}`;
          })
          .join('\n');

        return {
          reply: `${profile.brandName} offers ${skills.length} dedicated services with transparent price ranges:\n\n${summaryLines}\n\nOpen any service page to click "Let's Do It" with your proposed price, or message us on WhatsApp at ${whatsappNumber}.`,
          ctaLabel: 'Explore All Services',
          ctaPage: 'services',
          whatsappNumber,
        };
      }
      case 'pricing-general':
        return {
          reply: `Here is our standard pricing across all 6 services:\n• AI Solutions & Automation: Batch Images from $10, AI Chatbots $20–$200, Workflow Automation (n8n/Zapier) $50–$300, AI Commercial Videos & UGC $50–$400\n• Digital Marketing & Growth: Google Ads $20–$300, Meta Ads $35–$350, ChatGPT Ads $50–$300, GA4 & Server-Side Tracking $50–$500\n• Video Production: Motion Graphics $25–$250, Short-form Video $30–$250, Brand Explainer $30–$500 (final price depends on length and quality)\n• Website Design & Development: UI/UX Figma $50–$250, Portfolio $50–$300, E-commerce $100–$500, Website-to-App $100–$500, Company Website $100–$1,000\n• SaaS Solutions: School, Doctor's Chamber, Guest House, Restaurant & Inventory Management ($100–$1,000 each)\n• Brand Design: Logo Design $10–$100, Image to Vector $10–$100, Banner/Poster/Flyer $10–$200, Brand Identity $30–$300\n\nOn any service page, click "Let's Do It" to submit your own price, use our Contact budget ranges (50$ to 5000$ or To be discussed), or message us on WhatsApp at ${whatsappNumber}.`,
          ctaLabel: 'Request Custom Proposal',
          ctaPage: 'contact',
          ctaService: 'Integrated / Multiple Services',
          whatsappNumber,
        };
      case 'workflow-process':
        return {
          reply:
            'On our Home overview, our high-level path runs Discover → Strategize → Create → Scale. On every engagement, our transparent 5-phase delivery timeline is: 01 Discovery (audit & goals) → 02 Planning (architecture & sprints) → 03 Production (build & creative) → 04 Review (QA & feedback) → 05 Delivery (launch & handover).',
          ctaLabel: 'Start Your Project',
          ctaPage: 'contact',
        };
      case 'about-values':
        return {
          reply: `${profile.brandName} ("${profile.headline}"): ${profile.bio} Our Mission: "${profile.mission}" Our Vision: "${profile.vision}"`,
          ctaLabel: 'Read About Us',
          ctaPage: 'about',
        };
      case 'portfolio': {
        const matchedProject = projects.find(
          (p) =>
            query.includes(normalize(p.title)) ||
            query.includes(normalize(p.category))
        );
        if (matchedProject) {
          return {
            reply: `${matchedProject.title} (${matchedProject.typeLabel} — ${matchedProject.category}): ${matchedProject.shortDesc}${
              matchedProject.deliverables.length > 0
                ? ` Key deliverables include ${matchedProject.deliverables.slice(0, 3).join(', ')}.`
                : ''
            }`,
            ctaLabel: 'View Portfolio Showcase',
            ctaPage: 'portfolio',
          };
        }
        const projectTitles = projects.slice(0, 6).map((p) => p.title).join(', ');
        return {
          reply: `Our Portfolio features ${projects.length} projects including: ${projectTitles}.`,
          ctaLabel: 'View Portfolio Showcase',
          ctaPage: 'portfolio',
        };
      }
      case 'blog': {
        const matchedPost = blogs.find(
          (post) =>
            post.keywords.some((kw) => query.includes(normalize(kw))) ||
            query.includes(normalize(post.category))
        );
        if (matchedPost) {
          return {
            reply: `From our ${matchedPost.category} blog guide "${matchedPost.title}" (${matchedPost.readTime}): ${matchedPost.keyTakeaway}`,
            ctaLabel: 'Read Full Blog Guide',
            ctaPage: 'blog',
          };
        }
        return {
          reply: `Our Blog includes ${blogs.length} practical guides covering AI & Automation, SEO & Marketing, Video & Creative, and Web Engineering.`,
          ctaLabel: `Explore All ${blogs.length} Guides`,
          ctaPage: 'blog',
        };
      }
      case 'contact':
        return {
          reply: `You can reach ${profile.brandName} via our Contact form, click "Let's Do It" on any service offering, or email ${profile.email}. Location: ${profile.location} (${profile.operatingHours}). WhatsApp: ${whatsappNumber}.`,
          ctaLabel: 'Go to Contact Form',
          ctaPage: 'contact',
          whatsappNumber,
        };
    }
  }

  // Fallback check against blog posts
  const blogMatch = blogs.find(
    (post) =>
      post.keywords.some((kw) => query.includes(normalize(kw))) ||
      normalize(post.title)
        .split(' ')
        .filter((w) => w.length > 5)
        .some((word) => query.includes(word))
  );
  if (blogMatch) {
    return {
      reply: `From our ${blogMatch.category} blog guide "${blogMatch.title}": ${blogMatch.keyTakeaway}`,
      ctaLabel: 'Read Blog Guides',
      ctaPage: 'blog',
    };
  }

  return {
    reply: `I answer questions covered on the ${profile.brandName} website. Ask me about any of our 6 service areas and priced packages (such as n8n/Zapier automation, Meta/Google/ChatGPT Ads, GA4 tracking, Motion Graphics, SaaS management systems, or Logo & Brand Design), our workflow, Portfolio, Blog guides, or Contact info.`,
    ctaLabel: 'Explore All Services',
    ctaPage: 'services',
    whatsappNumber,
  };
}
