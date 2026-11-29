/* Contains: Intent and entity parser for spoken shop commands (Hindi/Hinglish/English).
   Provides: Converts raw speech transcripts into structured ParsedIntent objects with
   intent type, extracted entities (contact, amount, item, time, message), confidence
   scores, and low-confidence field highlighting. Handles Hindi number words, mixed
   language time expressions, dynamic contact learning, and AI fallback. */

import {
  INTENT_KEYWORDS, HINDI_NUMBERS, MULTIPLIERS,
  TIME_KEYWORDS, HONORIFICS
} from '../utils/constants.js';
import { generateId, saveContacts } from './storageService.js';
import { parseWithGemini } from './aiParserService.js';

// ─── Devanagari Digits to Arabic ─────────────────────────────────────────────
const DEVANAGARI_DIGITS = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
};

function normalizeDevanagariNumbers(text) {
  return text.replace(/[०-९]/g, (char) => DEVANAGARI_DIGITS[char] || char);
}

// ─── Number Extraction ───────────────────────────────────────────────────────

/**
 * Extract a numeric amount from mixed Hindi/English text.
 * Handles: "500", "₹500", "5k", "paanch sau", "dedh sau", "dhai hazar", "2 hazaar", "दो हज़ार"
 * @param {string} text
 * @returns {number|null}
 */
export function extractNumber(text) {
  if (!text) return null;
  const normalized = normalizeDevanagariNumbers(text).toLowerCase().trim();

  // 1. Shorthand: "5k", "10k", "2.5k"
  const kMatch = normalized.match(/(\d+(?:\.\d+)?)\s*k\b/i);
  if (kMatch) {
    return parseFloat(kMatch[1]) * 1000;
  }

  // 2. Direct digit match (e.g., "500", "₹500", "Rs 500", "500/-", "500rs")
  const digitMatch = normalized.match(/(?:₹|rs\.?\s*|inr\s*)?(\d+(?:,\d{3})*(?:\.\d+)?)(?:\s*(?:rs|rupaye|rupayee|rupees|r|bhai|\/-))?/i);
  if (digitMatch && digitMatch[1]) {
    const num = parseFloat(digitMatch[1].replace(/,/g, ''));
    if (!isNaN(num) && num > 0) return num;
  }

  // 3. Multi-word colloquial phrases like "dedh sau" (150), "dhai sau" (250), "dedh hazar" (1500), "dhai hazar" (2500)
  for (const [phrase, val] of Object.entries(HINDI_NUMBERS)) {
    if (phrase.includes(' ') && normalized.includes(phrase)) {
      return val;
    }
  }

  // 4. Word-by-word Hindi & English number parsing
  const words = normalized.split(/\s+/);
  let total = 0;
  let current = 0;
  let found = false;

  for (const word of words) {
    const cleanWord = word.replace(/[,।\.\/-]/g, '');

    if (HINDI_NUMBERS[cleanWord] !== undefined) {
      const val = HINDI_NUMBERS[cleanWord];
      if (MULTIPLIERS[cleanWord] !== undefined) {
        current = (current === 0 ? 1 : current) * val;
        total += current;
        current = 0;
      } else {
        current = val;
      }
      found = true;
    } else if (MULTIPLIERS[cleanWord] !== undefined) {
      current = (current === 0 ? 1 : current) * MULTIPLIERS[cleanWord];
      total += current;
      current = 0;
      found = true;
    }
  }

  total += current;
  return found && total > 0 ? total : null;
}

// ─── Time Expression Extraction ──────────────────────────────────────────────

/**
 * Extract a future timestamp from spoken time expressions.
 * Handles: "kal subah", "aaj shaam", "5 baje", "10 minute mein", "subah 8 baje"
 * @param {string} text
 * @returns {number|null} Unix timestamp in ms, or null
 */
