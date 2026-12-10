import { SkillServiceItem } from '../types';
import { getServiceSlug } from '../utils/serviceSlug';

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

const SERVICE_DETAIL_MAP: Record<string, ServiceSubPageDetail> = {
  'ai-solutions-automation': {
    eyebrow: 'AI Engineering & Workflow Automation',
    overviewHeading: 'Eliminate Manual Bottlenecks With Reliable AI Systems',
    overviewParagraphs: [
      'Most teams lose hours each week copying data between CRMs, triaging inbound requests, drafting repetitive reports, and searching across scattered internal documents. We design practical AI workflows wired directly into the software you already run.',
      'Rather than disconnected demos, every pipeline is built with deterministic guardrails, structured outputs, human-in-the-loop checkpoints, and measurable operational time savings.',
    ],
    offerings: [
      {
        id: 'ai-workflow-automation',
        title: 'Workflow Automation (n8n, Zapier)',
        priceRange: '$50–$300',
        pricePlaceholder: 'e.g. $150',
        briefDesc:
          'Automate repetitive multi-app tasks across CRMs, forms, email, Slack, and databases using reliable n8n or Zapier scenarios with clean error handling.',
      },
      {
        id: 'ai-batch-image-creation',
        title: 'Batch Image Creation',
        priceRange: 'Starting from $10 (depending on requirements)',
        pricePlaceholder: 'e.g. $25',
        briefDesc:
          'Generate cohesive product visuals, ad creatives, lifestyle variations, and catalog image sets tailored to your visual brief and batch volume.',
      },
      {
        id: 'ai-commercial-videos-ugc',
        title: 'AI Commercial Videos, Ad Creation, and Product UGC',
        priceRange: '$50–$400',
        pricePlaceholder: 'e.g. $180',
        briefDesc:
          'Scripted AI commercials, scroll-stopping paid ad creatives, and realistic product UGC-style videos formatted for social feeds and campaigns.',
      },
      {
        id: 'ai-chatbots',
        title: 'AI Chatbots',
        priceRange: '$20–$200',
        pricePlaceholder: 'e.g. $90',
        briefDesc:
          'Custom-trained AI chatbots for websites and messaging channels that answer visitor questions accurately, qualify leads, and route inquiries automatically.',
      },
    ],
    idealFor: [
      'Operations and support teams handling high inbound inquiry or ticket volume',
      'Agencies and B2B companies wanting automated lead qualification and CRM routing',
      'Organizations seeking private internal knowledge search over SOPs and docs',
    ],
    outcomes: [
      'Faster response and triage turnaround across customer & internal workflows',
      'Consistent, audit-friendly data formatting across tools and webhooks',
      'Lower operational overhead without adding manual headcount',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Workflow & Readiness Audit',
        desc: 'Map repetitive bottlenecks, data sources, APIs, and accuracy requirements before choosing models.',
      },
      {
        step: '02',
        title: 'Pipeline & Guardrail Engineering',
        desc: 'Build prompt pipelines, retrieval indexes, webhook connectors, and fallback validation logic.',
      },
      {
        step: '03',
        title: 'Deployment & Monitoring',
        desc: 'Ship into production with team handoff documentation, logging, and ongoing refinement.',
      },
    ],
    faqs: [
      {
        question: 'Do we have to replace our existing CRM or tools?',
        answer:
          'No. We integrate directly with your current tools via APIs and webhooks so your team stays inside familiar workflows.',
      },
      {
        question: 'How do you keep sensitive company data protected?',
        answer:
          'We scope permissions strictly, avoid training public models on client inputs, and separate client data pipelines cleanly.',
      },
    ],
  },
  'digital-marketing-growth': {
    eyebrow: 'Search Visibility & Customer Acquisition',
    overviewHeading: 'Compound Organic Authority & Measurable Pipeline Growth',
    overviewParagraphs: [
      'Sustainable customer acquisition comes from aligning technical search architecture, sharp positioning, and disciplined campaign testing—not vanity impressions.',
      'We structure SEO foundations, high-intent landing funnels, and multi-channel content programs so every dollar and publishing cycle builds compounding commercial momentum.',
    ],
    idealFor: [
      'B2B and service brands looking for predictable inbound lead generation',
      'Growing companies migrating or relaunching sites without losing search equity',
      'Teams ready to pair organic SEO authority with targeted paid acquisition',
    ],
    outcomes: [
      'Cleaner technical SEO crawlability, indexing, and Core Web Vitals signals',
      'Higher-intent traffic aligned with commercial service and product pages',
      'Clear attribution visibility connecting creative variants to qualified inquiries',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Search & Funnel Audit',
        desc: 'Benchmark technical SEO health, keyword opportunities, competitor positioning, and tracking accuracy.',
      },
      {
        step: '02',
        title: 'Content & Campaign Rollout',
        desc: 'Launch high-intent landing pages, editorial guides, and targeted social or search creative.',
      },
      {
        step: '03',
        title: 'Optimize & Scale Winners',
        desc: 'Iterate on conversion data, search performance, and creative A/B tests to improve acquisition ROI.',
      },
    ],
    faqs: [
      {
        question: 'How quickly do SEO and growth campaigns show traction?',
        answer:
          'Paid testing and funnel improvements surface early conversion signals within weeks, while organic SEO authority typically compounds steadily over 3 to 6 months.',
      },
      {
        question: 'Do you set up analytics and conversion tracking?',
        answer:
          'Yes. We configure clean GA4, Tag Manager, and event tracking so inquiry performance is measurable from day one.',
      },
    ],
  },
  'video-production-creative-content': {
    eyebrow: 'Motion Design & Commercial Visuals',
    overviewHeading: 'Explain Complex Value Propositions in Seconds',
    overviewParagraphs: [
      'Decision-makers scroll fast. Whether introducing a SaaS platform, launching a product campaign, or building social authority, sharp motion design captures attention and communicates clarity faster than dense text alone.',
      'We combine script structure, kinetic typography, AI-assisted visual exploration, and clean post-production to deliver ready-to-publish campaign assets.',
    ],
    idealFor: [
      'Product and SaaS teams needing concise 60-second explainer and launch spots',
      'Marketing teams scaling short-form vertical video across LinkedIn, Instagram, and YouTube',
      'Brands looking for cohesive campaign motion systems instead of one-off clips',
    ],
    outcomes: [
      'Studio-grade motion explainers aligned strictly with your visual identity',
      'Multi-format exports sized for widescreen web embeds and vertical social feeds',
      'Reusable creative templates and asset kits for faster ongoing campaigns',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Script & Visual Direction',
        desc: 'Define messaging hooks, narrative pacing, storyboard frames, and brand color/type rules.',
      },
      {
        step: '02',
        title: 'Motion Production & Sound',
        desc: 'Animate kinetic graphics, product UI sequences, voiceover pacing, and crisp visual transitions.',
      },
      {
        step: '03',
        title: 'Multi-Format Delivery',
        desc: 'Deliver master edits plus social cutdowns optimized for web, ads, and organic channels.',
      },
    ],
    faqs: [
      {
        question: 'Can you match our existing brand guidelines and UI assets?',
        answer:
          'Yes. Every motion project pulls directly from your logo rules, color palette, typography, and real interface screens.',
      },
      {
        question: 'Are social cutdowns included alongside the hero video?',
        answer:
          'We routinely deliver 16:9 web masters alongside 9:16 vertical and 1:1 social edits scoped into your project deliverables.',
      },
    ],
  },
  'website-design-development': {
    eyebrow: 'Modern Web Engineering & UI/UX',
    overviewHeading: 'High-Speed Corporate Websites Engineered for Conversion',
    overviewParagraphs: [
      'Your website is your highest-leverage commercial asset. Slow templates, cluttered layouts, and confusing mobile navigation silently cost qualified leads every day.',
      'We design and code bespoke corporate websites and conversion landing pages using modern React, TypeScript, and clean responsive systems that load instantaneously and present your company with unmistakable authority.',
    ],
    idealFor: [
      'Companies outgrowing generic page builders or slow legacy WordPress themes',
      'Startups and agencies needing high-converting product and service funnels',
      'Teams wanting clean editorial CMS workflows without sacrificing speed or SEO',
    ],
    outcomes: [
      'Fast page transitions, clean semantic markup, and mobile-first ergonomics',
      'Custom CMS control for pages, portfolio items, blog guides, and SEO metadata',
      'Focused user journeys built to convert visitors into qualified inquiries',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Information Architecture & UX',
        desc: 'Structure page hierarchy, conversion flows, wireframes, and responsive layout grids.',
      },
      {
        step: '02',
        title: 'Frontend & CMS Engineering',
        desc: 'Build accessible components, crisp motion polish, and dynamic content management.',
      },
      {
        step: '03',
        title: 'Speed, SEO & Launch QA',
        desc: 'Verify Core Web Vitals, cross-device behavior, metadata, sitemaps, and production hosting.',
      },
    ],
    faqs: [
      {
        question: 'Can our team update copy, projects, and blog articles ourselves?',
        answer:
          'Yes. We build clean admin dashboards and structured CMS workflows so non-technical team members can publish updates effortlessly.',
      },
      {
        question: 'Do you optimize for mobile, tablet, and search engines?',
        answer:
          'Every layout is responsive across mobile, tablet, and desktop viewports with clean semantic headings, meta tags, and sitemaps.',
      },
    ],
  },
  'software-as-a-service-saas': {
    eyebrow: 'Cloud Product & Platform Engineering',
    overviewHeading: 'Build & Scale Subscription-Ready SaaS Products',
    overviewParagraphs: [
      'Shipping a SaaS product demands far more than an attractive landing page. It requires resilient multi-tenant data isolation, predictable role-based permissions, clean subscription billing logic, and responsive product workflows users enjoy operating daily.',
      'We partner with founders and product teams to take SaaS concepts from technical blueprint to production deployment—engineering reliable backends, intuitive customer dashboards, and scalable cloud architectures built for recurring revenue.',
    ],
    idealFor: [
      'Founders turning a validated workflow or internal tool into a commercial SaaS product',
      'B2B teams building multi-tenant client portals, analytics apps, or AI-powered tools',
      'Companies modernizing legacy single-tenant software into cloud subscription platforms',
    ],
    outcomes: [
      'Clean multi-tenant schema design with secure authentication and workspace roles',
      'Subscription checkout, plan gating, and webhook-driven billing synchronization',
      'Maintainable TypeScript & API codebase built for rapid feature velocity',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Product Scope & Data Modeling',
        desc: 'Define tenant boundaries, user roles, core workflows, billing tiers, and API contracts.',
      },
      {
        step: '02',
        title: 'Full-Stack Application Build',
        desc: 'Develop interactive dashboards, authentication, database persistence, and billing integration.',
      },
      {
        step: '03',
        title: 'Testing, Telemetry & Scale',
        desc: 'Run end-to-end QA, security checks, deployment automation, and post-launch iteration.',
      },
    ],
    faqs: [
      {
        question: 'Can you build an MVP first and expand into enterprise features later?',
        answer:
          'Yes. We scope phase one around the core revenue-driving workflow on a clean multi-tenant foundation so enterprise features layer on cleanly without rewrites.',
      },
      {
        question: 'Do you handle user authentication, permissions, and subscription billing?',
        answer:
          'Yes. Secure authentication, team workspaces, role permissions, and recurring subscription billing flows are core deliverables of our SaaS engagements.',
      },
    ],
  },
  'brand-design': {
    eyebrow: 'Visual Identity & Design Systems',
    overviewHeading: 'Craft an Unmistakable Visual Identity Built for Digital Scale',
    overviewParagraphs: [
      'A strong brand removes friction before a single sales conversation happens. When your logo mark, typography, color contrast, and product UI feel unified, customers immediately perceive higher reliability and craft.',
      'We design cohesive brand identities rooted in clarity and versatility—equally sharp on a 32px browser favicon, a mobile product interface, a pitch deck, or an executive landing page.',
    ],
    idealFor: [
      'New startups and SaaS products establishing an authoritative visual identity from scratch',
      'Growing companies ready to replace fragmented visuals with a unified brand system',
      'Product teams seeking clean Figma tokens, typography scales, and UI guidelines',
    ],
    outcomes: [
      'Distinctive primary & secondary logo suites ready for light and dark surfaces',
      'Documented color architecture, typography pairings, and spacing principles',
      'Production-ready brand book, social templates, and UI component foundations',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Positioning & Visual Audit',
        desc: 'Clarify audience perception, competitive differentiation, brand personality, and creative direction.',
      },
      {
        step: '02',
        title: 'Identity & System Exploration',
        desc: 'Craft logo concepts, wordmarks, typography hierarchies, and curated brand color palettes.',
      },
      {
        step: '03',
        title: 'Guidelines & Production Kits',
        desc: 'Package vector masters, usage rules, web UI tokens, pitch deck layouts, and social assets.',
      },
    ],
    faqs: [
      {
        question: 'What file formats and deliverables do we receive upon completion?',
        answer:
          'You receive editable vector source files (SVG, AI/PDF), web-ready exports, color & typography specs, and a clear brand guidelines document.',
      },
      {
        question: 'Can Brand Design be combined with Website or SaaS Development?',
        answer:
          'Yes. Many clients start with Brand Design so their new corporate website or SaaS application launches with a completely unified visual system.',
      },
    ],
  },
};

