# VyaparVoice — High-Level & Low-Level Design
> Version 1.0 | 29 Nov 2026 | Senior System Design Engineer

---

## PART A: HIGH-LEVEL DESIGN (HLD)

### 1. System Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      BROWSER CLIENT                         │
│                                                             │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │  Voice Layer  │───▶│ Intent Router │───▶│ Action Layer │  │
│  │  (Speech API) │    │  (Parser)     │    │  (Handlers)  │  │
│  └──────────────┘    └──────────────┘    └──────┬───────┘  │
│         │                    │                   │          │
│         ▼                    ▼                   ▼          │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │  UI: Listen   │    │ UI: Confirm   │    │ UI: Result   │  │
│  │  Feedback     │    │ Card + Edit   │    │ Feedback     │  │
│  └──────────────┘    └──────────────┘    └──────────────┘  │
│                              │                              │
│                    ┌─────────▼──────────┐                   │
│                    │   State Store       │                   │
│                    │   (useReducer)      │                   │
│                    └─────────┬──────────┘                   │
│                              │                              │
│                    ┌─────────▼──────────┐                   │
│                    │   localStorage      │                   │
│                    │   (Persistence)     │                   │
│                    └────────────────────┘                   │
│                                                             │
│  External: wa.me URL ──▶ WhatsApp App                      │
│  External: Notification API ──▶ Browser Notifications      │
└─────────────────────────────────────────────────────────────┘
```

### 2. Component Architecture

```
App (Root)
├── VoiceButton          — Push-to-talk capture, listening state
├── TranscriptDisplay    — Live partial/final transcript
├── ConfirmationCard     — Parsed intent summary, edit, confirm/cancel
│   ├── LedgerConfirm    — Credit/repay specific fields
│   ├── ReminderConfirm  — Time, description fields
│   ├── LookupResult     — Rate/stock display
│   └── WhatsAppDraft    — Recipient, message, edit, send
├── LedgerView           — Customer balances list
├── ReminderList         — Active reminders
├── ProductCatalog       — Rates and stock (settings)
└── StatusBar            — Connection, mic status, language toggle
```

### 3. Data Flow Diagram

```
                    ┌─────────┐
                    │ Merchant │
                    │ (Voice)  │
                    └────┬────┘
                         │ speaks
                         ▼
                ┌────────────────┐
                │  Web Speech API │
                │  SpeechRecog.   │
                └────────┬───────┘
                         │ transcript (string)
                         ▼
                ┌────────────────┐
                │  Intent Router  │
                │  intentRouter.js│
                └────────┬───────┘
                         │ ParsedIntent {intent, entities, confidence}
                         ▼
                ┌────────────────┐
            ┌───│ State Dispatch  │───┐
            │   │ SHOW_CONFIRM    │   │
            │   └────────────────┘   │
            ▼                        ▼
     [User Edits]            [User Confirms]
            │                        │
            ▼                        ▼
     ┌──────────┐           ┌────────────────┐
     │ Update    │           │ Action Handler  │
     │ Fields    │           │ shopActions.js  │
     └──────────┘           └────────┬───────┘
                                     │
                    ┌────────────────┼────────────────┐
                    ▼                ▼                ▼
            ┌──────────┐    ┌──────────┐    ┌──────────────┐
            │ Ledger    │    │ Reminder  │    │ WhatsApp     │
            │ Write     │    │ Schedule  │    │ wa.me open   │
            │ localStorage│  │ setTimeout│    │ (new tab)    │
            └──────────┘    └──────────┘    └──────────────┘
```

### 4. State Machine

```
                          ┌──────────┐
                   ┌─────▶│   IDLE   │◀─────────────┐
                   │      └────┬─────┘              │
                   │           │ press mic           │
                   │           ▼                     │
                   │      ┌──────────┐              │
                   │      │LISTENING │              │
                   │      └────┬─────┘              │
                   │           │ transcript ready    │
                   │           ▼                     │
                   │      ┌──────────┐              │
                   │      │ PARSING  │              │
                   │      └────┬─────┘              │
                   │           │ intent parsed       │
                   │           ▼                     │
                   │      ┌──────────────┐          │
                   │      │ CONFIRMING   │          │
                   │      │ (show card)  │          │
                   │      └──┬──────┬───┘          │
                   │   cancel│      │confirm       │
                   │         ▼      ▼              │
                   │      ┌──────────────┐         │
                   └──────│  EXECUTING   │─────────┘
                          │  (action)    │  done/error
                          └──────────────┘
