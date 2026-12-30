import express, { type Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { apiRouter } from './routes/api.js';

function getAllowedOrigins(): string[] {
  const candidates = [
    process.env.APP_URL,
    process.env.RENDER_EXTERNAL_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
  ];
  const origins: string[] = [];
  for (const raw of candidates) {
    if (!raw) continue;
    try {
      origins.push(new URL(raw).origin);
    } catch {
      // ignore invalid URLs
    }
  }
  return origins;
}

/**
 * Shared Express API application used by both the long-running Node server
 * (local dev, Render, Docker) and Vercel Serverless Functions (/api/index.ts).
 */
export function createApiApp(): Express {
  const app = express();
  app.set('trust proxy', 1);

  // Security headers compatible with Vite dev, Render, Vercel, and embedded preview iframes
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      frameguard: false,
    })
  );

  // Strict CORS allowlist covering localhost, AI Studio (.run.app), Render (.onrender.com), Vercel (.vercel.app), and configured URLs
  const configuredOrigins = getAllowedOrigins();
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        try {
          const parsed = new URL(origin);
          if (
            parsed.hostname === 'localhost' ||
            parsed.hostname === '127.0.0.1' ||
            parsed.hostname.endsWith('.run.app') ||
            parsed.hostname.endsWith('.onrender.com') ||
            parsed.hostname.endsWith('.vercel.app') ||
            configuredOrigins.includes(parsed.origin)
          ) {
            return callback(null, true);
          }
        } catch {
          return callback(null, false);
        }
        return callback(null, false);
      },
      credentials: true,
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  app.use('/api/v1', apiRouter);

  // Ensure unknown API routes always return JSON 404 instead of HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ success: false, message: 'API endpoint not found.' });
  });

  return app;
}
