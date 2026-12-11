import 'dotenv/config';
import express from 'express';
import fs from 'node:fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { createApiApp } from './server/app';
import { store } from './server/store';
import { extractMetaVerificationToken } from './src/utils/trackingParsers';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function escapeHtmlAttr(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function injectVerificationTags(html: string, reqPath: string): Promise<string> {
  const isAdminRoute = reqPath === '/admin' || reqPath.startsWith('/admin/');
  if (isAdminRoute) {
    return html.replace(
      /<\/head>/i,
      '\n    <meta name="robots" content="noindex, nofollow" data-msl-ssr="true" />\n  </head>'
    );
  }

  try {
    const tracking = await store.getTracking();
    const gscToken = extractMetaVerificationToken(tracking.gscVerification);
    const bingToken = extractMetaVerificationToken(tracking.bingVerification);

    const metaLines: string[] = [];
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

    if (metaLines.length > 0 && /<\/head>/i.test(html)) {
      return html.replace(/<\/head>/i, `\n${metaLines.join('\n')}\n  </head>`);
    }
  } catch {
    // serve base HTML gracefully on store failure
  }

  return html;
}

async function startServer() {
  const app = createApiApp();

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use(async (req, res, next) => {
      if (
        req.method !== 'GET' ||
        req.path.startsWith('/api') ||
        req.path.startsWith('/@') ||
        req.path.startsWith('/src/') ||
        req.path.startsWith('/node_modules/') ||
        path.extname(req.path) !== ''
      ) {
        return next();
      }

      const accept = String(req.headers.accept || '');
      if (accept && !accept.includes('text/html') && !accept.includes('*/*')) {
        return next();
      }

      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        const rawTemplate = await fs.readFile(indexPath, 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        const finalHtml = await injectVerificationTags(transformed, req.path);
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(finalHtml);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath, { index: false }));
    app.get('*', async (req, res) => {
      try {
        const rawHtml = await fs.readFile(path.join(distPath, 'index.html'), 'utf8');
        const finalHtml = await injectVerificationTags(rawHtml, req.path);
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).send(finalHtml);
      } catch {
        res.sendFile(path.join(distPath, 'index.html'));
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Maruf Scale Labs server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