```

---

## PART B: LOW-LEVEL DESIGN (LLD)

### 5. Data Models

#### 5.1 ParsedIntent
```typescript
interface ParsedIntent {
  id: string;                    // UUID
  timestamp: number;             // Date.now()
  rawTranscript: string;         // Original spoken text
  intent: IntentType;            // Enum of supported intents
  entities: {
    contact?: string;            // Customer name
    contactPhone?: string;       // Phone number if known
    amount?: number;             // Money amount
    item?: string;               // Product name
    reminderTime?: number;       // Unix timestamp for reminder
    reminderDesc?: string;       // Reminder description
    whatsappMessage?: string;    // Draft message text
  };
  confidence: number;            // 0.0 - 1.0
  lowConfidenceFields: string[]; // Fields needing review
}

type IntentType = 
  | 'CREDIT_ADD'
  | 'CREDIT_REPAY'
  | 'BALANCE_CHECK'
  | 'REMINDER_SET'
  | 'RATE_LOOKUP'
  | 'STOCK_CHECK'
  | 'WHATSAPP_DRAFT'
  | 'UNKNOWN';
```

#### 5.2 LedgerEntry
```typescript
interface LedgerEntry {
  id: string;
  timestamp: number;
  customerName: string;
  type: 'CREDIT' | 'REPAYMENT';
  amount: number;
  item?: string;
  note?: string;
}

interface CustomerBalance {
  name: string;
  phone?: string;
  totalCredit: number;
  totalRepaid: number;
  balance: number;           // totalCredit - totalRepaid
  entries: LedgerEntry[];
}
```

#### 5.3 Reminder
```typescript
interface Reminder {
  id: string;
  createdAt: number;
  fireAt: number;             // Unix timestamp
  description: string;
  customerName?: string;
  status: 'PENDING' | 'FIRED' | 'DISMISSED';
  timeoutId?: number;         // setTimeout reference
}
```

#### 5.4 Product
```typescript
interface Product {
  id: string;
  name: string;
  nameHindi?: string;         // Hindi name for matching
  rate: number;               // Price per unit
  unit: string;               // kg, bag, piece, etc.
  stock: number;
  lowStockThreshold: number;
}
```

### 6. Intent Router — Pattern Matching Rules

#### 6.1 Intent Detection Keywords
```
CREDIT_ADD:     udhar|उधार|credit|khata|खाता|likh|लिख|de do|दे दो|baki|बाकी
CREDIT_REPAY:   wapas|वापस|repay|paid|chuka|चुका|jama|जमा|return
BALANCE_CHECK:  kitna|कितना|balance|total|hisab|हिसाब|baaki kitna
REMINDER_SET:   yaad|याद|remind|alarm|subah|सुबह|shaam|शाम|kal|कल
RATE_LOOKUP:    rate|रेट|price|daam|दाम|kimat|कीमत|kitne ka
STOCK_CHECK:    stock|स्टॉक|maal|माल|available|hai kya|बचा
WHATSAPP_DRAFT: whatsapp|message|msg|bhej|भेज|send|bata do
```

#### 6.2 Hindi Number Extraction
```
ek=1, do=2, teen=3, chaar=4, paanch=5,
chhe=6, saat=7, aath=8, nau=9, das=10,
gyarah=11, barah=12, terah=13, chaudah=14, pandrah=15,
solah=16, satrah=17, atharah=18, unnis=19, bees=20,
pachaas=50, sau=100, hazaar/hazar=1000, lakh=100000
```

#### 6.3 Time Expression Parsing
```
abhi      → now (Date.now())
aaj       → today
kal       → tomorrow (if past noon) or yesterday (context)
subah     → 8:00 AM
dopahar   → 12:00 PM  
shaam     → 6:00 PM
raat      → 9:00 PM
X baje    → X:00 (24hr context)
X minute  → Date.now() + X*60000
```

### 7. Module Interface Contracts

#### 7.1 `intentRouter.js`
```javascript
/**
 * @param {string} transcript - Raw speech transcript
 * @returns {ParsedIntent} - Structured intent with entities and confidence
 */
export function parseTranscript(transcript) → ParsedIntent

/**
 * @param {string} text - Text to extract Hindi/English numbers from
 * @returns {number|null} - Extracted number or null
 */