export function extractTime(text) {
  if (!text) return null;
  const lower = text.toLowerCase().trim();
  const now = new Date();

  // "X minute/min mein"
  const minMatch = lower.match(/(\d+)\s*(?:minute|min|मिनट)\s*(?:mein|में|me|baad|बाद)?/i);
  if (minMatch) {
    return Date.now() + parseInt(minMatch[1], 10) * 60000;
  }

  // "X ghante/hour mein"
  const hourMatch = lower.match(/(\d+)\s*(?:ghante|घंटे|hour|hours)\s*(?:mein|में|me|baad|बाद)?/i);
  if (hourMatch) {
    return Date.now() + parseInt(hourMatch[1], 10) * 3600000;
  }

  // "X baje" pattern
  const bajeMatch = lower.match(/(\d{1,2})\s*(?:baje|बजे|am|pm)/i);
  if (bajeMatch) {
    let hour = parseInt(bajeMatch[1], 10);
    const target = new Date(now);
    if (hour < 12 && lower.match(/shaam|शाम|raat|रात|evening|night|pm/)) {
      hour += 12;
    }
    target.setHours(hour, 0, 0, 0);
    if (target <= now) target.setDate(target.getDate() + 1);
    return target.getTime();
  }

  // Day + time-of-day
  let dayOffset = 0;
  let timeOfDay = null;

  for (const word of lower.split(/\s+/)) {
    const timeKey = TIME_KEYWORDS[word];
    if (timeKey === 'now') return Date.now() + 60000;
    if (timeKey === 'today') dayOffset = 0;
    if (timeKey === 'tomorrow') dayOffset = 1;
    if (timeKey === 'day_after') dayOffset = 2;
    if (timeKey && timeKey.includes(':')) timeOfDay = timeKey;
  }

  if (timeOfDay) {
    const [h, m] = timeOfDay.split(':').map(Number);
    const target = new Date(now);
    target.setDate(target.getDate() + dayOffset);
    target.setHours(h, m, 0, 0);
    if (target <= now && dayOffset === 0) target.setDate(target.getDate() + 1);
    return target.getTime();
  }

  if (dayOffset > 0) {
    const target = new Date(now);
    target.setDate(target.getDate() + dayOffset);
    target.setHours(8, 0, 0, 0);
    return target.getTime();
  }

  return null;
}

// ─── Contact Name Extraction ─────────────────────────────────────────────────

/**
 * Extract contact/customer name from transcript with honorifics handling
 * and auto-discovery of newly spoken names.
 * @param {string} text
 * @param {Array} contacts - Known contacts
 * @returns {{ name: string, confidence: number, phone?: string } | null}
 */
export function extractContact(text, contacts = []) {
  if (!text) return null;
  const lower = text.toLowerCase().trim();
  const words = lower.split(/\s+/);

  // 1. Direct match with existing contacts
  if (contacts && contacts.length > 0) {
    for (const contact of contacts) {
      const cLower = contact.name.toLowerCase();
      const regex = new RegExp(`\\b${cLower}\\b`, 'i');
      if (regex.test(lower)) {
        return {
          name: contact.name,
          confidence: 0.95,
          phone: contact.phone || null,
        };
      }
    }
  }

  // 2. Hindi postpositions with honorific support
  // e.g., "Ramesh bhai ko", "Suresh ji ka", "Manoj ke naam pe"
  const postpositions = ['ka', 'ki', 'ke', 'ko', 'se', 'का', 'की', 'के', 'को', 'से', 'ne', 'ने', 'wala', 'वाला'];
  const skipWords = new Set([
    'mera', 'meri', 'mere', 'yeh', 'woh', 'is', 'us', 'koi', 'sab', 'uska', 'unka',
    'apna', 'apne', 'bhai', 'ji', 'sahab', 'kya', 'aur', 'par', 'pe', 'mein', 'se',
    'udhar', 'jama', 'maal', 'rate', 'price', 'kitna', 'kal', 'aaj', 'subah', 'shaam',
    ...Object.keys(HINDI_NUMBERS), ...Object.keys(MULTIPLIERS)
  ]);

  for (let i = 0; i < words.length - 1; i++) {
    const nextWord = words[i + 1].replace(/[,।\.]/g, '');
    if (postpositions.includes(nextWord)) {
      let candidate = words[i].replace(/[,।\.]/g, '');

      if (HONORIFICS.includes(candidate) && i > 0) {
        candidate = words[i - 1].replace(/[,।\.]/g, '');
      }

      if (candidate && !skipWords.has(candidate) && candidate.length > 2) {
        const formattedName = candidate.charAt(0).toUpperCase() + candidate.slice(1);
        return {
          name: formattedName,
          confidence: 0.75,
          phone: null,
        };
      }
    }
  }

  // 3. Verb-first pattern: "likh lo Ramesh 500", "udhar likho Ramesh"
  const verbPrefixes = ['likh', 'likho', 'likhna', 'jama', 'udhar', 'credit'];
  for (let i = 0; i < words.length - 1; i++) {
    const w = words[i].replace(/[,।\.]/g, '');
    if (verbPrefixes.includes(w)) {
      const next = words[i + 1].replace(/[,।\.]/g, '');
      if (next && !skipWords.has(next) && next.length > 2 && isNaN(Number(next))) {
        const formattedName = next.charAt(0).toUpperCase() + next.slice(1);
        return {
          name: formattedName,
          confidence: 0.65,
          phone: null,
        };
      }
    }
  }

  return null;
}

// ─── Item/Product Extraction ─────────────────────────────────────────────────

