/* Client adapter. Provider keys stay on the server. */
import { getBackendUrl } from './apiService.js';

export function getApiKeys(){ return { geminiKey:'', wisprKey:'' }; }
export function saveApiKeys(){ /* Deprecated: secrets are server-side now. */ }

export async function parseWithGemini(transcript, context={}){
  try {
    const res=await fetch(`${getBackendUrl()}/api/intent/parse`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({transcript,context:{contacts:(context.contacts||[]).slice(0,200),products:(context.products||[]).slice(0,200),conversation:context.conversation||null}})});
    if(!res.ok) return null;
    const data=await res.json();
    if(!data.success || !data.intent) return null;
    return {intent:data.intent,entities:data.entities||{},confidence:Number(data.confidence||0),fieldConfidence:data.fieldConfidence||{},lowConfidenceFields:[...(data.missingFields||[]),...(data.ambiguity||[])],reasoning:data.reasoning||'',provider:data.provider||'server',parseTimeMs:data.parseTimeMs};
  } catch { return null; }
}