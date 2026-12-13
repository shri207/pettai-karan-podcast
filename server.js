import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const PODCAST_FEED_URL = 'https://anchor.fm/s/1197261a8/podcast/rss';

// Proxy the podcast RSS feed (mirrors the original /_redirects rule)
app.get('/api/podcast-feed', async (_req, res) => {
  try {
    const upstream = await fetch(PODCAST_FEED_URL, {
      headers: { Accept: 'application/rss+xml, application/xml, text/xml, */*' },
      signal: AbortSignal.timeout(15000),
    });

    if (!upstream.ok) {
      return res.status(502).type('text/plain').send('Upstream podcast feed unavailable');
    }

    const xml = await upstream.text();
    res.set('Cache-Control', 'no-cache');
    return res.type('application/xml; charset=utf-8').send(xml);
  } catch {
    return res.status(502).type('text/plain').send('Failed to fetch podcast feed');
  }
});

// Prevent serving server/config files directly
const blockedPaths = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/_redirects',
]);

app.use((req, res, next) => {
  if (blockedPaths.has(req.path) || req.path.startsWith('/node_modules/')) {
    return res.status(404).send('Not found');
  }
  return next();
});

// Serve static assets from the project root
app.use(express.static(__dirname, { dotfiles: 'ignore' }));

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Pettai Karan Podcast server running at http://0.0.0.0:${PORT}`);
});