export function extractNumber(text) → number | null

/**
 * @param {string} text - Text containing time expression
 * @returns {number|null} - Unix timestamp or null
 */
export function extractTime(text) → number | null
```

#### 7.2 `shopActions.js`
```javascript
/**
 * @param {string} customer - Customer name
 * @param {number} amount - Credit amount
 * @param {string} [item] - Optional item
 * @returns {LedgerEntry} - Created entry
 */
export function addCredit(customer, amount, item?) → LedgerEntry

/**
 * @param {string} customer - Customer name  
 * @param {number} amount - Repayment amount
 * @returns {LedgerEntry} - Created entry
 */
export function addRepayment(customer, amount) → LedgerEntry

/**
 * @param {string} [customer] - Optional filter by customer
 * @returns {CustomerBalance[]} - Balance summaries
 */
export function getBalances(customer?) → CustomerBalance[]

/**
 * @param {string} description - What to remind
 * @param {number} fireAt - When to fire (unix ms)
 * @param {string} [customer] - Optional linked customer
 * @returns {Reminder} - Created reminder
 */
export function createReminder(description, fireAt, customer?) → Reminder

/**
 * @param {string} query - Product name/hindi name
 * @returns {Product|null} - Matching product or null
 */
export function lookupProduct(query) → Product | null

/**
 * @param {string} phone - Recipient phone
 * @param {string} message - Message text
 * @returns {string} - wa.me URL
 */
export function buildWhatsAppURL(phone, message) → string
```

#### 7.3 `storageService.js`
```javascript
export function loadLedger() → LedgerEntry[]
export function saveLedger(entries: LedgerEntry[]) → void
export function loadReminders() → Reminder[]
export function saveReminders(reminders: Reminder[]) → void
export function loadProducts() → Product[]
export function saveProducts(products: Product[]) → void
export function loadContacts() → Contact[]
export function saveContacts(contacts: Contact[]) → void
```

### 8. Confirmation Card UI Spec

```
┌─────────────────────────────────────────┐
│  🎯 Credit Entry                    ✕  │
│─────────────────────────────────────────│
│                                         │
│  Customer:  [Ramesh         ] ⚠️ 72%   │
│  Amount:    [₹ 500          ]           │
│  Item:      [Cement         ]           │
│                                         │
│  "Ramesh ka 500 rupaye cement udhar"    │
│                                         │
│  ┌──────────┐     ┌──────────────────┐  │
│  │  ❌ Cancel │     │  ✅ Confirm (हाँ) │  │
│  └──────────┘     └──────────────────┘  │
└─────────────────────────────────────────┘

Legend:
  ⚠️ = Amber highlight on low-confidence field (< 0.7)
  Fields are tappable for inline editing
  Confirm button is large (primary burgundy)
  Cancel is outlined (secondary)
```

### 9. File-to-Module Mapping

| File | Module | Responsibility |
|------|--------|---------------|
| `index.html` | Shell | HTML entry point, root div, meta tags |
| `src/main.jsx` | Bootstrap | React root mount, context providers |
| `src/App.jsx` | Orchestrator | Main layout, state machine, routing |
| `src/App.module.css` | Styles | Root layout styles |
| `src/services/intentRouter.js` | Intent Parser | Transcript → ParsedIntent |
| `src/services/shopActions.js` | Action Handlers | Ledger, reminders, lookup, WhatsApp |
| `src/services/storageService.js` | Persistence | localStorage abstraction |
| `src/services/speechService.js` | Voice | Web Speech API wrapper |
| `src/hooks/useAppReducer.js` | State | App state, reducer, actions |
| `src/components/VoiceButton.jsx` | UI | Push-to-talk button |
| `src/components/TranscriptDisplay.jsx` | UI | Live transcript |
| `src/components/ConfirmationCard.jsx` | UI | Intent confirmation + edit |
| `src/components/LedgerView.jsx` | UI | Customer balances |
| `src/components/ReminderList.jsx` | UI | Active reminders |
| `src/utils/constants.js` | Config | Keywords, patterns, defaults |
| `src/__tests__/intentRouter.test.js` | Test | Parser tests |
| `src/__tests__/shopActions.test.js` | Test | Action handler tests |
| `vite.config.js` | Build | Vite configuration |
| `Dockerfile` | Deploy | Container build |
| `docker-compose.yml` | Deploy | Container orchestration |
| `.env.example` | Config | Environment variable template |
