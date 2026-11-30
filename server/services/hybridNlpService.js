/* Server-side hybrid NLP engine. LLM is semantic primary; deterministic rules are fallback. */
const INTENTS = ['CREDIT_ADD','CREDIT_REPAY','BALANCE_CHECK','REMINDER_SET','RATE_LOOKUP','STOCK_CHECK','WHATSAPP_DRAFT','UNKNOWN'];

const SCHEMA = {
  type: 'object',
  properties: {
    intent: { type: 'string', enum: INTENTS },
    intentConfidence: { type: 'number' },
    entities: {
      type: 'object',
      properties: {
        contact: { type: 'string', nullable: true },
        amount: { type: 'number', nullable: true },
        item: { type: 'string', nullable: true },
        quantity: { type: 'number', nullable: true },
        unit: { type: 'string', nullable: true },
        unitPrice: { type: 'number', nullable: true },
        paidAmount: { type: 'number', nullable: true },
        transactionDate: { type: 'string', nullable: true },
        reminderTime: { type: 'number', nullable: true },
        reminderDesc: { type: 'string', nullable: true },
        whatsappMessage: { type: 'string', nullable: true }
      },
      required: []
    },
    fieldConfidence: { type: 'object', properties: {
      contact: { type: 'number' }, amount: { type: 'number' }, item: { type: 'number' },
      quantity: { type: 'number' }, reminderTime: { type: 'number' }
    }, required: [] },
    missingFields: { type: 'array', items: { type: 'string' } },
    ambiguity: { type: 'array', items: { type: 'string' } },
    reasoning: { type: 'string' }
  },
  required: ['intent','intentConfidence','entities','fieldConfidence','missingFields','ambiguity','reasoning']
};

const clean = v => String(v == null ? '' : v).replace(/\\s+/g, ' ').trim();

function similarity(a, b) {
  const x = clean(a).toLowerCase(), y = clean(b).toLowerCase();
  if (!x || !y) return 0;
  if (x === y) return 1;
  if (x.includes(y) || y.includes(x)) return 0.92;
  const ax = x.replace(/[^a-z0-9\\u0900-\\u097f]/gi, '');
  const by = y.replace(/[^a-z0-9\\u0900-\\u097f]/gi, '');
  if (!ax || !by) return 0;
  let hit = 0, total = Math.max(1, Math.max(ax.length, by.length) - 1);
  const grams = new Set();
  for (let i=0;i<ax.length-1;i++) grams.add(ax.slice(i,i+2));
  for (let i=0;i<by.length-1;i++) if (grams.has(by.slice(i,i+2))) hit++;
  return hit / total;
}

function resolveName(value, contacts) {
  if (!value || !contacts.length) return value || null;
  const best = contacts.map(c => ({c, s: similarity(value,c.name)})).sort((a,b)=>b.s-a.s)[0];
  return best && best.s >= 0.82 ? best.c.name : value;
}

function resolveProduct(value, products) {
  if (!value || !products.length) return value || null;
  const aliases = [];
  products.forEach(p => {
    aliases.push({name:p.name,value:p.name});
    if (p.nameHindi) aliases.push({name:p.nameHindi,value:p.name});
  });
  const best = aliases.map(a=>({...a,s:similarity(value,a.name)})).sort((a,b)=>b.s-a.s)[0];
  return best && best.s >= 0.72 ? best.value : value;
}

