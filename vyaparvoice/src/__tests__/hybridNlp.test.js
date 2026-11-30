import { describe, it, expect } from 'vitest';
import { parseTranscript } from '../services/intentRouter.js';

const contacts=[{name:'Ramesh',phone:'9876543210'}];
const products=[{name:'DAP',nameHindi:'डीएपी'},{name:'Cement',nameHindi:'सीमेंट'}];
const ctx={contacts,products};

describe('hybrid parser compatibility',()=>{
  it('keeps credit parsing working',()=>{const r=parseTranscript('Ramesh ka 500 rupaye cement udhar likh do',ctx);expect(r.intent).toBe('CREDIT_ADD');expect(r.entities.contact).toBe('Ramesh');expect(r.entities.amount).toBe(500);expect(r.entities.item).toBe('Cement');});
  it('handles repayment',()=>{const r=parseTranscript('Suresh ne 200 rupaye wapas diye',ctx);expect(r.intent).toBe('CREDIT_REPAY');expect(r.entities.amount).toBe(200);});
  it('handles Hindi number words',()=>{const r=parseTranscript('Ramesh ko पाँच सौ रुपये उधार लिख दो',ctx);expect(r.entities.amount).toBe(500);});
  it('handles unknown customer names without inventing a known contact',()=>{const r=parseTranscript('Mohan ko 700 rupaye udhar likh do',ctx);expect(r.intent).toBe('CREDIT_ADD');expect(r.entities.amount).toBe(700);expect(r.entities.contact).toBe('Mohan');});
  it('keeps unrelated text unknown',()=>{expect(parseTranscript('hello weather today',ctx).intent).toBe('UNKNOWN');});
});