/* Contains: Application constants, keyword dictionaries, and configuration defaults.
   Provides: Centralized config for intent keywords, Hindi number maps, time expressions,
   default products, and UI theme tokens used across all modules. Enhanced with extensive
   Hindi/Hinglish vocabulary, colloquial shop terms, honorifics, and Devanagari numerals. */

// ─── Intent Detection Keywords (Vastly Expanded for Indian Trade) ───────────
export const INTENT_KEYWORDS = {
  CREDIT_ADD: [
    'udhar', 'उधार', 'credit', 'khata', 'खाता', 'likh', 'लिख', 'likho', 'लिखो',
    'likhna', 'लिखना', 'likh do', 'लिख दो', 'likh lo', 'लिख लो',
    'de do', 'दे दो', 'diya', 'दिया', 'de diya', 'दे दिया', 'diye', 'दिये',
    'baki', 'बाकी', 'udhaar', 'उधार', 'dena', 'देना', 'dena hai', 'देना है',
    'khate mein', 'खाते में', 'khata banao', 'खाता बनाओ', 'jod', 'जोड़', 'jod do', 'जोड़ दो',
    'chada', 'चढ़ा', 'chada do', 'चढ़ा दो', 'chadao', 'चढ़ाओ',
    'naam pe', 'नाम पे', 'naam par', 'नाम पर', 'entry', 'entry karo', 'एंट्री',
    'udhari', 'उधारी', 'udhari likho', 'उधारी लिखो', 'maal diya', 'माल दिया'
  ],
  CREDIT_REPAY: [
    'wapas', 'वापस', 'wapas diya', 'वापस दिया', 'wapas kiya', 'वापस किया',
    'repay', 'repayment', 'paid', 'chuka', 'चुका', 'chuka diya', 'चुका दिया',
    'jama', 'जमा', 'jama karo', 'जमा करो', 'jama kiye', 'जमा किये', 'jama kiya', 'जमा किया',
    'return', 'de gaya', 'दे गया', 'de gaye', 'दे गए',
    'payment aaya', 'पेमेंट आया', 'paise aaye', 'पैसे आये', 'paise diye', 'पैसे दिए',
    'bhugtan', 'भुगतान', 'vasool', 'वसूल', 'vasooli', 'वसूली',
    'clear', 'clear kar diya', 'क्लियर', 'hisab barabar', 'हिसाब बराबर',
    'kat do', 'काट दो', 'kam kar do', 'कम कर दो', 'minus karo', 'माइनस करो'
  ],
  BALANCE_CHECK: [
    'kitna', 'कितना', 'balance', 'बैलेंस', 'total', 'टोटल', 'hisab', 'हिसाब',
    'hisab dikhao', 'हिसाब दिखाओ', 'hisab batao', 'हिसाब बताओ', 'hisab check',
    'baaki kitna', 'बाकी कितना', 'kul', 'कुल', 'check', 'चेक', 'dekh', 'देख', 'dekho', 'देखो',
    'kitna baaki', 'कितना बाकी', 'kitna bacha', 'कितना बचा', 'kitna lena hai', 'कितना लेना है',
    'kitna dena hai', 'कितना देना है', 'baki batao', 'बाकी बताओ', 'khata dikhao', 'खाता दिखाओ',
    'statement', 'स्टेटमेंट', 'ledger', 'लेज़र'
  ],
  REMINDER_SET: [
    'yaad', 'याद', 'yaad dilana', 'याद दिलाना', 'remind', 'रिमाइंडर', 'alarm', 'अलार्म',
    'reminder', 'subah', 'सुबह', 'shaam', 'शाम', 'dopahar', 'दोपहर', 'raat', 'रात',
    'kal', 'कल', 'parson', 'परसों', 'alert', 'अलर्ट', 'bata dena', 'बता देना',
    'phone karna', 'फ़ोन करना', 'call karna', 'कॉल करना', 'bol dena', 'बोल देना',
    'yaad rakhna', 'याद रखना', 'follow up', 'फॉलो अप'
  ],
  RATE_LOOKUP: [
    'rate', 'रेट', 'price', 'प्राइस', 'daam', 'दाम', 'kimat', 'कीमत',
    'kitne ka', 'कितने का', 'kitne me', 'कितने में', 'kya rate', 'क्या रेट',
    'bhav', 'भाव', 'bhav kya hai', 'भाव क्या है', 'mol', 'मोल',
    'kitne rupaye ka', 'कितने रुपये का', 'kaise diya', 'कैसे दिया'
  ],
  STOCK_CHECK: [
    'stock', 'स्टॉक', 'maal', 'माल', 'available', 'hai kya', 'है क्या',
    'bacha', 'बचा', 'bacha hai', 'बचा है', 'inventory', 'इन्वेंट्री',
    'kitna maal', 'कितना माल', 'kitna bacha', 'कितना बचा', 'pada hai', 'पड़ा है',
    'bori', 'बोरी', 'packet', 'पैकेट', 'khatam', 'ख़त्म', 'khatam to nahi'
  ],
  WHATSAPP_DRAFT: [
    'whatsapp', 'व्हाट्सएप', 'वॉट्सऐप', 'message', 'मैसेज', 'msg',
    'bhej', 'भेज', 'bhejo', 'भेजो', 'send', 'सेंड', 'bata do', 'बता दो',
    'likhke bhej', 'लिखके भेज', 'sms', 'एसएमएस', 'text', 'टेक्स्ट',
    'text karo', 'टेक्स्ट करो', 'whatsapp karo', 'व्हाट्सएप करो'
  ],
};

