import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import { store } from './store';
import { getServiceSlug } from '../src/utils/serviceSlug';
import {
  extractGa4Id,
  extractGtmId,
  extractMetaPixelId,
  extractMetaVerificationToken,
} from '../src/utils/trackingParsers';

interface AuthenticatedRequest extends Request {
  adminEmail?: string;
  accessToken?: string;
}

function extractBearerToken(req: Request): string {
  const auth = req.headers.authorization;
  if (!auth || typeof auth !== 'string') return '';
  if (!auth.startsWith('Bearer ')) return '';
  return auth.slice(7).trim();
}

async function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    // Always use 401 (never 403) so reverse proxies do not intercept JSON API responses with HTML pages
    return res
      .status(401)
      .json({ error: 'Authentication required. Please sign in to the Admin Dashboard.' });
  }

  const user = await store.verifySupabaseUser(token);
  if (!user) {
    return res
      .status(401)
      .json({ error: 'Invalid or expired admin session. Please sign in again.' });
  }

  req.adminEmail = user.email;
  req.accessToken = token;
  return next();
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function resolveBaseUrl(req: Request, canonicalUrl?: string): string {
  if (canonicalUrl && /^https?:\/\//i.test(canonicalUrl)) {
    return canonicalUrl.replace(/\/+$/, '');
  }
  if (process.env.APP_URL && /^https?:\/\//i.test(process.env.APP_URL)) {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/^https?:\/\//i, '').replace(/\/+$/, '')}`;
  }
  const forwardedProto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim();
  const proto = forwardedProto || req.protocol || 'http';
  const host = req.get('host') || 'localhost:3000';
  return `${proto}://${host}`;
}

function sendRouteError(res: Response, err: unknown, fallback: string) {
  const msg = err instanceof Error ? err.message : fallback;
  return res.status(400).json({ error: msg });
}

