import { Router } from 'express';
import { dbRun, dbAll } from '../db/database.js';
import { parseHybridIntent } from '../services/hybridNlpService.js';

export const intentRouter = Router();
intentRouter.post('/parse', async (req,res)=>{
  const started=Date.now();
  try {
    const { transcript, context={} }=req.body||{};
    if(!transcript || !String(transcript).trim()) return res.status(400).json({success:false,error:'Transcript required'});
    const result=await parseHybridIntent(String(transcript),context);
    const id=`vlog_${Date.now()}_${Math.random().toString(36).slice(2,6)}`;
    const parseTimeMs=result.parseTimeMs ?? (Date.now()-started);
    await dbRun(`INSERT INTO voice_logs (id,raw_transcript,detected_intent,confidence,entities_json,parse_time_ms,created_at) VALUES (?,?,?,?,?,?,?)`,[id,transcript,result.intent,result.confidence,JSON.stringify(result.entities||{}),parseTimeMs,Date.now()]);
    res.json({success:true,logId:id,...result,serverParsed:true});
  } catch(error){ res.status(500).json({success:false,error:error.message}); }
});
intentRouter.get('/logs',async(req,res)=>{ try { const logs=await dbAll('SELECT * FROM voice_logs ORDER BY created_at DESC LIMIT 50'); res.json({success:true,logs}); } catch(error){ res.status(500).json({success:false,error:error.message}); } });