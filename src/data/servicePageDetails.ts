import {
  ServiceFaqItem,
  ServiceOfferingItem,
  ServiceProcessStep,
  ServiceSubPageDetail,
  SkillServiceItem,
} from '../types';
import { getServiceSlug } from '../utils/serviceSlug';

export type { ServiceFaqItem, ServiceOfferingItem, ServiceProcessStep, ServiceSubPageDetail };

export const DEFAULT_SERVICE_DETAIL_MAP: Record<string, ServiceSubPageDetail> = {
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
          'Turn scattered manual tasks into reliable, hands-free operational pipelines. We connect your CRM, email inbox, Google Sheets, Slack, Notion, forms, and payment tools through structured n8n or Zapier workflows—complete with AI data parsing, conditional routing, retry fallbacks, and instant alerts so leads and internal records sync in seconds.',
        includedServices: [
          'Custom n8n or Zapier multi-step scenarios wired to webhooks & REST APIs',
          'AI classification, lead qualification & structured summary/email drafting',
          'Automated CRM updates, invoice triggers, Slack/WhatsApp alerts & Sheet logs',
          'Error handling, duplicate-run protection & straightforward team documentation',
        ],
      },
      {
        id: 'ai-batch-image-creation',
        title: 'Batch Image Creation',
        priceRange: 'Starting from $10 (depending on requirements)',
        pricePlaceholder: 'e.g. $25',
        briefDesc:
          'Produce cohesive, studio-grade product visuals, lifestyle scenes, catalog variations, and ad-ready creative batches without slow photoshoots. Every batch is art-directed around your exact product silhouette, brand palette, lighting mood, and platform framing requirements.',
        includedServices: [
          'Consistent multi-image batches styled around your product & brand aesthetic',
          'Lifestyle scene staging, background replacement & seasonal campaign themes',
          'High-resolution upscaled masters sized for stores, Meta ads & social feeds',
          'Iterative prompt & lighting refinement tailored to your quantity & brief',
        ],
      },
      {
        id: 'ai-commercial-videos-ugc',
        title: 'AI Commercial Videos, Ad Creation, and Product UGC',
        priceRange: '$50–$400',
        pricePlaceholder: 'e.g. $180',
        briefDesc:
          'Launch scroll-stopping commercial spots, paid social ad creatives, and authentic UGC-style product showcase videos faster than traditional studio shoots. We combine high-retention opening hooks, natural product storytelling, realistic voiceovers, dynamic captions, and rhythmic pacing built to improve click-through rates and ROAS.',
        includedServices: [
          'Conversion-oriented ad scripts & 3-second scroll-stopping visual hooks',
          'AI commercial product scenes, lifestyle shots & UGC-style presenter spots',
          'Natural voiceover pacing, animated captions, music bed & SFX mastering',
          'Multi-aspect exports (9:16 Reels/TikTok, 1:1 feed, 16:9 widescreen) + A/B variants',
        ],
      },
      {
        id: 'ai-chatbots',
        title: 'AI Chatbots',
        priceRange: '$20–$200',
        pricePlaceholder: 'e.g. $90',
        briefDesc:
          'Deploy a reliable 24/7 AI assistant for your website or messaging channels trained strictly on your services, pricing FAQs, policies, and product catalog. Visitors receive fast, accurate answers and guided next steps while qualified leads are captured and routed straight to your inbox or CRM.',
        includedServices: [
          'Custom knowledge base grounded in your website copy, docs & pricing rules',
          'Strict accuracy guardrails preventing off-topic or invented responses',
          'Built-in lead qualification, quote routing & WhatsApp/email handoff links',
          'Brand-matched chat interface & optional webhook/CRM lead logging',
        ],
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
    offerings: [
      {
        id: 'mkt-meta-ads',
        title: 'Meta Ads',
        priceRange: '$35–$350',
        pricePlaceholder: 'e.g. $150',
        briefDesc:
          'Full-lifecycle Facebook & Instagram paid advertising engineered for lead generation, e-commerce sales, and profitable ROAS scaling.',
        includedServices: [
          'Business Manager, Ad Account & Meta Pixel setup',
          'Full-funnel campaign architecture (Awareness, Traffic & Conversions)',
          'Audience research, Custom Audiences & Lookalike scaling',
          'Advantage+ Shopping & Dynamic Product Catalog campaigns',
          'High-converting Lead Generation & Instant Form funnels',
          'Ad copywriting, creative hooks & structured A/B split testing',
          'Retargeting sequences, budget pacing & ROAS optimization',
          'Ad account audit, policy compliance & rejected ad troubleshooting',
        ],
      },
      {
        id: 'mkt-google-ads',
        title: 'Google Ads',
        priceRange: '$20–$300',
        pricePlaceholder: 'e.g. $120',
        briefDesc:
          'Intent-driven Google Search, Shopping, Display, YouTube, and Performance Max campaigns built to capture high-intent demand and eliminate wasted spend.',
        includedServices: [
          'Keyword research, intent clustering & negative keyword lists',
          'Google Search, Call-Only & Responsive Search Ad (RSA) campaigns',
          'Performance Max (PMax) & Google Shopping / Merchant Center setup',
          'YouTube video ad campaigns & Google Display remarketing funnels',
          'Ad extensions (sitelinks, callouts, structured snippets & lead forms)',
          'Smart bidding calibration (Target CPA, Target ROAS & Max Conversions)',
          'Quality Score tuning, landing page alignment & CTR optimization',
          'Competitor search benchmarking & wasted ad-spend audits',
        ],
      },
      {
        id: 'mkt-chatgpt-ads',
        title: 'ChatGPT Ads',
        priceRange: '$50–$300',
        pricePlaceholder: 'e.g. $150',
        briefDesc:
          'Forward-looking AI-search and conversational advertising campaigns built to position your brand, offers, and conversion funnels inside ChatGPT discovery flows.',
        includedServices: [
          'Conversational query mapping & AI-placement campaign architecture',
          'Sponsored recommendation copy & clear value-proposition hooks',
          'Landing page alignment for AI-referred high-intent visitors',
          'Brand entity & offer structuring for commercial prompt matching',
          'UTM taxonomy & conversion attribution across AI ad traffic',
          'Creative message testing & budget efficiency benchmarking',
        ],
      },
      {
        id: 'mkt-ga4-server-tracking',
        title: 'Google Analytics 4, Server-Side Tracking, and Conversion Tracking',
        priceRange: '$50–$500',
        pricePlaceholder: 'e.g. $200',
        briefDesc:
          'Accurate, privacy-resilient first-party analytics and server-side conversion tracking so every ad platform receives complete, deduplicated revenue and lead signals.',
        includedServices: [
          'GA4 configuration, custom events & full e-commerce data schemas',
          'Google Tag Manager (GTM) web container & clean DataLayer setup',
          'Server-side GTM (sGTM) deployment via Stape or cloud containers',
          'Meta Conversions API (CAPI) & event deduplication setup',
          'Google Ads Enhanced Conversions & offline CRM conversion imports',
          'Consent Mode v2, cross-domain tracking & UTM governance',
          'Real-time debugging, Signal Match Quality tuning & Looker dashboards',
        ],
      },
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
    offerings: [
      {
        id: 'video-motion-graphics',
        title: 'Motion Graphics',
        priceRange: '$25–$250',
        pricePlaceholder: 'e.g. $120',
        briefDesc:
          'Dynamic kinetic typography, animated UI walkthroughs, logo stings, custom vector icon animations, and visual transitions crafted to elevate product demos, SaaS interfaces, presentations, and paid commercials.',
        includedServices: [
          'Kinetic typography, title sequences & animated callout graphics',
          'Logo reveals, branded transitions & broadcast lower-thirds',
          'SaaS product UI highlights, screen animations & cursor walkthroughs',
          'Animated infographics, charts & vector asset rigging',
          'Sound effects (SFX) syncing with crisp 1080p or 4K exports',
        ],
        priceNote:
          'Note: The final price depends on the length and quality of the video.',
      },
      {
        id: 'video-brand-explainer',
        title: 'Brand Explainer',
        priceRange: '$30–$500',
        pricePlaceholder: 'e.g. $220',
        briefDesc:
          'Narrative-driven explainer videos engineered to communicate complex products, platforms, or service offerings in seconds—pairing structured storytelling, storyboarding, bespoke visual direction, voiceover sync, and sound design.',
        includedServices: [
          'Conversion-oriented script structure & scene-by-scene storyboard',
          'Custom branded visual scenes matching your exact color & type system',
          'Voiceover pacing, licensed background music & audio mastering',
          'Feature storytelling, problem-to-solution pacing & clear CTA ending',
          '16:9 widescreen hero master ready for landing pages & campaigns',
        ],
        priceNote:
          'Note: The final price depends on the length and quality of the video.',
      },
      {
        id: 'video-short-form',
        title: 'Short-form Video',
        priceRange: '$30–$250',
        pricePlaceholder: 'e.g. $95',
        briefDesc:
          'High-retention vertical videos tailored for Instagram Reels, TikTok, YouTube Shorts, and LinkedIn feeds—crafted with scroll-stopping 3-second hooks, dynamic captions, curated b-roll, and crisp mobile-first pacing.',
        includedServices: [
          'Scroll-stopping 3-second opening hooks & retention-focused editing',
          'Dynamic stylized captions & on-screen emphasis callouts',
          'B-roll integration, motion overlays & rhythmic pacing cuts',
          'Multi-platform framing (9:16 vertical, 4:5 feed, 1:1 square)',
          'Color grading, audio normalization & ready-to-publish exports',
        ],
        priceNote:
          'Note: The final price depends on the length and quality of the video.',
      },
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
    offerings: [
      {
        id: 'web-portfolio-website',
        title: 'Portfolio Website',
        priceRange: '$50–$300',
        pricePlaceholder: 'e.g. $150',
        briefDesc:
          'A bespoke, ultra-responsive personal or creative agency portfolio engineered to spotlight flagship case studies, credentials, and direct client inquiry funnels with crisp typography and fast load times.',
        includedServices: [
          'Custom layout tailored for projects, case studies & visual storytelling',
          'Interactive category filtering & responsive mobile/tablet views',
          'Contact inquiry form, clean SEO metadata & fast frontend performance',
          'Ready-to-deploy production build for custom domains',
        ],
      },
      {
        id: 'web-ecommerce-website',
        title: 'E-commerce Website',
        priceRange: '$100–$500',
        pricePlaceholder: 'e.g. $280',
        briefDesc:
          'Conversion-focused online storefronts built with smooth product discovery, intuitive cart and checkout flows, secure payment integration, inventory structure, and mobile-first product pages designed to boost sales.',
        includedServices: [
          'Product catalog, category filters, size/color variants & stock status',
          'Shopping cart, streamlined checkout & payment gateway integration',
          'Mobile-optimized product detail pages & order confirmation flows',
          'E-commerce conversion tracking & admin order management foundation',
        ],
      },
      {
        id: 'web-company-website',
        title: 'Company Website',
        priceRange: '$100–$1,000',
        pricePlaceholder: 'e.g. $450',
        briefDesc:
          'Full multi-page corporate web platforms engineered for executive authority—pairing clean page architecture, CMS content editing, lead capture workflows, blog publishing, and technical SEO readiness.',
        includedServices: [
          'Multi-page architecture (Home, About, Services, Portfolio, Blog, Contact)',
          'Admin dashboard CMS control, dynamic sitemap & SEO meta tooling',
          'Lead capture funnels, form notifications & analytics readiness',
          'Accessibility compliance, Core Web Vitals speed & cloud hosting setup',
        ],
      },
      {
        id: 'web-uiux-figma',
        title: 'UI/UX Design using Figma',
        priceRange: '$50–$250',
        pricePlaceholder: 'e.g. $120',
        briefDesc:
          'Structured user-journey wireframes, high-fidelity desktop and mobile screens, interactive clickable Figma prototypes, and scalable design tokens that align stakeholders before development begins.',
        includedServices: [
          'User journey mapping, wireframes & clean information architecture',
          'High-fidelity desktop, tablet & mobile screen designs in Figma',
          'Reusable component library, typography scale & color system tokens',
          'Clickable stakeholder prototype & developer-friendly handoff specs',
        ],
      },
      {
        id: 'web-to-app-conversion',
        title: 'Website-to-App (and vice versa) Conversion',
        priceRange: '$100–$500',
        pricePlaceholder: 'e.g. $250',
        briefDesc:
          'Cross-platform conversion transforming your existing website into an installable mobile app experience (Android/iOS or PWA)—or converting an existing mobile app product into a fast, responsive web application.',
        includedServices: [
          'Website-to-mobile app packaging / PWA installability & app-like navigation',
          'Mobile app-to-responsive web application UI & API workflow adaptation',
          'Offline readiness, responsive touch ergonomics & unified state syncing',
          'Cross-device QA verification & production store/web launch preparation',
        ],
      },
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
    offerings: [
      {
        id: 'saas-school-management',
        title: 'School Management Solution',
        priceRange: '$100–$1,000',
        pricePlaceholder: 'e.g. $450',
        briefDesc:
          'Complete cloud school management software built to automate student admissions, daily attendance tracking, exam mark-sheets, fee invoicing, class timetables, and parent-teacher communication from a unified portal.',
        includedServices: [
          'Student enrollment, class sections, academic records & digital profiles',
          'Attendance registers, exam grading & printable report card generation',
          'Tuition fee billing, payment history tracking & automated receipts',
          'Role-based dashboards for Principal/Admin, Teachers, Students & Parents',
        ],
      },
      {
        id: 'saas-doctors-chamber',
        title: 'Doctor’s Chamber Solution',
        priceRange: '$100–$1,000',
        pricePlaceholder: 'e.g. $400',
        briefDesc:
          'Smart clinic and doctor’s chamber management platform designed to streamline online appointment scheduling, live patient serial queues, digital prescriptions, patient visit histories, and clinic billing.',
        includedServices: [
          'Online patient appointment booking & live chamber serial queue board',
          'Electronic patient visit history, clinical notes & printable prescriptions',
          'Consultation fee billing, daily earnings logs & follow-up reminders',
          'Separate Doctor & Receptionist / Assistant access permissions',
        ],
      },
      {
        id: 'saas-guest-house',
        title: 'Guest House Management Solution',
        priceRange: '$100–$1,000',
        pricePlaceholder: 'e.g. $400',
        briefDesc:
          'Dedicated hospitality and guest house management SaaS centralizing room availability calendars, direct bookings, guest check-in and check-out workflows, housekeeping statuses, and itemized stay billing.',
        includedServices: [
          'Real-time room & bed availability calendar eliminating double bookings',
          'Direct reservation intake, guest ID records & fast check-in/out',
          'Housekeeping room status tracking & extra service/meal folio billing',
          'Occupancy metrics, nightly rate presets & multi-property support',
        ],
      },
      {
        id: 'saas-restaurant-management',
        title: 'Restaurant Management Solution',
        priceRange: '$100–$1,000',
        pricePlaceholder: 'e.g. $450',
        briefDesc:
          'All-in-one restaurant POS and kitchen operations software unifying QR digital menus, table-side ordering, real-time Kitchen Display System (KDS) routing, takeaway billing, and daily revenue analytics.',
        includedServices: [
          'QR code menu ordering, dine-in table layout & fast POS billing',
          'Live Kitchen Display System (KDS) & instant KOT order printing',
          'Takeaway/delivery order management, item modifiers & tax handling',
          'Daily sales reports, shift reconciliation & ingredient alert hooks',
        ],
      },
      {
        id: 'saas-inventory-management',
        title: 'Inventory Management Solution',
        priceRange: '$100–$1,000',
        pricePlaceholder: 'e.g. $450',
        briefDesc:
          'Real-time inventory control and stock tracking SaaS helping wholesalers, retailers, and warehouses monitor SKU levels, automate low-stock reorder alerts, manage suppliers, and audit stock valuation effortlessly.',
        includedServices: [
          'Live SKU stock tracking, barcode/QR lookup & multi-warehouse logs',
          'Supplier management, purchase orders & stock-in / stock-out transfers',
          'Automated low-stock reorder thresholds & batch/expiry tracking',
          'COGS, stock movement history & downloadable CSV/PDF audit reports',
        ],
      },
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
    offerings: [
      {
        id: 'brand-logo-design',
        title: 'Logo Design',
        priceRange: '$10–$100',
        pricePlaceholder: 'e.g. $45',
        briefDesc:
          'Distinctive, memorable logo marks, custom wordmarks, and compact favicon icons crafted for instant recognition across websites, mobile apps, packaging, and print materials.',
        includedServices: [
          'Original primary logo mark, wordmark & square icon / favicon lockups',
          'Full-color, dark-background & clean monochrome variations',
          'Brand color codes (HEX, RGB, CMYK) & font pairing specifications',
          'Scalable vector masters (SVG, EPS, PDF) & high-res transparent PNGs',
        ],
      },
      {
        id: 'brand-banner-poster-flyer',
        title: 'Banner, Poster, and Flyer Design',
        priceRange: '$10–$200',
        pricePlaceholder: 'e.g. $50',
        briefDesc:
          'High-impact digital banners, event posters, campaign graphics, and print-ready promotional flyers engineered with clear visual hierarchy and crisp brand consistency to command immediate attention.',
        includedServices: [
          'Web hero banners, social media headers & paid ad display sets',
          'Event posters, promotional flyers & handout marketing collateral',
          'Balanced typographic hierarchy focused on readability and conversion',
          'Print-ready CMYK PDFs (with bleed/trim marks) & sharp RGB web files',
        ],
      },
      {
        id: 'brand-image-to-vector',
        title: 'Image to Vector File',
        priceRange: '$10–$100',
        pricePlaceholder: 'e.g. $25',
        briefDesc:
          'Precision manual vector tracing converting low-resolution raster images, sketches, or blurry logos into razor-sharp, infinitely scalable vector artwork ready for large-format printing, signage, and embroidery.',
        includedServices: [
          'Clean hand-drawn Bezier paths with smooth curves and sharp anchor points',
          'Pixelation removal, line-art cleanup & faithful color separation',
          'Ready-to-scale outputs for billboards, merch, screen printing & laser cut',
          'Editable AI, EPS, SVG, and print-ready vector PDF source files',
        ],
      },
      {
        id: 'brand-identity-design',
        title: 'Brand Identity Design',
        priceRange: '$30–$300',
        pricePlaceholder: 'e.g. $160',
        briefDesc:
          'A complete, unified visual identity system bringing together logo architecture, strategic color palettes, typographic hierarchies, brand guidelines, and cohesive launch collateral built for long-term digital and physical growth.',
        includedServices: [
          'Complete logo suite (primary, stacked, monogram & social avatars)',
          'Strategic brand color architecture, typography scale & layout rules',
          'Comprehensive Brand Guidelines PDF covering usage do’s and don’ts',
          'Stationery, social media templates & UI/web style tokens kit',
        ],
      },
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

export function buildFallbackServiceDetail(
  serviceTitle: string,
  description?: string
): ServiceSubPageDetail {
  return {
    eyebrow: 'Specialized Service Capabilities',
    overviewHeading: `How We Deliver ${serviceTitle}`,
    overviewParagraphs: [
      description || '',
      'Every engagement starts with clear technical scoping, milestone transparency, and direct collaboration tailored to your team goals and timeline.',
    ].filter(Boolean),
    offerings: [],
    idealFor: [
      `Teams seeking dedicated execution in ${serviceTitle}`,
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
        question: `How do we get started with ${serviceTitle}?`,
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

function sanitizeOfferingImageUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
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
  return undefined;
}

function sanitizeOffering(raw: unknown, idx: number): ServiceOfferingItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Partial<ServiceOfferingItem>;
  const title = String(o.title || '').trim().slice(0, 160);
  if (!title) return null;

  const priceRange = String(o.priceRange || '').trim().slice(0, 120) || 'Custom quote';
  const pricePlaceholder = String(o.pricePlaceholder || '').trim().slice(0, 60) || 'e.g. $150';
  const briefDesc = String(o.briefDesc || '').trim().slice(0, 1500);
  const includedServices = Array.isArray(o.includedServices)
    ? o.includedServices.map((item) => String(item || '').trim().slice(0, 240)).filter(Boolean).slice(0, 20)
    : [];
  const priceNote = typeof o.priceNote === 'string' && o.priceNote.trim()
    ? o.priceNote.trim().slice(0, 300)
    : undefined;
  const imageUrl = sanitizeOfferingImageUrl(o.imageUrl);
  const imageAlt =
    typeof o.imageAlt === 'string' && o.imageAlt.trim()
      ? o.imageAlt.trim().slice(0, 200)
      : undefined;

  return {
    id:
      typeof o.id === 'string' && o.id.trim()
        ? o.id.trim().slice(0, 80)
        : `pkg-${Date.now().toString(36)}-${idx}`,
    title,
    priceRange,
    pricePlaceholder,
    briefDesc,
    ...(imageUrl ? { imageUrl } : {}),
    ...(imageAlt ? { imageAlt } : {}),
    includedServices,
    ...(priceNote ? { priceNote } : {}),
  };
}

function sanitizeSingleServiceDetail(
  raw: unknown,
  fallback?: ServiceSubPageDetail
): ServiceSubPageDetail {
  const base = fallback ? structuredClone(fallback) : buildFallbackServiceDetail('Service');
  if (!raw || typeof raw !== 'object') return base;
  const d = raw as Partial<ServiceSubPageDetail>;

  const sanitizeStrList = (val: unknown, fb: string[], maxLen = 400): string[] =>
    Array.isArray(val)
      ? val.map((item) => String(item || '').trim().slice(0, maxLen)).filter(Boolean).slice(0, 20)
      : fb;

  const processSteps: ServiceProcessStep[] = Array.isArray(d.processSteps)
    ? d.processSteps
        .slice(0, 10)
        .map((stepItem, idx) => ({
          step: String((stepItem as Partial<ServiceProcessStep>)?.step || String(idx + 1).padStart(2, '0'))
            .trim()
            .slice(0, 20),
          title: String((stepItem as Partial<ServiceProcessStep>)?.title || '').trim().slice(0, 120),
          desc: String((stepItem as Partial<ServiceProcessStep>)?.desc || '').trim().slice(0, 500),
        }))
        .filter((s) => s.title || s.desc)
    : base.processSteps;

  const faqs: ServiceFaqItem[] = Array.isArray(d.faqs)
    ? d.faqs
        .slice(0, 15)
        .map((faqItem) => ({
          question: String((faqItem as Partial<ServiceFaqItem>)?.question || '').trim().slice(0, 240),
          answer: String((faqItem as Partial<ServiceFaqItem>)?.answer || '').trim().slice(0, 1000),
        }))
        .filter((f) => f.question || f.answer)
    : base.faqs;

  const offerings: ServiceOfferingItem[] = Array.isArray(d.offerings)
    ? d.offerings
        .slice(0, 30)
        .map((item, idx) => sanitizeOffering(item, idx))
        .filter((item): item is ServiceOfferingItem => item !== null)
    : base.offerings || [];

  return {
    eyebrow:
      typeof d.eyebrow === 'string' && d.eyebrow.trim()
        ? d.eyebrow.trim().slice(0, 120)
        : base.eyebrow,
    overviewHeading:
      typeof d.overviewHeading === 'string' && d.overviewHeading.trim()
        ? d.overviewHeading.trim().slice(0, 200)
        : base.overviewHeading,
    overviewParagraphs: sanitizeStrList(d.overviewParagraphs, base.overviewParagraphs, 1500),
    offerings,
    idealFor: sanitizeStrList(d.idealFor, base.idealFor, 300),
    outcomes: sanitizeStrList(d.outcomes, base.outcomes, 300),
    processSteps: processSteps.length > 0 ? processSteps : base.processSteps,
    faqs: faqs.length > 0 ? faqs : base.faqs,
  };
}

export function sanitizeServiceDetailsMap(raw?: unknown): Record<string, ServiceSubPageDetail> {
  const result: Record<string, ServiceSubPageDetail> = structuredClone(DEFAULT_SERVICE_DETAIL_MAP);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return result;
  }

  for (const [rawSlug, entry] of Object.entries(raw as Record<string, unknown>)) {
    const slug = rawSlug.trim().toLowerCase().slice(0, 120);
    if (!slug) continue;
    result[slug] = sanitizeSingleServiceDetail(entry, result[slug]);
  }

  return result;
}

export function getServiceSubPageDetail(
  service: SkillServiceItem,
  serviceDetailsMap?: Record<string, ServiceSubPageDetail>
): ServiceSubPageDetail {
  const slug = getServiceSlug(service);
  if (serviceDetailsMap && serviceDetailsMap[slug]) {
    return serviceDetailsMap[slug];
  }
  if (DEFAULT_SERVICE_DETAIL_MAP[slug]) {
    return DEFAULT_SERVICE_DETAIL_MAP[slug];
  }

  return buildFallbackServiceDetail(service.title, service.fullDesc || service.shortDesc);
}