function normalize(raw, context) {
  const e = raw && raw.entities || {};
  const fc = raw && raw.fieldConfidence || {};
  const result = {
    intent: INTENTS.includes(raw && raw.intent) ? raw.intent : 'UNKNOWN',
    entities: {
      contact: e.contact ? resolveName(clean(e.contact), context.contacts || []) : null,
      amount: Number.isFinite(Number(e.amount)) ? Number(e.amount) : null,
      item: e.item ? resolveProduct(clean(e.item), context.products || []) : null,
      quantity: Number.isFinite(Number(e.quantity)) ? Number(e.quantity) : null,
      unit: e.unit ? clean(e.unit) : null,
      unitPrice: Number.isFinite(Number(e.unitPrice)) ? Number(e.unitPrice) : null,
      paidAmount: Number.isFinite(Number(e.paidAmount)) ? Number(e.paidAmount) : null,
      transactionDate: e.transactionDate || null,
      reminderTime: Number.isFinite(Number(e.reminderTime)) ? Number(e.reminderTime) : null,
      reminderDesc: e.reminderDesc ? clean(e.reminderDesc) : null,
      whatsappMessage: e.whatsappMessage ? clean(e.whatsappMessage) : null
    },
    confidence: Math.max(0, Math.min(1, Number(raw && (raw.intentConfidence ?? raw.confidence) || 0))),
    fieldConfidence: fc,
    missingFields: Array.isArray(raw && raw.missingFields) ? raw.missingFields.map(clean).filter(Boolean) : [],
    ambiguity: Array.isArray(raw && raw.ambiguity) ? raw.ambiguity.map(clean).filter(Boolean) : [],
    reasoning: clean(raw && raw.reasoning),
    provider: 'llm'
  };
  if (result.intent === 'WHATSAPP_DRAFT' && !result.entities.whatsappMessage) {
    const name = result.entities.contact || 'जी';
    const amount = result.entities.amount ? '₹' + Number(result.entities.amount).toLocaleString('en-IN') : 'आपका हिसाब';
    result.entities.whatsappMessage = 'नमस्ते ' + name + ' जी,\\n\\nआपका ' + amount + ' का हिसाब बकाया है। कृपया सुविधानुसार भुगतान कर दें।\\n\\nधन्यवाद 🙏';
  }
  return result;
}

function prompt(context) {
  return 'You are VaaniCore, the semantic understanding engine for VyaparVoice, a voice-first Indian merchant ledger. ' +
    'Understand natural Hindi, Hinglish, English, transliterated Hindi, code-mixed speech, reordered sentences and colloquial business language. ' +
    'Infer meaning from the whole utterance, never from keyword matching alone. Distinguish total money, quantity, unit price and paid amount. Do not treat every number as money. ' +
    'Do not invent customers or transactions. If two interpretations are plausible, lower confidence and put the conflict in ambiguity. ' +
    'For financial mutations, missing customer or amount must be listed in missingFields. Return only the JSON schema. ' +
    'Known customers: ' + JSON.stringify((context.contacts || []).map(c=>c.name).slice(0,200)) +
    '. Known products: ' + JSON.stringify((context.products || []).map(p=>p.name).slice(0,200));
}

export async function parseWithGemini(transcript, context = {}) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) +
    ':generateContent?key=' + encodeURIComponent(key);
  const body = {
    system_instruction: { parts: [{ text: prompt(context) }] },
    contents: [{ role: 'user', parts: [{ text: JSON.stringify({
      transcript: transcript,
      previousContext: context.conversation || null,
      currentTime: new Date().toISOString()
    }) }] }],
    generationConfig: { temperature: 0.1, responseMimeType: 'application/json', responseSchema: SCHEMA }
  };
  const response = await fetch(url, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) });
  if (!response.ok) throw new Error('Gemini HTTP ' + response.status);
  const data = await response.json();
  const text = data.candidates && data.candidates[0] && data.candidates[0].content &&
    data.candidates[0].content.parts && data.candidates[0].content.parts[0] &&
    data.candidates[0].content.parts[0].text;
  if (!text) throw new Error('Gemini returned no structured content');
  return normalize(JSON.parse(text), context);
}

function amount(text) {
  let m = text.match(/(?:₹|rs\\.?|inr\\s*)(\\d[\\d,]*(?:\\.\\d+)?)/i);
  if (m) return Number(m[1].replace(/,/g,''));
  m = text.match(/(\\d[\\d,]*(?:\\.\\d+)?)\\s*(?:rupaye|rupees|rupay|rs|₹)/i);
  if (m) return Number(m[1].replace(/,/g,''));
  m = text.match(/(\\d+(?:\\.\\d+)?)\\s*(k|hazaar|hazar|lakh|lac|crore)/i);
  if (m) return Number(m[1]) * ({k:1000,hazaar:1000,hazar:1000,lakh:100000,lac:100000,crore:10000000}[m[2].toLowerCase()]);
  return null;
}

