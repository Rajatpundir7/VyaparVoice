import { Router } from 'express';
import { randomUUID } from 'crypto';

export const voiceRouter = Router();

voiceRouter.post('/transcribe', async (req, res) => {
  const started = Date.now();
  try {
    const { audioBase64, mimeType = 'audio/webm', mode = 'codemix', keyterms = [] } = req.body || {};
    if (!audioBase64) return res.status(400).json({ success:false, error:'audioBase64 required' });
    if (!process.env.SARVAM_API_KEY) return res.status(503).json({ success:false, error:'SARVAM_API_KEY not configured' });
    const binary = Buffer.from(audioBase64, 'base64');
    if (!binary.length) return res.status(400).json({ success:false, error:'Empty audio' });
    const form = new FormData();
    form.append('file', new Blob([binary], { type:mimeType }), `voice-${randomUUID()}.webm`);
    form.append('model', process.env.SARVAM_MODEL || 'saaras:v4');
    form.append('mode', ['transcribe','translate','verbatim','translit','codemix'].includes(mode) ? mode : 'codemix');
    const terms = Array.isArray(keyterms) ? keyterms.slice(0,50).map(String).filter(Boolean) : [];
    if (terms.length) form.append('keyterms', terms.join(','));
    form.append('timestamp_granularity', 'segment');
    const response = await fetch('https://api.sarvam.ai/speech-to-text', { method:'POST', headers:{'api-subscription-key':process.env.SARVAM_API_KEY}, body:form });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return res.status(502).json({ success:false, error:data?.error?.message || data?.message || `Sarvam HTTP ${response.status}` });
    res.json({ success:true, transcript:data.transcript || '', languageCode:data.language_code || null, languageProbability:data.language_probability ?? null, requestId:data.request_id || null, segments:data.segments || null, latencyMs:Date.now()-started, provider:'sarvam' });
  } catch (error) { res.status(500).json({ success:false, error:error.message }); }
});