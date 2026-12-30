import { createApiApp } from '../server/app.js';

// Vercel Serverless Function entry point handling all /api/* requests.
const app = createApiApp();

export default app;