export function getServiceSubPageDetail(service: SkillServiceItem): ServiceSubPageDetail {
  const slug = getServiceSlug(service);
  if (SERVICE_DETAIL_MAP[slug]) {
    return SERVICE_DETAIL_MAP[slug];
  }

  // Graceful editorial fallback for custom services created via Admin
  return {
    eyebrow: 'Specialized Service Capabilities',
    overviewHeading: `How We Deliver ${service.title}`,
    overviewParagraphs: [
      service.fullDesc || service.shortDesc,
      'Every engagement starts with clear technical scoping, milestone transparency, and direct collaboration tailored to your team goals and timeline.',
    ].filter(Boolean),
    idealFor: [
      `Teams seeking dedicated execution in ${service.title}`,
      'Businesses prioritizing measurable quality, speed, and long-term maintainability',
    ],
    outcomes: [
      'Structured milestone delivery aligned with your business roadmap',
      'Transparent communication and production-ready documentation',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Discovery & Scoping',
        desc: 'Align on project goals, technical constraints, deliverables, and timeline.',
      },
      {
        step: '02',
        title: 'Design & Execution',
        desc: 'Build and review milestones iteratively with clear stakeholder feedback.',
      },
      {
        step: '03',
        title: 'Launch & Handoff',
        desc: 'Deliver production assets, documentation, and ongoing support options.',
      },
    ],
    faqs: [
      {
        question: `How do we get started with ${service.title}?`,
        answer:
          'Share your goals and timeline via our Contact inquiry form, and our team will prepare a tailored scope and milestone roadmap.',
      },
      {
        question: 'Can this service be bundled with other capabilities?',
        answer:
          'Yes. All core services can be scoped standalone or integrated into a unified multi-discipline project.',
      },
    ],
  };
}