export function extractItem(text, products = []) {
  if (!text) return null;
  const lower = text.toLowerCase().trim();

  for (const product of products) {
    if (lower.includes(product.name.toLowerCase()) ||
        (product.nameHindi && lower.includes(product.nameHindi))) {
      return product.name;
    }
  }

  return null;
}

// ─── Intent Detection ────────────────────────────────────────────────────────

export function detectIntent(text) {
  if (!text) return { intent: 'UNKNOWN', score: 0 };
  const lower = text.toLowerCase().trim();

  let bestIntent = 'UNKNOWN';
  let bestScore = 0;

  for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      if (lower.includes(kw.toLowerCase())) {
        score += kw.length;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestIntent = intent;
    }
  }

  const normalizedScore = Math.min(bestScore / 15, 1.0);
  return { intent: bestIntent, score: normalizedScore };
}

// ─── Main Parser Pipeline ───────────────────────────────────────────────────

export function parseTranscript(transcript, context = {}) {
  const startTime = performance.now();
  const { contacts = [], products = [] } = context;

  if (!transcript || transcript.trim().length === 0) {
    return {
      id: generateId(),
      timestamp: Date.now(),
      rawTranscript: transcript || '',
      intent: 'UNKNOWN',
      entities: {},
      confidence: 0,
      lowConfidenceFields: [],
      parseTimeMs: 0,
    };
  }

  const { intent, score: intentScore } = detectIntent(transcript);
  const contactResult = extractContact(transcript, contacts);
  const amount = extractNumber(transcript);
  const item = extractItem(transcript, products);
  const reminderTime = extractTime(transcript);

  const entities = {};
  const lowConfidenceFields = [];

  if (contactResult) {
    entities.contact = contactResult.name;
    entities.contactPhone = contactResult.phone || null;
    if (contactResult.confidence < 0.7) {
      lowConfidenceFields.push('contact');
    }
    if (!contacts.some((c) => c.name.toLowerCase() === contactResult.name.toLowerCase())) {
      try {
        const updated = [...contacts, { name: contactResult.name, phone: null }];
        saveContacts(updated);
      } catch {}
    }
  }

  if (amount !== null) {
    entities.amount = amount;
  }

  if (item) {
    entities.item = item;
  }

  if (reminderTime) {
    entities.reminderTime = reminderTime;
    entities.reminderDesc = transcript;
  }

  if (intent === 'WHATSAPP_DRAFT') {
    if (contactResult && amount) {
      entities.whatsappMessage = `नमस्ते ${contactResult.name} जी,\n\nव्यापार वॉइस से रिमाइंडर: आपका ₹${amount.toLocaleString('en-IN')} का हिसाब बकाया है। कृपया समय पर भुगतान कर दें।\n\nधन्यवाद 🙏`;
    } else if (contactResult) {
      entities.whatsappMessage = `नमस्ते ${contactResult.name} जी,\n\n${transcript}\n\nधन्यवाद 🙏`;
    } else {
      entities.whatsappMessage = transcript;
    }
  }

  const entityCount = Object.keys(entities).filter((k) => k !== 'contactPhone').length;
  let confidence = 0;

  if (intent === 'UNKNOWN') {
    confidence = 0.1;
  } else {
    const expectedEntities = {
      CREDIT_ADD: 2,
      CREDIT_REPAY: 2,
      BALANCE_CHECK: 1,
      REMINDER_SET: 1,
      RATE_LOOKUP: 1,
      STOCK_CHECK: 1,
      WHATSAPP_DRAFT: 2,
    };
    const expected = expectedEntities[intent] || 1;
    const entityScore = Math.min(entityCount / expected, 1.0);
    confidence = intentScore * 0.4 + entityScore * 0.6;
  }

  if (intentScore < 0.3) {
    lowConfidenceFields.push('intent');
  }

  const parseTimeMs = Math.round(performance.now() - startTime);

  return {
    id: generateId(),
    timestamp: Date.now(),
    rawTranscript: transcript,
    intent,
    entities,
    confidence: Math.round(confidence * 100) / 100,
    lowConfidenceFields,
    parseTimeMs,
  };
}

export async function parseTranscriptAsync(transcript, context = {}) {
  const heuristicResult = parseTranscript(transcript, context);

  if (heuristicResult.confidence >= 0.75 && heuristicResult.intent !== 'UNKNOWN') {
    return heuristicResult;
  }

  try {
    const aiResult = await parseWithGemini(transcript, context);
    if (aiResult && aiResult.intent !== 'UNKNOWN') {
      return {
        ...heuristicResult,
        intent: aiResult.intent,
        entities: { ...heuristicResult.entities, ...aiResult.entities },
        confidence: Math.max(heuristicResult.confidence, aiResult.confidence),
        lowConfidenceFields: [],
      };
    }
  } catch {}

  return heuristicResult;
}
