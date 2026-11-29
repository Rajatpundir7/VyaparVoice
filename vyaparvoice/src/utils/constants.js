/* Contains: Application constants, keyword dictionaries, and configuration defaults.
   Provides: Centralized config for intent keywords, Hindi number maps, time expressions,
   default products, and UI theme tokens used across all modules. */

// ─── Intent Detection Keywords ───────────────────────────────────────────────
export const INTENT_KEYWORDS = {
  CREDIT_ADD: [
    'udhar', 'उधार', 'credit', 'khata', 'खाता', 'likh', 'लिख',
    'de do', 'दे दो', 'baki', 'बाकी', 'udhaar', 'dena', 'देना',
    'khate mein', 'खाते में', 'jod', 'जोड़'
  ],
  CREDIT_REPAY: [
    'wapas', 'वापस', 'repay', 'paid', 'chuka', 'चुका', 'jama', 'जमा',
    'return', 'diya', 'दिया', 'de diya', 'दे दिया', 'payment aaya',
    'paise aaye', 'पैसे आये', 'bhugtan', 'भुगतान'
  ],
  BALANCE_CHECK: [
    'kitna', 'कितना', 'balance', 'total', 'hisab', 'हिसाब',
    'baaki kitna', 'बाकी कितना', 'kul', 'कुल', 'check', 'dekh', 'देख'
  ],
  REMINDER_SET: [
    'yaad', 'याद', 'remind', 'alarm', 'reminder', 'subah', 'सुबह',
    'shaam', 'शाम', 'kal', 'कल', 'alert', 'bata dena', 'बता देना'
  ],
  RATE_LOOKUP: [
    'rate', 'रेट', 'price', 'daam', 'दाम', 'kimat', 'कीमत',
    'kitne ka', 'कितने का', 'kya rate', 'bhav', 'भाव', 'mol', 'मोल'
  ],
  STOCK_CHECK: [
    'stock', 'स्टॉक', 'maal', 'माल', 'available', 'hai kya', 'है क्या',
    'bacha', 'बचा', 'inventory', 'kitna maal', 'कितना माल'
  ],
  WHATSAPP_DRAFT: [
    'whatsapp', 'message', 'msg', 'bhej', 'भेज', 'send', 'bata do',
    'बता दो', 'likhke bhej', 'लिखके भेज', 'sms', 'text'
  ],
};

// ─── Hindi Number Words → Numeric Values ─────────────────────────────────────
export const HINDI_NUMBERS = {
  'ek': 1, 'एक': 1,
  'do': 2, 'दो': 2,
  'teen': 3, 'तीन': 3,
  'chaar': 4, 'char': 4, 'चार': 4,
  'paanch': 5, 'panch': 5, 'पांच': 5, 'पाँच': 5,
  'chhe': 6, 'cheh': 6, 'छ': 6, 'छह': 6,
  'saat': 7, 'sat': 7, 'सात': 7,
  'aath': 8, 'ath': 8, 'आठ': 8,
  'nau': 9, 'नौ': 9,
  'das': 10, 'दस': 10,
  'gyarah': 11, 'ग्यारह': 11,
  'barah': 12, 'बारह': 12,
  'terah': 13, 'तेरह': 13,
  'chaudah': 14, 'चौदह': 14,
  'pandrah': 15, 'पंद्रह': 15,
  'solah': 16, 'सोलह': 16,
  'satrah': 17, 'सत्रह': 17,
  'atharah': 18, 'अठारह': 18,
  'unnis': 19, 'उन्नीस': 19,
  'bees': 20, 'बीस': 20,
  'pachees': 25, 'पच्चीस': 25,
  'tees': 30, 'तीस': 30,
  'paintees': 35, 'पैंतीस': 35,
  'chaalees': 40, 'चालीस': 40,
  'pachaas': 50, 'पचास': 50,
  'saath': 60, 'साठ': 60,
  'sattar': 70, 'सत्तर': 70,
  'assi': 80, 'अस्सी': 80,
  'nabbe': 90, 'नब्बे': 90,
  'sau': 100, 'सौ': 100,
  'hazaar': 1000, 'hazar': 1000, 'हज़ार': 1000, 'हजार': 1000,
  'lakh': 100000, 'lac': 100000, 'लाख': 100000,
};

// ─── Multiplier words ────────────────────────────────────────────────────────
export const MULTIPLIERS = {
  'sau': 100, 'सौ': 100, 'hundred': 100,
  'hazaar': 1000, 'hazar': 1000, 'हज़ार': 1000, 'हजार': 1000, 'thousand': 1000,
  'lakh': 100000, 'lac': 100000, 'लाख': 100000,
};

// ─── Time Expression Keywords ────────────────────────────────────────────────
export const TIME_KEYWORDS = {
  'abhi': 'now', 'अभी': 'now', 'now': 'now',
  'aaj': 'today', 'आज': 'today', 'today': 'today',
  'kal': 'tomorrow', 'कल': 'tomorrow', 'tomorrow': 'tomorrow',
  'parson': 'day_after', 'परसों': 'day_after',
  'subah': '08:00', 'सुबह': '08:00', 'morning': '08:00',
  'dopahar': '12:00', 'दोपहर': '12:00', 'afternoon': '12:00',
  'shaam': '18:00', 'शाम': '18:00', 'evening': '18:00',
  'raat': '21:00', 'रात': '21:00', 'night': '21:00',
};

