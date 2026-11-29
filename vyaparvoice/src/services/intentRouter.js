/* Contains: Intent and entity parser for spoken shop commands (Hindi/Hinglish/English).
   Provides: Converts raw speech transcripts into structured ParsedIntent objects with
   intent type, extracted entities (contact, amount, item, time, message), confidence
   scores, and low-confidence field highlighting. Handles Hindi number words, mixed
   language time expressions, and fuzzy contact name matching. */

import { INTENT_KEYWORDS, HINDI_NUMBERS, MULTIPLIERS, TIME_KEYWORDS } from '../utils/constants.js';
import { generateId } from './storageService.js';

// ─── Number Extraction ───────────────────────────────────────────────────────

/**
 * Extract a numeric amount from mixed Hindi/English text.
 * Handles: "500", "paanch sau", "5 hundred", "पांच सौ", "2 hazaar", "दो हज़ार"
 * @param {string} text
 * @returns {number|null}
 */
export function extractNumber(text) {
  if (!text) return null;
  const lower = text.toLowerCase().trim();

  // Direct digit match (e.g., "500", "₹500", "Rs 500")
  const digitMatch = lower.match(/(?:₹|rs\.?\s*)?(\d+(?:,\d{3})*(?:\.\d+)?)/i);
  if (digitMatch) {
    const num = parseFloat(digitMatch[1].replace(/,/g, ''));
    if (!isNaN(num) && num > 0) return num;
  }

  // Hindi word number parsing
  const words = lower.split(/\s+/);
  let total = 0;
  let current = 0;
  let found = false;

  for (const word of words) {
    const cleanWord = word.replace(/[,।\.]/g, '');

    if (HINDI_NUMBERS[cleanWord] !== undefined) {
      const val = HINDI_NUMBERS[cleanWord];
      if (MULTIPLIERS[cleanWord] !== undefined) {
        // This is a multiplier (sau, hazaar, lakh)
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
 * Handles: "kal subah", "aaj shaam", "5 baje", "10 minute mein"
 * @param {string} text
 * @returns {number|null} Unix timestamp in ms, or null
 */
export function extractTime(text) {
  if (!text) return null;
  const lower = text.toLowerCase().trim();
  const now = new Date();

  // "X minute/min mein" pattern
  const minMatch = lower.match(/(\d+)\s*(?:minute|min|मिनट)\s*(?:mein|में|me|baad|बाद)?/i);
  if (minMatch) {
    return Date.now() + parseInt(minMatch[1], 10) * 60000;
  }

  // "X ghante/hour mein" pattern
  const hourMatch = lower.match(/(\d+)\s*(?:ghante|घंटे|hour|hours)\s*(?:mein|में|me|baad|बाद)?/i);
  if (hourMatch) {
    return Date.now() + parseInt(hourMatch[1], 10) * 3600000;
  }

  // "X baje" pattern
  const bajeMatch = lower.match(/(\d{1,2})\s*(?:baje|बजे)/i);
  if (bajeMatch) {
    let hour = parseInt(bajeMatch[1], 10);
    const target = new Date(now);
    if (hour < 12 && lower.match(/shaam|शाम|raat|रात|evening|night/)) {
      hour += 12;
    }
    target.setHours(hour, 0, 0, 0);
    if (target <= now) target.setDate(target.getDate() + 1);
    return target.getTime();
  }

  // Day + time-of-day composition
  let dayOffset = 0;
  let timeOfDay = null;

  for (const word of lower.split(/\s+/)) {
    const timeKey = TIME_KEYWORDS[word];
    if (timeKey === 'now') return Date.now() + 60000; // 1 min from now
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

  // Only day keyword found, default to 8 AM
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
 * Extract a likely contact/customer name from the transcript.
 * Uses heuristic: word before "ka/ki/ke/ko/se/का/की/के/को/से" is likely a name.
 * Also checks known contacts for fuzzy match.
 * @param {string} text
 * @param {Array} contacts - Known contacts [{name, phone}]
 * @returns {{ name: string, confidence: number, phone?: string } | null}
 */
export function extractContact(text, contacts = []) {
  if (!text) return null;
  const lower = text.toLowerCase().trim();
  const words = lower.split(/\s+/);

  // Pattern: "Name ka/ki/ke/ko" — word before possessive/postposition
  const postpositions = ['ka', 'ki', 'ke', 'ko', 'se', 'का', 'की', 'के', 'को', 'से', 'ne', 'ने', 'wala', 'वाला'];
  let candidateName = null;

  for (let i = 0; i < words.length - 1; i++) {
    if (postpositions.includes(words[i + 1])) {
      candidateName = words[i];
      break;
    }
  }

  // Also check if any known contact name appears in the text
  if (contacts.length > 0) {
    for (const contact of contacts) {
      const cLower = contact.name.toLowerCase();
      if (lower.includes(cLower)) {
        return {
          name: contact.name,
          confidence: 0.9,
          phone: contact.phone,
        };
      }
    }
  }

  // Capitalize candidate name
  if (candidateName) {
    // Skip if it's a known non-name word
    const skipWords = ['mera', 'meri', 'mere', 'yeh', 'woh', 'is', 'us', 'koi', 'sab', 'uska', 'mere', ...Object.keys(HINDI_NUMBERS)];
    if (skipWords.includes(candidateName)) return null;

    return {
      name: candidateName.charAt(0).toUpperCase() + candidateName.slice(1),
      confidence: 0.65,
      phone: null,
    };
  }

  return null;
}

// ─── Item/Product Extraction ─────────────────────────────────────────────────

/**
 * Extract product/item name from transcript by matching against known products.
 * @param {string} text
 * @param {Array} products
 * @returns {string|null}
 */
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

/**
 * Detect the primary intent from transcript text.
 * Returns the intent with the highest keyword match score.
 * @param {string} text
 * @returns {{ intent: string, score: number }}
 */
export function detectIntent(text) {
  if (!text) return { intent: 'UNKNOWN', score: 0 };
  const lower = text.toLowerCase().trim();

  let bestIntent = 'UNKNOWN';
  let bestScore = 0;

  for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      if (lower.includes(kw.toLowerCase())) {
        score += kw.length; // Weight by keyword length (more specific = higher)
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestIntent = intent;
    }
  }

  // Normalize score to 0-1 range (heuristic: max expected score ~20)
  const normalizedScore = Math.min(bestScore / 15, 1.0);
  return { intent: bestIntent, score: normalizedScore };
}

// ─── Main Parser ─────────────────────────────────────────────────────────────

/**
 * Parse a full transcript into a structured ParsedIntent.
 * @param {string} transcript - Raw spoken text
 * @param {Object} context - { contacts: [], products: [] }
 * @returns {ParsedIntent}
 */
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

  // Build entities
  const entities = {};
  const lowConfidenceFields = [];

  if (contactResult) {
    entities.contact = contactResult.name;
    entities.contactPhone = contactResult.phone || null;
    if (contactResult.confidence < 0.7) {
      lowConfidenceFields.push('contact');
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
    entities.reminderDesc = transcript; // Use full transcript as description base
  }

  // Build WhatsApp draft if intent is WHATSAPP_DRAFT
  if (intent === 'WHATSAPP_DRAFT') {
    if (contactResult && amount) {
      entities.whatsappMessage = `Namaste ${contactResult.name} ji,\n\nAapka ₹${amount} baaki hai. Kripya jald se jald payment kar dein.\n\nDhanyavaad 🙏`;
    } else if (contactResult) {
      entities.whatsappMessage = `Namaste ${contactResult.name} ji,\n\n${transcript}\n\nDhanyavaad 🙏`;
    } else {
      entities.whatsappMessage = transcript;
    }
  }

  // Calculate overall confidence
  let entityCount = Object.keys(entities).filter(k => k !== 'contactPhone').length;
  let confidence = 0;

  if (intent === 'UNKNOWN') {
    confidence = 0.1;
  } else {
    // Weighted: intent match (40%) + entity completeness (60%)
    const expectedEntities = {
      CREDIT_ADD: 2,       // contact + amount
      CREDIT_REPAY: 2,     // contact + amount
      BALANCE_CHECK: 1,    // contact
      REMINDER_SET: 1,     // time
      RATE_LOOKUP: 1,      // item
      STOCK_CHECK: 1,      // item
      WHATSAPP_DRAFT: 2,   // contact + message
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
