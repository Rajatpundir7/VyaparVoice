/* Contains: Unit and integration tests for intentRouter module.
   Provides: Tests for extractNumber (Hindi/English/mixed numbers), extractTime (time
   expressions), extractContact (name extraction with postpositions), detectIntent
   (keyword matching), and parseTranscript (full pipeline) with edge cases. */

import { describe, it, expect } from 'vitest';
import {
  extractNumber,
  extractTime,
  extractContact,
  detectIntent,
  parseTranscript,
} from '../services/intentRouter.js';
import { DEFAULT_CONTACTS, DEFAULT_PRODUCTS } from '../utils/constants.js';

// ─── extractNumber Tests ─────────────────────────────────────────────────────

describe('extractNumber', () => {
  it('extracts plain digits', () => {
    expect(extractNumber('500')).toBe(500);
    expect(extractNumber('₹1000')).toBe(1000);
    expect(extractNumber('Rs 250')).toBe(250);
    expect(extractNumber('Rs. 1,500')).toBe(1500);
  });

  it('extracts Hindi word numbers', () => {
    expect(extractNumber('paanch sau')).toBe(500);
    expect(extractNumber('do hazaar')).toBe(2000);
    expect(extractNumber('teen sau')).toBe(300);
    expect(extractNumber('ek lakh')).toBe(100000);
  });

  it('extracts Devanagari numbers', () => {
    expect(extractNumber('पांच सौ')).toBe(500);
    expect(extractNumber('दो हज़ार')).toBe(2000);
  });

  it('extracts numbers from mixed sentences', () => {
    expect(extractNumber('Ramesh ka 500 rupaye udhar')).toBe(500);
    expect(extractNumber('uska do hazaar baaki hai')).toBe(2000);
  });

  it('returns null for no number', () => {
    expect(extractNumber('Ramesh ka udhar')).toBeNull();
    expect(extractNumber('')).toBeNull();
    expect(extractNumber(null)).toBeNull();
  });
});

// ─── extractTime Tests ───────────────────────────────────────────────────────

describe('extractTime', () => {
  it('extracts minute-based times', () => {
    const result = extractTime('10 minute mein');
    expect(result).toBeGreaterThan(Date.now());
    expect(result).toBeLessThan(Date.now() + 15 * 60000);
  });

  it('extracts hour-based times', () => {
    const result = extractTime('2 ghante baad');
    expect(result).toBeGreaterThan(Date.now());
    expect(result).toBeLessThan(Date.now() + 3 * 3600000);
  });

  it('extracts "X baje" format', () => {
    const result = extractTime('5 baje');
    expect(result).toBeGreaterThan(Date.now() - 86400000);
  });

  it('extracts day + time combos', () => {
    const result = extractTime('kal subah');
    expect(result).not.toBeNull();
    const d = new Date(result);
    expect(d.getHours()).toBe(8);
  });

  it('extracts "kal shaam" correctly', () => {
    const result = extractTime('kal shaam');
    expect(result).not.toBeNull();
    const d = new Date(result);
    expect(d.getHours()).toBe(18);
  });

  it('returns null for no time expression', () => {
    expect(extractTime('Ramesh ka udhar')).toBeNull();
    expect(extractTime('')).toBeNull();
  });
});

// ─── extractContact Tests ────────────────────────────────────────────────────

describe('extractContact', () => {
  it('extracts name before "ka"', () => {
    const result = extractContact('ramesh ka 500 udhar', DEFAULT_CONTACTS);
    expect(result).not.toBeNull();
    expect(result.name).toBe('Ramesh');
    expect(result.phone).toBe('9876543210');
    expect(result.confidence).toBeGreaterThan(0.5);
  });

  it('extracts name before "ko"', () => {
    const result = extractContact('suresh ko message bhejo', DEFAULT_CONTACTS);
    expect(result).not.toBeNull();
    expect(result.name).toBe('Suresh');
  });

  it('extracts from known contacts list', () => {
    const result = extractContact('priya ne payment kiya', DEFAULT_CONTACTS);
    expect(result).not.toBeNull();
    expect(result.name).toBe('Priya');
  });

  it('returns null for no recognizable name', () => {
    expect(extractContact('500 rupaye udhar', [])).toBeNull();
    expect(extractContact('', [])).toBeNull();
  });
});

// ─── detectIntent Tests ──────────────────────────────────────────────────────

