/* Contains: Production Express Server entrypoint for VyaparVoice.
   Provides: Connects SQLite, seeds initial data, mounts REST API endpoints,
   provides CORS, health check route for Render, and graceful shutdown. */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDb } from './db/database.js';
import { seedDb } from './db/seed.js';
import { ledgerRouter } from './routes/ledger.js';
import { customerRouter } from './routes/customers.js';
import { reminderRouter } from './routes/reminders.js';
import { productRouter } from './routes/products.js';
import { intentRouter } from './routes/intent.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*', // Allow Vercel frontend, local dev, or any mobile browser
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
}));
app.use(express.json());

// Health Check endpoint (Required for Render & Docker orchestrator health checks)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'VyaparVoice Production Backend',
    database: 'SQLite (WAL Mode)',
    uptime: Math.round(process.uptime()),
    timestamp: Date.now(),
  });
});

// Mount Routes
app.use('/api/ledger', ledgerRouter);
app.use('/api/customers', customerRouter);
app.use('/api/reminders', reminderRouter);
app.use('/api/products', productRouter);
app.use('/api/intent', intentRouter);

// Serve Static Frontend if present (Docker / Unified deployment)
const publicDir = path.join(__dirname, 'public');
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(publicDir, 'index.html'));
  });
} else {
  // Root route fallback when backend runs standalone
  app.get('/', (req, res) => {
    res.json({
      name: 'VyaparVoice REST API Service',
      docs: '/api/health',
      version: '1.0.0',
      endpoints: [
        '/api/health',
        '/api/ledger',
        '/api/customers',
        '/api/reminders',
        '/api/products',
        '/api/intent/parse',
      ],
    });
  });
}

// Initialize Database & Start Server
async function start() {
  try {
    await initDb();
    await seedDb();
    app.listen(PORT, () => {
      console.log(`[VyaparVoice Server] Running in production on port ${PORT}`);
      console.log(`[VyaparVoice Server] Health check available at: http://localhost:${PORT}/api/health`);
    });
  } catch (err) {
    console.error('[VyaparVoice Server] Startup failed:', err);
    process.exit(1);
  }
}

start();
