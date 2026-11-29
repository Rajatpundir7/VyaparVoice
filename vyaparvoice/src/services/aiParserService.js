/* Contains: Optional AI/LLM intent and entity parser supporting Gemini and Wispr Flow.
   Provides: Fallback to Google Gemini (free tier) or Wispr Flow API when complex,
   ambiguous, or code-switched multi-intent sentences are spoken. Also allows live
   enhancement and spelling correction for Indian names and retail goods. */

const STORAGE_KEY_API_KEYS = 'vyaparvoice_api_keys';

/**
 * Get configured API keys from localStorage or env vars.
 */
export function getApiKeys() {
  let stored = {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY_API_KEYS);
    if (raw) stored = JSON.parse(raw);
  } catch {}

  return {
    geminiKey: stored.geminiKey || (typeof import.meta !== 'undefined' ? import.meta.env?.VITE_GEMINI_API_KEY : '') || '',
    wisprKey: stored.wisprKey || (typeof import.meta !== 'undefined' ? import.meta.env?.VITE_WISPR_FLOW_API_KEY : '') || '',
  };
}

/**
 * Save user-entered API keys in localStorage.
 */
export function saveApiKeys({ geminiKey, wisprKey }) {
  try {
    localStorage.setItem(STORAGE_KEY_API_KEYS, JSON.stringify({ geminiKey, wisprKey }));
  } catch (err) {
    console.error('Failed to save API keys:', err);
  }
}

/**
 * Call Google Gemini 1.5/2.0 Flash to parse transcript with full context.
 * @param {string} transcript
 * @param {Object} context
 * @returns {Promise<Object|null>}
 */
export async function parseWithGemini(transcript, context = {}) {
  const { geminiKey } = getApiKeys();
  if (!geminiKey) return null;

  const prompt = `You are the intent parser for "VyaparVoice", an Indian voice shop ledger app.
Analyze the following spoken merchant text (in Hindi, Hinglish, or English):
"${transcript}"

Known Products: ${JSON.stringify(context.products?.map(p => p.name) || [])}
Known Customers: ${JSON.stringify(context.contacts?.map(c => c.name) || [])}

Extract structured JSON with these exact keys:
- "intent": One of "CREDIT_ADD", "CREDIT_REPAY", "BALANCE_CHECK", "REMINDER_SET", "RATE_LOOKUP", "STOCK_CHECK", "WHATSAPP_DRAFT", or "UNKNOWN"
- "contact": Extracted customer/person name or null
- "amount": Extracted numeric amount in INR or null
- "item": Product name if mentioned, or null
- "reminderTime": Unix timestamp in milliseconds for reminder if time expression present, or null
- "whatsappMessage": Draft message if WhatsApp intent, or null
- "confidence": Float between 0.0 and 1.0

Return ONLY pure raw JSON without markdown code fences or explanation.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );

    if (!response.ok) return null;
    const data = await response.json();
    const rawJson = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawJson) return null;

    const parsed = JSON.parse(rawJson);
    return {
      intent: parsed.intent || 'UNKNOWN',
      entities: {
        contact: parsed.contact || undefined,
        amount: parsed.amount || undefined,
        item: parsed.item || undefined,
        reminderTime: parsed.reminderTime || undefined,
        whatsappMessage: parsed.whatsappMessage || undefined,
      },
      confidence: parsed.confidence || 0.9,
    };
  } catch (err) {
    console.warn('[AI Parser] Gemini call failed, using rule-based engine:', err);
    return null;
  }
}