// ─── Hindi & Hinglish Number Words → Numeric Values ─────────────────────────
export const HINDI_NUMBERS = {
  // 1-10
  'ek': 1, 'एक': 1, '१': 1, 'one': 1,
  'do': 2, 'दो': 2, '२': 2, 'two': 2,
  'teen': 3, 'तीन': 3, '३': 3, 'three': 3,
  'chaar': 4, 'char': 4, 'चार': 4, '४': 4, 'four': 4,
  'paanch': 5, 'panch': 5, 'पांच': 5, 'पाँच': 5, '५': 5, 'five': 5,
  'chhe': 6, 'cheh': 6, 'chheh': 6, 'छ': 6, 'छह': 6, '६': 6, 'six': 6,
  'saat': 7, 'sat': 7, 'सात': 7, '७': 7, 'seven': 7,
  'aath': 8, 'ath': 8, 'आठ': 8, '८': 8, 'eight': 8,
  'nau': 9, 'नौ': 9, '९': 9, 'nine': 9,
  'das': 10, 'दस': 10, '१०': 10, 'ten': 10,

  // 11-20
  'gyarah': 11, 'gairah': 11, 'ग्यारह': 11,
  'barah': 12, 'बारह': 12,
  'terah': 13, 'तेरह': 13,
  'chaudah': 14, 'चौदह': 14,
  'pandrah': 15, 'पंद्रह': 15,
  'solah': 16, 'सोलह': 16,
  'satrah': 17, 'सत्रह': 17,
  'atharah': 18, 'अठारह': 18,
  'unnis': 19, 'उन्नीस': 19,
  'bees': 20, 'बीस': 20,

  // 21-100 round numbers & colloquial amounts
  'pachees': 25, 'pachis': 25, 'पच्चीस': 25,
  'tees': 30, 'तीस': 30,
  'paintees': 35, 'पैंतीस': 35,
  'chaalees': 40, 'chalis': 40, 'चालीस': 40,
  'pachaas': 50, 'pachas': 50, 'पचास': 50,
  'saath': 60, 'sath': 60, 'साठ': 60,
  'sattar': 70, 'सत्तर': 70,
  'assi': 80, 'अस्सी': 80,
  'nabbe': 90, 'नब्बे': 90,

  // Fractional / Colloquial Hindi amounts
  'dedh sau': 150, 'डेढ़ सौ': 150,
  'dhai sau': 250, 'ढाई सौ': 250,
  'dedh hazar': 1500, 'dedh hazaar': 1500, 'डेढ़ हज़ार': 1500,
  'dhai hazar': 2500, 'dhai hazaar': 2500, 'ढाई हज़ार': 2500,

  // Hundred & above
  'sau': 100, 'सौ': 100, 'hundred': 100,
  'hazaar': 1000, 'hazar': 1000, 'हज़ार': 1000, 'हजार': 1000, 'thousand': 1000,
  'lakh': 100000, 'lac': 100000, 'लाख': 100000,
  'crore': 10000000, 'करोड़': 10000000,
};

// ─── Multipliers ─────────────────────────────────────────────────────────────
export const MULTIPLIERS = {
  'sau': 100, 'सौ': 100, 'hundred': 100,
  'hazaar': 1000, 'hazar': 1000, 'हज़ार': 1000, 'हजार': 1000, 'thousand': 1000,
  'k': 1000,
  'lakh': 100000, 'lac': 100000, 'लाख': 100000,
  'crore': 10000000, 'करोड़': 10000000,
};

// ─── Honorifics & Titles (Stripped from contact candidate names) ──────────────
export const HONORIFICS = [
  'bhai', 'भाई', 'ji', 'जी', 'sahab', 'साहब', 'saheb',
  'seth', 'सेठ', 'babuji', 'बाबूजी', 'uncle', 'अंकल',
  'babu', 'बाबू', 'chacha', 'चाचा', 'dada', 'दादा', 'sir', 'सर'
];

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
export const CONFIRM_KEYWORDS = [
  'haan', 'हाँ', 'ha', 'yes', 'theek', 'ठीक', 'ok', 'okay',
  'confirm', 'sahi', 'सही', 'done', 'kar do', 'कर दो', 'pakka', 'पक्का'
];
export const CANCEL_KEYWORDS = [
  'nahi', 'नहीं', 'no', 'cancel', 'ruko', 'रुको', 'band', 'बंद',
  'mat', 'मत', 'galat', 'गलत', 'hatao', 'हटाओ', 'rehne do', 'रहने दो'
];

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
  { id: 'p11', name: 'Wheat', nameHindi: 'गेहूं', rate: 28, unit: 'kg', stock: 300, lowStockThreshold: 40 },
  { id: 'p12', name: 'Mustard', nameHindi: 'सरसों', rate: 68, unit: 'kg', stock: 80, lowStockThreshold: 15 },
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
  { name: 'Manoj', phone: '9876543220' },
  { name: 'Sharma', phone: '9876543221' },
  { name: 'Gupta', phone: '9876543222' },
  { name: 'Verma', phone: '9876543223' },
  { name: 'Yadav', phone: '9876543224' },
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
  OPEN_SETTINGS: 'OPEN_SETTINGS',
  CLOSE_SETTINGS: 'CLOSE_SETTINGS',
  OPEN_MIC_MODAL: 'OPEN_MIC_MODAL',
  CLOSE_MIC_MODAL: 'CLOSE_MIC_MODAL',
};

// ─── View Names ──────────────────────────────────────────────────────────────
export const VIEWS = {
  HOME: 'HOME',
  LEDGER: 'LEDGER',
  REMINDERS: 'REMINDERS',
  PRODUCTS: 'PRODUCTS',
  HISTORY: 'HISTORY',
};
