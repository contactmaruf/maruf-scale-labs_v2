const DEFAULT_BASE_URL = 'https://maruf-scale-labs.vercel.app';

const DEFAULT_SERVICE_SLUGS = [
  'ai-solutions-automation',
  'digital-marketing-growth',
  'video-production-creative-content',
  'website-design-development',
  'software-as-a-service-saas',
  'brand-design',
];

const DEFAULT_PROJECT_TITLES = [
  'AI-Powered Workflow Concept',
  'Premium Beverage Advertising Campaign',
  'Corporate Website Redesign',
  'Social Media Marketing Campaign',
  'Motion Graphics Brand Explainer',
  'High-Converting Landing Page Concept',
];

const DEFAULT_BLOG_POSTS = [
  { slug: 'how-small-teams-use-ai-workflow-automation', publishedAt: '2026-11-18' },
  { slug: 'technical-seo-checklist-modern-business-websites', publishedAt: '2026-11-12' },
  { slug: 'short-form-brand-video-retention-first-three-seconds', publishedAt: '2026-11-05' },
  { slug: 'why-fast-loading-corporate-websites-convert-better', publishedAt: '2026-10-29' },
  { slug: 'human-editing-in-ai-assisted-content-workflows', publishedAt: '2026-10-21' },
  { slug: 'b2b-landing-page-copy-that-answers-real-questions', publishedAt: '2026-10-14' },
  { slug: 'motion-graphics-for-explaining-complex-software', publishedAt: '2026-10-06' },
  { slug: 'mobile-first-navigation-design-for-service-businesses', publishedAt: '2026-09-28' },
  { slug: 'organic-search-vs-paid-ads-budget-balance', publishedAt: '2026-09-19' },
  { slug: 'preparing-business-data-before-ai-integration', publishedAt: '2026-09-10' },
];

const RESERVED_SLUGS = new Set([
  'home',
  'about',
  'services',
  'portfolio',
  'blog',
  'contact',
  'privacy',
  'privacy-policy',
  'terms',
  'terms-of-service',
  'refund-policy',
  'admin',
  'api',
  'sitemap.xml',
  'robots.txt',
]);

/**
 * Clean quoted or whitespace-padded environment variable values.
 * @param {string | undefined} raw
 * @returns {string}
 */
function cleanEnvValue(raw) {
  return String(raw || '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .trim()
    .replace(/^["'`]+|["'`]+$/g, '')
    .trim();
}

/**
 * Normalize Supabase base origin safely.
 * @param {string | undefined} raw
 * @returns {string}
 */
function normalizeSupabaseUrl(raw) {
  let cleaned = cleanEnvValue(raw);
  if (!cleaned) return '';

  const markdownLink = cleaned.match(/^\[[^\]]+\]\(([^)]+)\)$/);
  if (markdownLink && markdownLink[1]) {
    cleaned = cleanEnvValue(markdownLink[1]);
  }

  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(cleaned)) {
    cleaned = `https://${cleaned.replace(/^\/+/, '')}`;
  }

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    return parsed.origin;
  } catch {
    return '';
  }
}

/**
 * Escape XML entities for <loc> and <lastmod>.
 * @param {string} value
 * @returns {string}
 */
function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Convert title into URL-safe slug matching src/utils/serviceSlug.ts.
 * @param {string} title
 * @returns {string}
 */
