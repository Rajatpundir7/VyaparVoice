/* VyaparVoice production server with hybrid NLP + optional Sarvam speech. */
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
import { voiceRouter } from './routes/voice.js';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 5000;
app.use(cors({ origin:'*', methods:['GET','POST','PATCH','DELETE','OPTIONS'] }));
app.use(express.json({ limit:'12mb' }));
app.get('/api/health', (req,res) => res.json({ status:'ok', service:'VyaparVoice', database:'SQLite (WAL Mode)', ai:{ nlp:process.env.GEMINI_API_KEY?'gemini':'deterministic-fallback', speech:process.env.SARVAM_API_KEY?'sarvam-saaras-v4':'browser-web-speech' }, uptime:Math.round(process.uptime()), timestamp:Date.now() }));
app.use('/api/ledger', ledgerRouter);
app.use('/api/customers', customerRouter);
app.use('/api/reminders', reminderRouter);
app.use('/api/products', productRouter);
app.use('/api/intent', intentRouter);
app.use('/api/voice', voiceRouter);
const publicDir = path.join(__dirname,'public');
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
  app.get('*',(req,res,next)=>{ if(req.path.startsWith('/api')) return next(); res.sendFile(path.join(publicDir,'index.html')); });
} else { app.get('/',(req,res)=>res.json({name:'VyaparVoice REST API Service',version:'2.0',endpoints:['/api/health','/api/ledger','/api/customers','/api/reminders','/api/products','/api/intent/parse','/api/voice/transcribe']})); }
async function start(){ try { await initDb(); await seedDb(); app.listen(PORT,()=>console.log(`[VyaparVoice] Running on port ${PORT}`)); } catch(err){ console.error('[VyaparVoice] Startup failed:',err); process.exit(1); } }
start();