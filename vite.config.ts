import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fetchAllNodes } from './scripts/lab-monitor.ts';

const LOCALHOST_ORIGIN_PATTERN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const REACT_VENDOR_PATTERN = /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/;
const ROUTER_VENDOR_PATTERN = /[\\/]node_modules[\\/](react-router|react-router-dom)[\\/]/;

function labApiPlugin(): Plugin {
  return {
    name: 'lab-cluster-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url && req.url.startsWith('/api/lab-pc-status')) {
          const requestOrigin = req.headers.origin;
          const allowedOrigin =
            requestOrigin && LOCALHOST_ORIGIN_PATTERN.test(requestOrigin)
              ? requestOrigin
              : 'http://localhost:5173';
          res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
          res.setHeader('Vary', 'Origin');

          try {
            const url = new URL(req.url, 'http://localhost');
            const forceRefresh = url.searchParams.get('refresh') === 'true';
            const data = await fetchAllNodes(forceRefresh);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(data));
          } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Internal error';
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: message }));
          }
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), labApiPlugin()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (REACT_VENDOR_PATTERN.test(id)) return 'react-vendor';
          if (ROUTER_VENDOR_PATTERN.test(id)) return 'router';
          return undefined;
        },
      },
    },
  },
});