function slugifyTitle(title) {
  return String(title || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/**
 * Normalize custom page / blog slug.
 * @param {unknown} raw
 * @returns {string}
 */
function sanitizeSlug(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/**
 * Format arbitrary timestamp/date string into YYYY-MM-DD.
 * @param {unknown} rawDate
 * @param {string} fallbackDate
 * @returns {string}
 */
function formatLastMod(rawDate, fallbackDate) {
  if (typeof rawDate !== 'string' || !rawDate.trim()) {
    return fallbackDate;
  }
  const isoMatch = rawDate.trim().match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) {
    return isoMatch[1];
  }
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) {
    return fallbackDate;
  }
  return parsed.toISOString().split('T')[0];
}

/**
 * Query Supabase PostgREST endpoint without external dependencies.
 * Returns null gracefully if table does not exist, RLS blocks, or network times out.
 * @param {string} supabaseUrl
 * @param {string} anonKey
 * @param {string} pathWithQuery
 * @returns {Promise<any[] | null>}
 */
async function querySupabaseRest(supabaseUrl, anonKey, pathWithQuery) {
  if (!supabaseUrl || !anonKey) return null;

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/${pathWithQuery}`, {
      method: 'GET',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(4500),
    });

    if (!response.ok) {
      return null;
    }

    const json = await response.json();
    return Array.isArray(json) ? json : null;
  } catch {
    return null;
  }
}

/**
 * Vercel Serverless Function: Future-Proof Dynamic XML Sitemap Generator
 * @param {any} _req
 * @param {any} res
 */
export default async function handler(_req, res) {
  const baseUrl = DEFAULT_BASE_URL;
  const today = new Date().toISOString().split('T')[0];

  const supabaseUrl = normalizeSupabaseUrl(
    process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
  );
  const supabaseAnonKey = cleanEnvValue(
    process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY
  );

  // Query both standalone optional tables (pages, blog_posts, blogs) and core CMS tables in parallel
  const [
    pagesRows,
    blogPostsRows,
    blogsTableRows,
    settingsRows,
    skillsRows,
    projectsRows,
  ] = await Promise.all([
    querySupabaseRest(
      supabaseUrl,
      supabaseAnonKey,
      'pages?is_published=eq.true&select=slug,updated_at'
    ),
    querySupabaseRest(
      supabaseUrl,
      supabaseAnonKey,
      'blog_posts?is_published=eq.true&select=slug,updated_at'
    ),
    querySupabaseRest(
      supabaseUrl,
      supabaseAnonKey,
      'blogs?is_published=eq.true&select=slug,updated_at'
    ),
    querySupabaseRest(
      supabaseUrl,
      supabaseAnonKey,
      'site_settings?id=eq.1&select=custom_pages,blogs,updated_at'
    ),
    querySupabaseRest(
      supabaseUrl,
      supabaseAnonKey,
      'skills_services?select=id,title,created_at&order=sort_order.asc'
    ),
    querySupabaseRest(
      supabaseUrl,
      supabaseAnonKey,
      'projects?select=id,title,created_at&order=created_at.desc'
    ),
  ]);

  const settingsRow = settingsRows && settingsRows[0] ? settingsRows[0] : null;
  const settingsUpdated = formatLastMod(settingsRow?.updated_at, today);

  const latestProjectDate =
    projectsRows && projectsRows[0]?.created_at
      ? formatLastMod(projectsRows[0].created_at, today)
      : settingsUpdated;

  /** @type {Map<string, { loc: string; lastmod: string; changefreq: string; priority: string }>} */
  const urlMap = new Map();

  /**
   * @param {string} routePath
   * @param {{ lastmod?: string; changefreq?: string; priority?: string }} [meta]
   */
  const addRoute = (routePath, meta = {}) => {
    const cleanPath = routePath === '/' ? '/' : `/${String(routePath).replace(/^\/+/, '')}`;
    if (cleanPath === '/admin' || cleanPath.startsWith('/admin/')) return;
    if (cleanPath === '/privacy' || cleanPath === '/terms') return;

    const loc = `${baseUrl}${cleanPath === '/' ? '' : cleanPath}`;
    if (urlMap.has(loc)) return;

    urlMap.set(loc, {
      loc,
      lastmod: meta.lastmod || today,
      changefreq: meta.changefreq || 'weekly',
      priority: meta.priority || '0.8',
    });
  };

  // 1. Core static routes
  addRoute('/', { lastmod: settingsUpdated, changefreq: 'weekly', priority: '1.0' });
  addRoute('/about', { lastmod: settingsUpdated, changefreq: 'monthly', priority: '0.8' });
  addRoute('/about/firoj-mahmud-maruf', { lastmod: settingsUpdated, changefreq: 'monthly', priority: '0.8' });
  addRoute('/services', { lastmod: settingsUpdated, changefreq: 'weekly', priority: '0.9' });
  addRoute('/portfolio', { lastmod: latestProjectDate, changefreq: 'weekly', priority: '0.9' });
  addRoute('/blog', { lastmod: settingsUpdated, changefreq: 'weekly', priority: '0.8' });
  addRoute('/contact', { lastmod: settingsUpdated, changefreq: 'monthly', priority: '0.8' });
  addRoute('/privacy-policy', { lastmod: settingsUpdated, changefreq: 'yearly', priority: '0.4' });
  addRoute('/terms-of-service', { lastmod: settingsUpdated, changefreq: 'yearly', priority: '0.4' });
  addRoute('/refund-policy', { lastmod: settingsUpdated, changefreq: 'yearly', priority: '0.4' });

  // 2. Dynamic + fallback service sub-pages (/services/:slug)
  if (Array.isArray(skillsRows) && skillsRows.length > 0) {
    for (const row of skillsRows) {
      const slug = slugifyTitle(row?.title);
      if (slug) {
        addRoute(`/services/${slug}`, {
          lastmod: formatLastMod(row?.created_at, settingsUpdated),
          changefreq: 'weekly',
          priority: '0.8',
        });
      }
    }
  }
  for (const slug of DEFAULT_SERVICE_SLUGS) {
    addRoute(`/services/${slug}`, {
      lastmod: settingsUpdated,
      changefreq: 'weekly',
      priority: '0.8',
    });
  }

  // 3. Dynamic + fallback project pages (/portfolio/:slug)
  if (Array.isArray(projectsRows) && projectsRows.length > 0) {
    for (const project of projectsRows) {
      const slug = slugifyTitle(project?.title);
      if (slug) {
        addRoute(`/portfolio/${slug}`, {
          lastmod: formatLastMod(project?.created_at, settingsUpdated),
          changefreq: 'monthly',
          priority: '0.7',
        });
      }
    }
  } else {
    for (const title of DEFAULT_PROJECT_TITLES) {
      const slug = slugifyTitle(title);
      if (slug) {
        addRoute(`/portfolio/${slug}`, {
          lastmod: settingsUpdated,
          changefreq: 'monthly',
          priority: '0.7',
        });
      }
    }
  }

  // 4. Published custom pages from standalone `pages` table (if present) and `site_settings.custom_pages`
  if (Array.isArray(pagesRows)) {
    for (const page of pagesRows) {
      const slug = sanitizeSlug(page?.slug);
      if (slug && !RESERVED_SLUGS.has(slug)) {
        addRoute(`/${slug}`, {
          lastmod: formatLastMod(page?.updated_at, today),
          changefreq: 'weekly',
          priority: '0.8',
        });
      }
    }
  }

  if (Array.isArray(settingsRow?.custom_pages)) {
    for (const page of settingsRow.custom_pages) {
      if (page && (page.published === false || page.is_published === false)) continue;
      const slug = sanitizeSlug(page?.slug);
      if (slug && !RESERVED_SLUGS.has(slug)) {
        addRoute(`/${slug}`, {
          lastmod: formatLastMod(page?.updatedAt || page?.updated_at, settingsUpdated),
          changefreq: 'weekly',
          priority: '0.8',
        });
      }
    }
  }

  // 5. All published blog articles (/blog/:slug) — Supabase tables + site_settings.blogs + built-in fallback blogs
  for (const rows of [blogPostsRows, blogsTableRows]) {
    if (Array.isArray(rows)) {
      for (const post of rows) {
        const slug = sanitizeSlug(post?.slug);
        if (slug) {
          addRoute(`/blog/${slug}`, {
            lastmod: formatLastMod(post?.updated_at || post?.published_at, today),
            changefreq: 'monthly',
            priority: '0.7',
          });
        }
      }
    }
  }

  if (Array.isArray(settingsRow?.blogs) && settingsRow.blogs.length > 0) {
    for (const post of settingsRow.blogs) {
      if (post && (post.published === false || post.is_published === false)) continue;
      const slug = sanitizeSlug(post?.slug);
      if (slug) {
        addRoute(`/blog/${slug}`, {
          lastmod: formatLastMod(post?.updatedAt || post?.publishedAt, settingsUpdated),
          changefreq: 'monthly',
          priority: '0.7',
        });
      }
    }
  } else {
    for (const post of DEFAULT_BLOG_POSTS) {
      addRoute(`/blog/${post.slug}`, {
        lastmod: post.publishedAt,
        changefreq: 'monthly',
        priority: '0.7',
      });
    }
  }

  const entries = Array.from(urlMap.values());
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${escapeXml(entry.lastmod)}</lastmod>
    <changefreq>${escapeXml(entry.changefreq)}</changefreq>
    <priority>${escapeXml(entry.priority)}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  return res.status(200).send(xml);
}
