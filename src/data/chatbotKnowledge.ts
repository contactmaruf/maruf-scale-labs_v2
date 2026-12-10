import { BlogPost, PageRoute, ProjectItem, SiteProfile, SkillServiceItem } from '../types';
import { BLOG_POSTS } from './blogPosts';
import { DEFAULT_PROFILE_DATA, DEFAULT_SKILLS_LIST, PORTFOLIO_PROJECTS } from './projects';
import { getServiceSlug } from '../utils/serviceSlug';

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
}

export const CHAT_QUICK_PROMPTS: string[] = [
  'What services do you offer?',
  'Tell me about Software as a Service (SaaS)',
  'Tell me about Brand Design',
  'Tell me about AI Solutions & Automation',
  'How does your project process work?',
  'How can I contact you or get a quote?',
];

const normalize = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s&+-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const scoreMatch = (query: string, keywords: string[], phrases: string[]): number => {
  let score = 0;

  for (const phrase of phrases) {
    if (query.includes(phrase)) {
      score += 5;
    }
  }

  const tokens = query.split(' ');
  for (const kw of keywords) {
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
      reply: `Please ask a question about ${profile.brandName}—such as our services, workflow, portfolio projects, blog guides, or contact details.`,
      ctaLabel: 'Explore Our Services',
      ctaPage: 'services',
    };
  }

  // Check if query closely matches a dynamically configured service title/skills
  const matchedSkill = skills.find(
    (s) =>
      query.includes(s.title.toLowerCase()) ||
      s.skills.some((tag) => tag.length >= 3 && query.includes(tag.toLowerCase()))
  );

  const pricingScore = scoreMatch(
    query,
    ['price', 'pricing', 'cost', 'budget', 'quote', 'proposal', 'rates', 'fee', 'fees', 'charge', 'charges', 'expensive', 'cheap', 'timeline', 'estimate', 'packages'],
    ['how much', 'what does it cost', 'request proposal', 'get a quote', 'estimated budget', 'price list', 'service pricing']
  );

  if (pricingScore >= 2) {
    return {
      reply: `Because every project is scoped around your deliverables, we do not publish fixed prices on the site—our Contact form includes budget options from Under $5,000 through $25,000+ (or To Be Discussed). For direct pricing inquiries, message us on WhatsApp at ${whatsappNumber}.`,
      ctaLabel: 'Request Custom Proposal',
      ctaPage: 'contact',
      ctaService: 'Integrated / Multiple Services',
      whatsappNumber,
    };
  }

  if (matchedSkill) {
    const deliverablesSummary = matchedSkill.deliverables.slice(0, 4).join(', ');
    return {
      reply: `${matchedSkill.title}: ${matchedSkill.fullDesc || matchedSkill.shortDesc}${
        deliverablesSummary ? ` Key deliverables include ${deliverablesSummary}.` : ''
      } Message us on WhatsApp at ${whatsappNumber} to discuss this service or pricing.`,
      ctaLabel: `Discuss ${matchedSkill.title}`,
      ctaPage: 'contact',
      ctaService: matchedSkill.title,
      serviceSlug: getServiceSlug(matchedSkill),
      whatsappNumber,
    };
  }

  const serviceKeywords = [
    { id: 'greeting', keywords: ['hi', 'hello', 'hey', 'greetings', 'good morning', 'good afternoon', 'good evening'], phrases: ['hi there', 'hello there', 'who are you', 'what can you do'] },
    { id: 'ai-automation', keywords: ['ai', 'automation', 'automate', 'workflow', 'llm', 'productivity', 'readiness', 'triage'], phrases: ['ai solutions', 'ai automation', 'solutions & automation', 'business process optimization', 'knowledge retrieval', 'ai content workflows'] },
    { id: 'digital-marketing', keywords: ['marketing', 'seo', 'growth', 'social', 'ads', 'advertising', 'campaign', 'funnel', 'attribution', 'organic'], phrases: ['digital marketing', 'marketing & growth', 'search engine optimization', 'social media marketing', 'content strategy', 'a/b testing'] },
    { id: 'video-creative', keywords: ['video', 'motion', 'graphics', 'creative', 'reels', 'shorts', 'promotional', 'explainer', 'animation', 'kinetic'], phrases: ['video production', 'creative content', 'motion graphics', 'social media video', 'brand explainer'] },
    { id: 'web-development', keywords: ['website', 'web', 'site', 'landing', 'ui', 'ux', 'prototype', 'redesign', 'responsive', 'speed', 'performance', 'develop'], phrases: ['website design', 'web development', 'design & development', 'landing page', 'corporate website', 'build a website', 'redesign our website'] },
    { id: 'saas', keywords: ['saas', 'software', 'subscription', 'billing', 'tenant', 'workspace', 'portal', 'dashboard', 'mvp', 'platform'], phrases: ['software as a service', 'multi-tenant', 'saas platform', 'saas product', 'subscription billing'] },
    { id: 'brand-design', keywords: ['brand', 'branding', 'logo', 'wordmark', 'identity', 'guidelines', 'typography', 'palette', 'collateral'], phrases: ['brand design', 'visual identity', 'brand guidelines', 'logo design', 'design system'] },
    { id: 'all-services', keywords: ['service', 'services', 'offer', 'capabilities', 'solutions', 'pillars', 'custom', 'hybrid', 'package'], phrases: ['what do you do', 'what services', 'your services', 'core pillars', 'combination of services'] },
    { id: 'workflow-process', keywords: ['process', 'workflow', 'steps', 'phases', 'methodology', 'discover', 'strategize', 'planning', 'production', 'review', 'delivery'], phrases: ['how do you work', 'project process', 'workflow timeline', 'how does it work', 'how you work'] },
    { id: 'about-values', keywords: ['about', 'company', 'mission', 'vision', 'values', 'who', 'maruf', 'principles', 'transparency', 'innovation', 'quality', 'collaboration'], phrases: ['who are you', 'about maruf', 'core values', 'our mission', 'our vision', 'why choose'] },
    { id: 'portfolio', keywords: ['portfolio', 'project', 'projects', 'work', 'examples', 'demo', 'concept', 'case', 'showcase', 'beverage'], phrases: ['concept project', 'demo project', 'past work', 'case studies', 'show me your work', 'featured projects'] },
    { id: 'blog', keywords: ['blog', 'article', 'articles', 'post', 'posts', 'guide', 'guides', 'read', 'checklist', 'tips'], phrases: ['blog post', 'read more', 'your blog', 'technical seo checklist', 'clean data', 'three seconds'] },
    { id: 'contact', keywords: ['contact', 'email', 'reach', 'hours', 'open', 'location', 'remote', '24/7', '365', 'talk', 'start', 'hire', 'inquiry', 'form'], phrases: ['get in touch', 'start a project', 'start your project', 'contact us', 'business hours', 'operating hours', 'email address', 'where are you located'] },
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
          reply: `Hello! Welcome to ${profile.brandName}. I can answer questions using information from our website—including our ${skills.length} dedicated service pages, our 5-phase workflow, About & Values, our ${projects.length} portfolio projects, our blog guides, and how to reach our team.`,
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
          return {
            reply: `${svc.title}: ${svc.fullDesc || svc.shortDesc} Message us on WhatsApp at ${whatsappNumber} to discuss this service or pricing.`,
            ctaLabel: `Discuss ${svc.title}`,
            ctaPage: 'contact',
            ctaService: svc.title,
            serviceSlug: getServiceSlug(svc),
            whatsappNumber,
          };
        }
        break;
      }
      case 'all-services': {
        const names = skills.map((s, i) => `(${i + 1}) ${s.title}`).join(', ');
        return {
          reply: `${profile.brandName} offers ${skills.length} core services—each with its own dedicated page under Services: ${names}. We also assemble tailored hybrid scopes. For service details or pricing, reach us directly on WhatsApp at ${whatsappNumber}.`,
          ctaLabel: 'Explore All Services',
          ctaPage: 'services',
          whatsappNumber,
        };
      }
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
            query.includes(p.title.toLowerCase()) ||
            query.includes(p.category.toLowerCase())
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
            post.keywords.some((kw) => query.includes(kw.toLowerCase())) ||
            query.includes(post.category.toLowerCase())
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
          reply: `You can reach ${profile.brandName} via our Project Inquiry form or by emailing ${profile.email}. Operating location: ${profile.location} (${profile.operatingHours}).`,
          ctaLabel: 'Go to Contact Form',
          ctaPage: 'contact',
        };
    }
  }

  const blogMatch = blogs.find(
    (post) =>
      post.keywords.some((kw) => query.includes(kw.toLowerCase())) ||
      post.title
        .toLowerCase()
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
    reply: `I only answer questions covered on the ${profile.brandName} website. Ask me about our services, 5-phase workflow, About & Values, Portfolio projects, Blog guides, or Contact info.`,
    ctaLabel: 'Start Your Project',
    ctaPage: 'contact',
  };
}