export function createApiApp(): express.Express {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      contactApi: true,
      cmsApi: true,
      supabaseConfigured: store.isConfigured(),
    });
  });

  // --- Supabase Admin Session & Status ---
  app.get('/api/admin/status', (_req, res) => {
    const configured = store.isConfigured();
    res.json({
      configured,
      viaEnv: configured,
      provider: 'supabase',
    });
  });

  app.get('/api/admin/session', async (req, res) => {
    const token = extractBearerToken(req);
    const user = await store.verifySupabaseUser(token);
    if (!user) {
      return res.json({ authenticated: false });
    }
    return res.json({ authenticated: true, email: user.email });
  });

  app.post('/api/admin/logout', (_req, res) => {
    return res.json({ ok: true });
  });

  // --- Aggregated Public Bootstrap ---
  app.get('/api/site', async (_req, res) => {
    try {
      const data = await store.getBootstrap();
      res.json(data);
    } catch (err) {
      sendRouteError(res, err, 'Failed to load site data.');
    }
  });

  // --- Profile ---
  app.get('/api/profile', async (_req, res) => {
    const profile = await store.getProfile();
    res.json(profile);
  });

  app.put('/api/profile', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const updated = await store.updateProfile(req.body ?? {}, req.accessToken || '');
      res.json(updated);
    } catch (err) {
      sendRouteError(res, err, 'Failed to update profile.');
    }
  });

  // --- Projects ---
  app.get('/api/projects', async (_req, res) => {
    const projects = await store.listProjects();
    res.json(projects);
  });

  app.post('/api/projects', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const body = req.body ?? {};
      if (typeof body.title !== 'string' || body.title.trim().length < 2) {
        return res.status(400).json({ error: 'Project title is required (at least 2 characters).' });
      }
      const created = await store.createProject(body, req.accessToken || '');
      return res.status(201).json(created);
    } catch (err) {
      return sendRouteError(res, err, 'Failed to create project.');
    }
  });

  app.put('/api/projects/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const updated = await store.updateProject(
        req.params.id,
        req.body ?? {},
        req.accessToken || ''
      );
      if (!updated) {
        return res.status(404).json({ error: 'Project not found.' });
      }
      return res.json(updated);
    } catch (err) {
      return sendRouteError(res, err, 'Failed to update project.');
    }
  });

  app.delete('/api/projects/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const deleted = await store.deleteProject(req.params.id, req.accessToken || '');
      if (!deleted) {
        return res.status(404).json({ error: 'Project not found.' });
      }
      return res.json({ ok: true });
    } catch (err) {
      return sendRouteError(res, err, 'Failed to delete project.');
    }
  });

  // --- Skills & Services ---
  app.get('/api/skills', async (_req, res) => {
    const skills = await store.listSkills();
    res.json(skills);
  });

  app.post('/api/skills', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const body = req.body ?? {};
      if (typeof body.title !== 'string' || body.title.trim().length < 2) {
        return res
          .status(400)
          .json({ error: 'Skill/service title is required (at least 2 characters).' });
      }
      const created = await store.createSkill(body, req.accessToken || '');
      return res.status(201).json(created);
    } catch (err) {
      return sendRouteError(res, err, 'Failed to create service.');
    }
  });

  app.put('/api/skills/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const updated = await store.updateSkill(
        req.params.id,
        req.body ?? {},
        req.accessToken || ''
      );
      if (!updated) {
        return res.status(404).json({ error: 'Service item not found.' });
      }
      return res.json(updated);
    } catch (err) {
      return sendRouteError(res, err, 'Failed to update service.');
    }
  });

  app.delete('/api/skills/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const deleted = await store.deleteSkill(req.params.id, req.accessToken || '');
      if (!deleted) {
        return res.status(404).json({ error: 'Service item not found.' });
      }
      return res.json({ ok: true });
    } catch (err) {
      return sendRouteError(res, err, 'Failed to delete service.');
    }
  });

  // --- Built-in Pages Content Editor ---
  app.get('/api/pages-content', async (_req, res) => {
    const pagesContent = await store.getPagesContent();
    res.json(pagesContent);
  });

  app.put('/api/pages-content', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const updated = await store.updatePagesContent(req.body ?? {}, req.accessToken || '');
      res.json(updated);
    } catch (err) {
      sendRouteError(res, err, 'Failed to update page content.');
    }
  });

  // --- Custom Pages Builder ---
  app.get('/api/pages', async (_req, res) => {
    const pages = await store.listCustomPages();
    res.json(pages);
  });

  app.post('/api/pages', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const created = await store.createCustomPage(req.body ?? {}, req.accessToken || '');
      if ('error' in created) {
        return res.status(400).json({ error: created.error });
      }
      return res.status(201).json(created);
    } catch (err) {
      return sendRouteError(res, err, 'Failed to create custom page.');
    }
  });

  app.put('/api/pages/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const updated = await store.updateCustomPage(
        req.params.id,
        req.body ?? {},
        req.accessToken || ''
      );
      if (!updated) {
        return res.status(404).json({ error: 'Custom page not found.' });
      }
      if ('error' in updated) {
        return res.status(400).json({ error: updated.error });
      }
      return res.json(updated);
    } catch (err) {
      return sendRouteError(res, err, 'Failed to update custom page.');
    }
  });

  app.delete('/api/pages/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const deleted = await store.deleteCustomPage(req.params.id, req.accessToken || '');
      if (!deleted) {
        return res.status(404).json({ error: 'Custom page not found.' });
      }
      return res.json({ ok: true });
    } catch (err) {
      return sendRouteError(res, err, 'Failed to delete custom page.');
    }
  });

  // --- Blog Posts CRUD ---
  app.get('/api/blogs', async (_req, res) => {
    const blogs = await store.listBlogs();
    res.json(blogs);
  });

  app.post('/api/blogs', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const created = await store.createBlog(req.body ?? {}, req.accessToken || '');
      if ('error' in created) {
        return res.status(400).json({ error: created.error });
      }
      return res.status(201).json(created);
    } catch (err) {
      return sendRouteError(res, err, 'Failed to create blog post.');
    }
  });

  app.put('/api/blogs/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const updated = await store.updateBlog(
        req.params.id,
        req.body ?? {},
        req.accessToken || ''
      );
      if (!updated) {
        return res.status(404).json({ error: 'Article not found.' });
      }
      if ('error' in updated) {
        return res.status(400).json({ error: updated.error });
      }
      return res.json(updated);
    } catch (err) {
      return sendRouteError(res, err, 'Failed to update blog post.');
    }
  });

  app.delete('/api/blogs/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const deleted = await store.deleteBlog(req.params.id, req.accessToken || '');
      if (!deleted) {
        return res.status(404).json({ error: 'Article not found.' });
      }
      return res.json({ ok: true });
    } catch (err) {
      return sendRouteError(res, err, 'Failed to delete blog post.');
    }
  });

  // --- SEO Settings ---
  app.get('/api/seo', async (_req, res) => {
    const seo = await store.getSeo();
    res.json(seo);
  });

  app.put('/api/seo', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const updated = await store.updateSeo(req.body ?? {}, req.accessToken || '');
      res.json(updated);
    } catch (err) {
      sendRouteError(res, err, 'Failed to update SEO settings.');
    }
  });

  // --- Tracking & Analytics ---
  app.get('/api/tracking', async (_req, res) => {
    const tracking = await store.getTracking();
    res.json(tracking);
  });

  app.put('/api/tracking', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const body = req.body ?? {};
      const rawGtm = typeof body.gtmId === 'string' ? body.gtmId.trim() : '';
      const rawGa4 = typeof body.ga4Id === 'string' ? body.ga4Id.trim() : '';
      const rawPixel = typeof body.metaPixelId === 'string' ? body.metaPixelId.trim() : '';
      const rawGsc = typeof body.gscVerification === 'string' ? body.gscVerification.trim() : '';
      const rawBing = typeof body.bingVerification === 'string' ? body.bingVerification.trim() : '';

      const gtmId = rawGtm ? extractGtmId(rawGtm) : '';
      const ga4Id = rawGa4 ? extractGa4Id(rawGa4) : '';
      const metaPixelId = rawPixel ? extractMetaPixelId(rawPixel) : '';
      const gscVerification = rawGsc ? extractMetaVerificationToken(rawGsc) : '';
      const bingVerification = rawBing ? extractMetaVerificationToken(rawBing) : '';

      if (rawGtm && !gtmId) {
        return res
          .status(400)
          .json({ error: 'Could not find a valid Google Tag Manager ID (expected GTM-XXXXXXX).' });
      }
      if (rawGa4 && !ga4Id) {
        return res
          .status(400)
          .json({ error: 'Could not find a valid GA4 Measurement ID (expected G-XXXXXXXXXX).' });
      }
      if (rawPixel && !metaPixelId) {
        return res
          .status(400)
          .json({ error: 'Could not find a valid numeric Meta Pixel ID.' });
      }
      if (rawGsc && !gscVerification) {
        return res
          .status(400)
          .json({ error: 'Could not parse a valid Google Search Console verification token.' });
      }
      if (rawBing && !bingVerification) {
        return res
          .status(400)
          .json({ error: 'Could not parse a valid Bing Webmaster verification token.' });
      }

      const normalizedPayload = {
        ...body,
        ...(typeof body.gtmId === 'string' ? { gtmId } : {}),
        ...(typeof body.ga4Id === 'string' ? { ga4Id } : {}),
        ...(typeof body.metaPixelId === 'string' ? { metaPixelId } : {}),
        ...(typeof body.gscVerification === 'string' ? { gscVerification } : {}),
        ...(typeof body.bingVerification === 'string' ? { bingVerification } : {}),
      };

      const updated = await store.updateTracking(normalizedPayload, req.accessToken || '');
      return res.json(updated);
    } catch (err) {
      return sendRouteError(res, err, 'Failed to update tracking settings.');
    }
  });

  // --- Contact Form Submission (Public) & Messages Inbox (Admin Only) ---
  app.post('/api/contact', async (req, res) => {
    try {
      const body = req.body ?? {};
      const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
      const workEmail = typeof body.workEmail === 'string' ? body.workEmail.trim() : '';
      const companyName = typeof body.companyName === 'string' ? body.companyName.trim() : '';
      const service =
        typeof body.service === 'string' ? body.service.trim() : 'AI Solutions & Automation';
      const budget = typeof body.budget === 'string' ? body.budget.trim() : '';
      const message = typeof body.message === 'string' ? body.message.trim() : '';

      if (fullName.length < 2 || fullName.length > 120) {
        return res
          .status(400)
          .json({ error: 'Please provide a valid full name (at least 2 characters).' });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(workEmail) || workEmail.length > 180) {
        return res.status(400).json({ error: 'Please provide a valid work email address.' });
      }

      if (message.length < 10 || message.length > 4000) {
        return res
          .status(400)
          .json({ error: 'Please include at least 10 characters of project details.' });
      }

      const referenceId = `MSL-${Date.now().toString(36).toUpperCase()}`;
      const submittedAt = new Date().toISOString();

      await store.addMessage({
        referenceId,
        fullName,
        workEmail,
        companyName: companyName.slice(0, 120),
        service: service.slice(0, 120),
        budget: budget.slice(0, 80),
        message,
        submittedAt,
      });

      return res.status(201).json({
        ok: true,
        referenceId,
        submittedAt,
        message: 'Project inquiry received successfully.',
      });
    } catch (err) {
      return sendRouteError(res, err, 'Unable to submit your inquiry right now.');
    }
  });

  app.get('/api/messages', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const messages = await store.listMessages(req.accessToken || '');
      res.json(messages);
    } catch (err) {
      sendRouteError(res, err, 'Failed to fetch messages.');
    }
  });

  app.patch('/api/messages/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const read = Boolean(req.body?.read);
      const updated = await store.updateMessageRead(
        req.params.id,
        read,
        req.accessToken || ''
      );
      if (!updated) {
        return res.status(404).json({ error: 'Message not found.' });
      }
      return res.json(updated);
    } catch (err) {
      return sendRouteError(res, err, 'Failed to update message.');
    }
  });

  app.delete('/api/messages/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const deleted = await store.deleteMessage(req.params.id, req.accessToken || '');
      if (!deleted) {
        return res.status(404).json({ error: 'Message not found.' });
      }
      return res.json({ ok: true });
    } catch (err) {
      return sendRouteError(res, err, 'Failed to delete message.');
    }
  });

  // --- Dynamic SEO: sitemap.xml (/api/sitemap) & robots.txt ---
  const handleSitemap = async (req: Request, res: Response) => {
    const [seo, blogs, customPages, skills, projects] = await Promise.all([
      store.getSeo(),
      store.listBlogs(),
      store.listCustomPages(),
      store.listSkills(),
      store.listProjects(),
    ]);
    const baseUrl = resolveBaseUrl(req, seo.canonicalUrl);
    const today = new Date().toISOString().split('T')[0];

    const corePaths = [
      '/',
      '/about',
      '/services',
      '/portfolio',
      '/blog',
      '/contact',
      '/privacy-policy',
      '/terms-of-service',
      '/refund-policy',
    ];
    const servicePaths = skills.map((s) => `/services/${getServiceSlug(s)}`);
    const projectPaths = projects.map((p) => `/portfolio/${getServiceSlug({ title: p.title })}`);
    const customPaths = customPages.filter((p) => p.published).map((p) => `/${p.slug}`);
    const blogPaths = blogs.map((b) => `/blog/${b.slug}`);
    const urls = Array.from(
      new Set([...corePaths, ...servicePaths, ...projectPaths, ...customPaths, ...blogPaths])
    );

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map(
        (route, idx) =>
          `  <url>\n    <loc>${escapeXml(`${baseUrl}${route === '/' ? '' : route}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${
            idx === 0 ? '1.0' : idx < corePaths.length + servicePaths.length + customPaths.length ? '0.8' : '0.7'
          }</priority>\n  </url>`
      )
      .join('\n')}\n</urlset>`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.send(xml);
  };

  app.get('/sitemap.xml', handleSitemap);
  app.get('/api/sitemap', handleSitemap);

  app.get('/robots.txt', async (req, res) => {
    const seo = await store.getSeo();
    const baseUrl = resolveBaseUrl(req, seo.canonicalUrl);
    const directives = [
      'User-agent: *',
      seo.robotsIndex ? 'Allow: /' : 'Disallow: /',
      'Disallow: /admin',
      '',
      `Sitemap: ${baseUrl}/sitemap.xml`,
    ];
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(`${directives.join('\n')}\n`);
  });

  // --- Legal Shortcut Redirects ---
  app.get(['/privacy', '/privacy/'], (_req, res) => {
    res.redirect(301, '/privacy-policy');
  });

  app.get(['/terms', '/terms/'], (_req, res) => {
    res.redirect(301, '/terms-of-service');
  });

  return app;
}