function name(text) {
  const m = text.match(/\\b([A-Za-z][A-Za-z0-9_-]{2,30})\\s+(?:bhai|ji|ko|ka|ki|ke|se|ne|wala)\\b/i);
  if (m) return m[1];
  const d = text.match(/([\\u0900-\\u097F]{2,20})\\s+(?:जी|भाई|को|का|की|के|से|ने)\\b/);
  return d ? d[1] : null;
}

function item(text, products) {
  const lower = text.toLowerCase();
  for (const p of products) {
    if (lower.includes(String(p.name).toLowerCase()) || (p.nameHindi && text.includes(p.nameHindi))) return p.name;
  }
  return null;
}

function reminderTime(text) {
  const now = Date.now();
  let m = text.match(/(\\d+)\\s*(?:minute|min|मिनट)\\s*(?:mein|में|baad|बाद)?/i);
  if (m) return now + Number(m[1]) * 60000;
  m = text.match(/(\\d+)\\s*(?:hour|hours|ghante|घंटे)\\s*(?:mein|में|baad|बाद)?/i);
  if (m) return now + Number(m[1]) * 3600000;
  if (!/(kal|कल|tomorrow|aaj|आज|today)/i.test(text)) return null;
  const d = new Date(now);
  if (/(kal|कल|tomorrow)/i.test(text)) d.setDate(d.getDate()+1);
  d.setHours(/(shaam|शाम|evening)/i.test(text) ? 18 : /(raat|रात|night)/i.test(text) ? 21 : 8, 0, 0, 0);
  return d.getTime();
}

export function deterministicFallback(transcript, context = {}) {
  const text = clean(transcript);
  let intent = 'UNKNOWN';
  const rules = [
    ['CREDIT_ADD', /(?:add|जोड़|jama|जमा|write|लिख|enter|दर्ज|udhar|उधार|credit).*?(?:account|khata|खाता|account mein|खाते में|udhar|उधार)|(?:account|khata|खाता)\s+(?:mein|में)\s+(?:add|जोड़|jama|जमा|write|लिख)/i],
    ['CREDIT_REPAY', /(wapas|वापस|payment|भुगतान|jama|जमा|chuka|चुका|diye|दिए)/i],
    ['CREDIT_ADD', /(udhar|उधार|credit|khata|खाता|khate|खाते|baaki|बाकी|likh do|लिख दो)/i],
    ['BALANCE_CHECK', /(hisab|हिसाब|balance|statement|kitna baaki|कितना बाकी)/i],
    ['REMINDER_SET', /(yaad|याद|remind|reminder|bata dena|बता देना)/i],
    ['WHATSAPP_DRAFT', /(whatsapp|वॉट्सऐप|message|मैसेज|text bhejo|टेक्स्ट)/i],
    ['RATE_LOOKUP', /(rate|रेट|price|कीमत|daam|दाम)/i],
    ['STOCK_CHECK', /(stock|स्टॉक|bacha|बचा|maal|माल)/i]
  ];
  for (const [i,re] of rules) if (re.test(text)) { intent=i; break; }
  const entities = { contact:resolveName(name(text),context.contacts||[]), amount:amount(text), item:item(text,context.products||[]), reminderTime:reminderTime(text), reminderDesc:text };
  const missingFields = [];
  if (['CREDIT_ADD','CREDIT_REPAY'].includes(intent)) {
    if (!entities.contact) missingFields.push('contact');
    if (!entities.amount) missingFields.push('amount');
  }
  if (['RATE_LOOKUP','STOCK_CHECK'].includes(intent) && !entities.item) missingFields.push('item');
  return {
    intent, entities, confidence:intent === 'UNKNOWN' ? 0.12 : Math.max(0.35,0.58-missingFields.length*0.12),
    fieldConfidence:{contact:entities.contact?0.78:0.05,amount:entities.amount?0.86:0.05,item:entities.item?0.8:0.05},
    missingFields, ambiguity:[], reasoning:'Deterministic fallback parser used.', provider:'fallback'
  };
}

export async function parseHybridIntent(transcript, context = {}) {
  const started = Date.now();
  try {
    const llm = await parseWithGemini(transcript, context);
    if (llm) return {...llm, parseTimeMs:Date.now()-started};
  } catch (err) {
    console.warn('[VaaniCore] LLM unavailable:', err.message);
  }
  return {...deterministicFallback(transcript, context), parseTimeMs:Date.now()-started};
}
