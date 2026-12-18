import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

export async function createApp() {
  const isProd = process.env.NODE_ENV === 'production';
  const app = express();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'theseus-global' });
  });

  // Mirrors the host-matched redirects in vercel.json: every delphimarkets.com
  // path goes to the "we're Theseus now" page, except that page and its files.
  const DELPHI_HOSTS = new Set(['delphimarkets.com', 'www.delphimarkets.com']);
  const DELPHI_FILES = /^\/(delphi$|delphi\.html$|assets\/|css\/|js\/|favicon\.png$|logo\.png$|@|node_modules\/|src\/)/;

  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const [pathname, query = ''] = req.url.split(/\?(.*)/s);
    const host = (req.headers.host || '').split(':')[0].toLowerCase();
    if (DELPHI_HOSTS.has(host)) {
      if (DELPHI_FILES.test(pathname)) return next();
      const params = new URLSearchParams(query);
      params.set('next', pathname);
      return res.redirect(302, `/delphi?${params}`);
    }
    if (pathname === '/delphi') return res.redirect(302, '/');
    const clean = pathname.replace(/\/+$/, '').replace(/\.html$/, '').replace(/\/index$/, '');
    if (pathname !== '/' && clean !== pathname) {
      return res.redirect(301, (clean || '/') + (query ? `?${query}` : ''));
    }
    if (clean === '/rates' || clean === '/book') {
      return res.redirect(302, `/quote${query ? `?${query}` : ''}`);
    }
    next();
  });

  if (isProd) {
    const dist = path.join(root, 'dist');
    if (!fs.existsSync(dist)) {
      console.error('Run `npm run build` before starting in production.');
      process.exit(1);
    }
    app.use(express.static(dist, { extensions: ['html'], redirect: false }));
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      root,
      appType: 'mpa',
      server: { middlewareMode: true },
    });
    app.use((req, _res, next) => {
      const [pathname, query] = req.url.split(/\?(.*)/s);
      if (pathname !== '/' && fs.existsSync(path.join(root, `${pathname}.html`))) {
        req.url = `${pathname}.html${query ? `?${query}` : ''}`;
      }
      next();
    });
    app.use(vite.middlewares);
  }

  return { app };
}

const isDirectRun =
  process.argv[1] &&
  fileURLToPath(import.meta.url).endsWith(process.argv[1].replace(/.*(?=server)/, ''));

if (isDirectRun) {
  const port = Number(process.env.PORT) || 3000;

  createApp()
    .then(({ app }) => {
      app.listen(port, () => {
        console.log(`[dev] Site http://localhost:${port}`);
      });
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