// ─── Confirmation Voice Keywords ─────────────────────────────────────────────
export const CONFIRM_KEYWORDS = ['haan', 'हाँ', 'ha', 'yes', 'theek', 'ठीक', 'ok', 'okay', 'confirm', 'sahi', 'सही', 'done'];
export const CANCEL_KEYWORDS = ['nahi', 'नहीं', 'no', 'cancel', 'ruko', 'रुको', 'band', 'बंद', 'mat', 'मत', 'galat', 'गलत'];

// ─── Default Product Catalog (Agri-Input + Kirana) ───────────────────────────
export const DEFAULT_PRODUCTS = [
  { id: 'p1', name: 'DAP', nameHindi: 'डीएपी', rate: 1350, unit: 'bag', stock: 45, lowStockThreshold: 10 },
  { id: 'p2', name: 'Urea', nameHindi: 'यूरिया', rate: 267, unit: 'bag', stock: 120, lowStockThreshold: 20 },
  { id: 'p3', name: 'Cement', nameHindi: 'सीमेंट', rate: 380, unit: 'bag', stock: 30, lowStockThreshold: 5 },
  { id: 'p4', name: 'Sugar', nameHindi: 'चीनी', rate: 42, unit: 'kg', stock: 200, lowStockThreshold: 25 },
  { id: 'p5', name: 'Atta', nameHindi: 'आटा', rate: 35, unit: 'kg', stock: 150, lowStockThreshold: 20 },
  { id: 'p6', name: 'Rice', nameHindi: 'चावल', rate: 55, unit: 'kg', stock: 180, lowStockThreshold: 30 },
  { id: 'p7', name: 'Oil', nameHindi: 'तेल', rate: 160, unit: 'litre', stock: 50, lowStockThreshold: 10 },
  { id: 'p8', name: 'Pesticide', nameHindi: 'कीटनाशक', rate: 450, unit: 'bottle', stock: 25, lowStockThreshold: 5 },
  { id: 'p9', name: 'Seeds', nameHindi: 'बीज', rate: 220, unit: 'kg', stock: 60, lowStockThreshold: 10 },
  { id: 'p10', name: 'NPK', nameHindi: 'एनपीके', rate: 1200, unit: 'bag', stock: 35, lowStockThreshold: 8 },
];

// ─── Default Contacts ────────────────────────────────────────────────────────
export const DEFAULT_CONTACTS = [
  { name: 'Ramesh', phone: '9876543210' },
  { name: 'Suresh', phone: '9876543211' },
  { name: 'Mahesh', phone: '9876543212' },
  { name: 'Dinesh', phone: '9876543213' },
  { name: 'Rajesh', phone: '9876543214' },
  { name: 'Mukesh', phone: '9876543215' },
  { name: 'Ganesh', phone: '9876543216' },
  { name: 'Priya', phone: '9876543217' },
  { name: 'Sita', phone: '9876543218' },
  { name: 'Geeta', phone: '9876543219' },
];

// ─── App State Machine States ────────────────────────────────────────────────
export const APP_STATES = {
  IDLE: 'IDLE',
  LISTENING: 'LISTENING',
  PARSING: 'PARSING',
  CONFIRMING: 'CONFIRMING',
  EXECUTING: 'EXECUTING',
  SUCCESS: 'SUCCESS',
  ERROR: 'ERROR',
};

// ─── Action Types ────────────────────────────────────────────────────────────
export const ACTION_TYPES = {
  START_LISTENING: 'START_LISTENING',
  STOP_LISTENING: 'STOP_LISTENING',
  SET_TRANSCRIPT: 'SET_TRANSCRIPT',
  SET_PARTIAL_TRANSCRIPT: 'SET_PARTIAL_TRANSCRIPT',
  PARSE_COMPLETE: 'PARSE_COMPLETE',
  CONFIRM_ACTION: 'CONFIRM_ACTION',
  CANCEL_ACTION: 'CANCEL_ACTION',
  EDIT_FIELD: 'EDIT_FIELD',
  EXECUTION_SUCCESS: 'EXECUTION_SUCCESS',
  EXECUTION_ERROR: 'EXECUTION_ERROR',
  RESET: 'RESET',
  SET_LANGUAGE: 'SET_LANGUAGE',
  LOAD_LEDGER: 'LOAD_LEDGER',
  LOAD_REMINDERS: 'LOAD_REMINDERS',
  LOAD_PRODUCTS: 'LOAD_PRODUCTS',
  ADD_LEDGER_ENTRY: 'ADD_LEDGER_ENTRY',
  ADD_REMINDER: 'ADD_REMINDER',
  DISMISS_REMINDER: 'DISMISS_REMINDER',
  UPDATE_PRODUCTS: 'UPDATE_PRODUCTS',
  SET_VIEW: 'SET_VIEW',
  SPEECH_ERROR: 'SPEECH_ERROR',
};

// ─── View Names ──────────────────────────────────────────────────────────────
export const VIEWS = {
  HOME: 'HOME',
  LEDGER: 'LEDGER',
  REMINDERS: 'REMINDERS',
  PRODUCTS: 'PRODUCTS',
};
