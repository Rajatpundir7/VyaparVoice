/* Contains: Express Router for voice intent parsing and speech audit logs.
   Provides: POST /api/intent/parse and stores query audit logs into voice_logs table. */

import { Router } from 'express';
import { dbRun, dbAll } from '../db/database.js';

export const intentRouter = Router();

// POST parse intent and log to voice_logs table
intentRouter.post('/parse', async (req, res) => {
  const startTime = Date.now();
  try {
    const { transcript, clientParsed } = req.body;
    if (!transcript) {
      return res.status(400).json({ success: false, error: 'Transcript required' });
    }

    const intent = clientParsed?.intent || 'UNKNOWN';
    const confidence = clientParsed?.confidence || 0.5;
    const parseTimeMs = Date.now() - startTime;
    const id = `vlog_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    // Log to DB for analytics / machine learning fine-tuning
    await dbRun(
      `INSERT INTO voice_logs (id, raw_transcript, detected_intent, confidence, entities_json, parse_time_ms, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        transcript,
        intent,
        confidence,
        JSON.stringify(clientParsed?.entities || {}),
        parseTimeMs,
        Date.now(),
      ]
    );

    res.json({
      success: true,
      logId: id,
      intent,
      entities: clientParsed?.entities || {},
      confidence,
      parseTimeMs,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET recent voice logs
intentRouter.get('/logs', async (req, res) => {
  try {
    const logs = await dbAll('SELECT * FROM voice_logs ORDER BY created_at DESC LIMIT 50');
    res.json({ success: true, logs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});
