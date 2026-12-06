import http from 'node:http';
import { fetchAllNodes } from './lab-monitor.ts';

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3001;
const HOST = process.env.HOST?.trim() || '127.0.0.1';
const REFRESH_COOLDOWN_MS = 10_000;

const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
];

const allowedOrigins = new Set(
  process.env.ALLOWED_ORIGIN
    ? process.env.ALLOWED_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
    : DEFAULT_ALLOWED_ORIGINS
);

let lastRefreshTime = 0;

function applyCorsHeaders(req: http.IncomingMessage, res: http.ServerResponse): boolean {
  const origin = req.headers.origin;
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Vary', 'Origin');

  if (origin && allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return true;
  }

  return !origin;
}

const server = http.createServer(async (req, res) => {
  const originAllowed = applyCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.writeHead(originAllowed ? 204 : 403);
    res.end();
    return;
  }

  if (req.method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    return;
  }

  const url = new URL(req.url || '/', `http://${HOST}:${PORT}`);

  if (url.pathname === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', timestamp: new Date().toISOString() }));
    return;
  }

  if (url.pathname === '/api/lab-pc-status' || url.pathname === '/status') {
    const forceRefresh = url.searchParams.get('refresh') === 'true';
    const now = Date.now();

    if (forceRefresh) {
      const elapsed = now - lastRefreshTime;
      if (elapsed < REFRESH_COOLDOWN_MS) {
        const retryAfterSec = Math.max(1, Math.ceil((REFRESH_COOLDOWN_MS - elapsed) / 1000));
        res.writeHead(429, {
          'Content-Type': 'application/json',
          'Retry-After': String(retryAfterSec),
        });
        res.end(JSON.stringify({ error: 'Refresh cooldown active. Please try again shortly.' }));
        return;
      }
      lastRefreshTime = now;
    }

    try {
      const data = await fetchAllNodes(forceRefresh);
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(data));
    } catch (err: unknown) {
      console.error('Failed to fetch lab cluster status:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Internal Server Error' }));
    }
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }));
});

server.listen(PORT, HOST, () => {
  console.log(`Lab monitor API server running on http://${HOST}:${PORT}/api/lab-pc-status`);
});

function shutdown(signal: string) {
  console.log(`Received ${signal}, shutting down lab monitor API server...`);
  server.close(() => {
    process.exit(0);
  });
  setTimeout(() => {
    process.exit(1);
  }, 5000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
