import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
 * Extract clean verification token whether user saved a raw token OR pasted a full <meta> tag.
 * @param {unknown} raw
 * @returns {string}
 */
export function extractMetaVerificationToken(raw) {
  if (typeof raw !== 'string') return '';
  const withoutComments = raw.replace(/<!--[\s\S]*?-->/g, '').trim();
  if (!withoutComments) return '';

  if (/<meta\b/i.test(withoutComments)) {
    const contentMatch = withoutComments.match(
      /<meta\b[^>]*?\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i
    );
    const extracted = contentMatch?.[1] ?? contentMatch?.[2] ?? contentMatch?.[3] ?? '';
    return extracted.trim().replace(/[<>"'`\r\n]/g, '').slice(0, 160);
  }

  if (/[<>]/.test(withoutComments)) {
    return '';
  }

  return withoutComments.replace(/["'`\r\n]/g, '').slice(0, 160);
}

/**
 * Escape HTML attribute characters safely.
 * @param {string} value
 * @returns {string}
 */
function escapeHtmlAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Inject verification meta tags into index.html <head> safely.
 * @param {string} html
 * @param {{ gscVerification?: string; bingVerification?: string; isAdminRoute?: boolean }} opts
 * @returns {string}
 */
export function injectVerificationMetaTags(html, opts) {
  if (typeof html !== 'string' || !html) return html;

  const { gscVerification = '', bingVerification = '', isAdminRoute = false } = opts || {};
  const metaLines = [];

  if (isAdminRoute) {
    metaLines.push('    <meta name="robots" content="noindex, nofollow" data-msl-ssr="true" />');
  } else {
    const gscToken = extractMetaVerificationToken(gscVerification);
    const bingToken = extractMetaVerificationToken(bingVerification);

    if (gscToken) {
      metaLines.push(
        `    <meta name="google-site-verification" content="${escapeHtmlAttr(gscToken)}" data-msl-ssr="true" />`
      );
    }
    if (bingToken) {
      metaLines.push(
        `    <meta name="msvalidate.01" content="${escapeHtmlAttr(bingToken)}" data-msl-ssr="true" />`
      );
    }
  }

  if (metaLines.length === 0) {
    return html;
  }

  const block = `\n${metaLines.join('\n')}\n`;
  if (/<\/head>/i.test(html)) {
    return html.replace(/<\/head>/i, `${block}  </head>`);
  }
  return `${metaLines.join('\n')}\n${html}`;
}

/**
 * Read built Vite HTML template from bundle or static deployment fallback.
 * @param {any} req
 * @returns {Promise<string>}
 */
async function loadHtmlTemplate(req) {
  const candidates = [
    path.join(__dirname, '_index.html'),
    path.join(process.cwd(), 'api', '_index.html'),
    path.join(process.cwd(), 'dist', '_app.html'),
    path.join(process.cwd(), 'dist', 'index.html'),
    path.join(process.cwd(), 'index.html'),
  ];

  for (const filePath of candidates) {
    try {
      const content = await readFile(filePath, 'utf8');
      if (content && content.includes('<html')) {
        return content;
      }
    } catch {
      // try next candidate
    }
  }

  const host = req?.headers?.['x-forwarded-host'] || req?.headers?.host;
  if (host) {
    const proto = String(req?.headers?.['x-forwarded-proto'] || 'https')
      .split(',')[0]
      .trim();
    try {
      const response = await fetch(`${proto}://${host}/_app.html`, {
        signal: AbortSignal.timeout(3000),
      });
      if (response.ok) {
        return await response.text();
      }
    } catch {
      // fallback failed
    }
  }

  throw new Error('Unable to locate built index.html template.');
}

/**
 * Fetch saved verification tokens from Supabase REST API without external dependencies.
 * @returns {Promise<{ gscVerification: string; bingVerification: string }>}
 */
async function fetchVerificationTokens() {
  const supabaseUrl = normalizeSupabaseUrl(
    process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
  );
  const supabaseAnonKey = cleanEnvValue(
    process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY
  );

  if (!supabaseUrl || !supabaseAnonKey) {
    return { gscVerification: '', bingVerification: '' };
  }

  try {
    const response = await fetch(
      `${supabaseUrl}/rest/v1/site_settings?id=eq.1&select=tracking`,
      {
        method: 'GET',
        headers: {
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${supabaseAnonKey}`,
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(3500),
      }
    );

    if (!response.ok) {
      return { gscVerification: '', bingVerification: '' };
    }

    const rows = await response.json();
    const tracking = Array.isArray(rows) && rows[0]?.tracking ? rows[0].tracking : {};
    return {
      gscVerification: extractMetaVerificationToken(tracking?.gscVerification),
      bingVerification: extractMetaVerificationToken(tracking?.bingVerification),
    };
  } catch {
    return { gscVerification: '', bingVerification: '' };
  }
}

/**
 * Vercel Serverless Function: Serves Vite SPA HTML with server-side injected verification meta tags.
 * @param {any} req
 * @param {any} res
 */
export default async function handler(req, res) {
  try {
    const rawReqPath = String(
      req?.headers?.['x-vercel-original-path'] ||
        req?.headers?.['x-invoke-path'] ||
        req?.headers?.['x-forwarded-uri'] ||
        req?.url ||
        '/'
    );
    const pathname = rawReqPath.split('?')[0] || '/';
    const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

    const [templateHtml, tokens] = await Promise.all([
      loadHtmlTemplate(req),
      isAdminRoute
        ? Promise.resolve({ gscVerification: '', bingVerification: '' })
        : fetchVerificationTokens(),
    ]);

    const finalHtml = injectVerificationMetaTags(templateHtml, {
      ...tokens,
      isAdminRoute,
    });

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader(
      'Cache-Control',
      isAdminRoute
        ? 'private, no-store, max-age=0'
        : 'public, s-maxage=60, stale-while-revalidate=300'
    );
    return res.status(200).send(finalHtml);
  } catch (err) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res
      .status(500)
      .send('<!doctype html><html><body><h1>Service temporarily unavailable</h1></body></html>');
  }
}