describe('detectIntent', () => {
  it('detects CREDIT_ADD intent', () => {
    expect(detectIntent('500 udhar likh do').intent).toBe('CREDIT_ADD');
    expect(detectIntent('khata mein daal do').intent).toBe('CREDIT_ADD');
  });

  it('detects CREDIT_REPAY intent', () => {
    expect(detectIntent('500 wapas diye').intent).toBe('CREDIT_REPAY');
    expect(detectIntent('payment chuka diya').intent).toBe('CREDIT_REPAY');
  });

  it('detects BALANCE_CHECK intent', () => {
    expect(detectIntent('kitna baaki hai').intent).toBe('BALANCE_CHECK');
    expect(detectIntent('hisab dikhao').intent).toBe('BALANCE_CHECK');
  });

  it('detects REMINDER_SET intent', () => {
    expect(detectIntent('kal subah yaad dilana').intent).toBe('REMINDER_SET');
    expect(detectIntent('reminder set karo').intent).toBe('REMINDER_SET');
  });

  it('detects RATE_LOOKUP intent', () => {
    expect(detectIntent('DAP ka rate batao').intent).toBe('RATE_LOOKUP');
    expect(detectIntent('cement ki kimat kya hai').intent).toBe('RATE_LOOKUP');
  });

  it('detects STOCK_CHECK intent', () => {
    expect(detectIntent('cement ka stock hai kya').intent).toBe('STOCK_CHECK');
    expect(detectIntent('kitna maal bacha').intent).toBe('STOCK_CHECK');
  });

  it('detects WHATSAPP_DRAFT intent', () => {
    expect(detectIntent('whatsapp message bhej do').intent).toBe('WHATSAPP_DRAFT');
    expect(detectIntent('ramesh ko text bhejo').intent).toBe('WHATSAPP_DRAFT');
  });

  it('returns UNKNOWN for unrecognized text', () => {
    expect(detectIntent('hello world').intent).toBe('UNKNOWN');
    expect(detectIntent('').intent).toBe('UNKNOWN');
  });
});

// ─── parseTranscript Tests (Integration) ─────────────────────────────────────

describe('parseTranscript', () => {
  const context = { contacts: DEFAULT_CONTACTS, products: DEFAULT_PRODUCTS };

  it('parses a full credit entry command', () => {
    const result = parseTranscript('Ramesh ka 500 rupaye cement udhar likh do', context);
    expect(result.intent).toBe('CREDIT_ADD');
    expect(result.entities.contact).toBe('Ramesh');
    expect(result.entities.amount).toBe(500);
    expect(result.entities.item).toBe('Cement');
    expect(result.confidence).toBeGreaterThan(0.5);
  });

  it('parses a repayment command', () => {
    const result = parseTranscript('Suresh ne 200 rupaye wapas diye', context);
    expect(result.intent).toBe('CREDIT_REPAY');
    expect(result.entities.contact).toBe('Suresh');
    expect(result.entities.amount).toBe(200);
  });

  it('parses a rate lookup command', () => {
    const result = parseTranscript('DAP ka rate kya hai', context);
    expect(result.intent).toBe('RATE_LOOKUP');
    expect(result.entities.item).toBe('DAP');
  });

  it('parses a reminder command', () => {
    const result = parseTranscript('Ramesh ko kal subah yaad dilana', context);
    expect(result.intent).toBe('REMINDER_SET');
    expect(result.entities.contact).toBe('Ramesh');
    expect(result.entities.reminderTime).toBeGreaterThan(Date.now());
  });

  it('parses a WhatsApp draft command', () => {
    const result = parseTranscript('Ramesh ko whatsapp bhejo 2000 baaki hai', context);
    expect(result.intent).toBe('WHATSAPP_DRAFT');
    expect(result.entities.contact).toBe('Ramesh');
    expect(result.entities.whatsappMessage).toContain('Ramesh');
  });

  it('returns UNKNOWN for gibberish', () => {
    const result = parseTranscript('asdfghjkl', context);
    expect(result.intent).toBe('UNKNOWN');
    expect(result.confidence).toBeLessThan(0.3);
  });

  it('handles empty transcript', () => {
    const result = parseTranscript('', context);
    expect(result.intent).toBe('UNKNOWN');
    expect(result.confidence).toBe(0);
  });

  it('records parse time', () => {
    const result = parseTranscript('Ramesh ka 500 udhar', context);
    expect(result.parseTimeMs).toBeDefined();
    expect(result.parseTimeMs).toBeGreaterThanOrEqual(0);
  });

  it('assigns unique IDs', () => {
    const r1 = parseTranscript('test 1', context);
    const r2 = parseTranscript('test 2', context);
    expect(r1.id).not.toBe(r2.id);
  });
});
