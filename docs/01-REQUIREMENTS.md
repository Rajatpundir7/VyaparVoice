# VyaparVoice — Requirements Specification Document
> Version 1.0 | 29 Nov 2026 | Senior System Design Engineer

---

## 1. Problem Statement

**Who:** 60M+ Indian retail shopkeepers (kirana stores) and agri-input dealers who manage daily credit (udhar), inventory lookups, payment reminders, and customer communication manually — using paper notebooks, basic phone contacts, or by memory.

**Pain:**
- Hands are occupied (weighing, packing, counting cash) — can't type or tap.
- Paper ledgers are error-prone, unsearchable, and easily lost.
- WhatsApp messages to customers about dues are composed manually, one-by-one.
- Reminders for payment collection or restock are forgotten.
- Code-switched Hindi/Hinglish/English speech is their natural mode; no existing app supports it natively.

**Why Voice:** Speaking is the fastest, most natural input mode when hands are busy. A voice-first interface removes the friction of navigating menus, typing amounts, and searching contacts — letting the merchant say *"Ramesh ka 500 rupaye udhar likh do"* and get it done in one breath.

---

## 2. Business Requirements

| ID | Requirement | Priority | Success Metric |
|----|------------|----------|----------------|
| BR-1 | Enable voice-driven credit (udhar) entry and tracking | P0 | Merchant can log a credit entry in < 5 seconds of speech |
| BR-2 | Support natural Hindi/Hinglish/English mixed speech | P0 | ≥ 85% intent accuracy on code-switched input |
| BR-3 | Generate editable WhatsApp message drafts from voice | P0 | Draft generated and confirmed in < 3 taps/voice commands |
| BR-4 | Set payment/restock reminders from spoken time expressions | P1 | Reminder fires at correct time ± 1 min |
| BR-5 | Quick product rate and stock lookup by voice | P1 | Answer displayed within 1.5s of query end |
| BR-6 | Zero silent errors — all mutations require confirmation | P0 | 0% unconfirmed ledger writes or message sends |
| BR-7 | Work without mandatory API keys for core demo | P0 | App boots and shows main screen with graceful "key not set" fallback |

---

## 3. Functional Requirements

### 3.1 Voice Capture & Transcript Intake
| ID | Requirement |
|----|------------|
| FR-1 | Push-to-talk button with large touch target (≥ 64×64 dp) for use with greasy/busy hands |
| FR-2 | Real-time visual feedback: listening indicator, partial transcript, final transcript |
| FR-3 | Support `hi-IN` (Hindi) and `en-IN` (English-India) language modes via Web Speech API |
| FR-4 | Fallback: If Web Speech API unavailable, show manual text input field |
| FR-5 | Noise detection: If confidence < 0.4, prompt "Dobara boliye" (Please repeat) |

### 3.2 Intent & Entity Extraction
| ID | Requirement |
|----|------------|
| FR-6 | Parse transcript into structured intent: `{intent, contact, amount, item, reminderTime, whatsappDraft, confidence}` |
| FR-7 | Supported intents: `CREDIT_ADD`, `CREDIT_REPAY`, `BALANCE_CHECK`, `REMINDER_SET`, `RATE_LOOKUP`, `STOCK_CHECK`, `WHATSAPP_DRAFT` |
| FR-8 | Extract Hindi number words (pachaas → 50, paanch sau → 500) and mixed formats |
| FR-9 | Extract time expressions: "kal subah" → tomorrow 8 AM, "shaam ko" → today 6 PM |
| FR-10 | Multi-entity extraction from compound sentences: "Ramesh ka 500 udhar aur Suresh ko message bhejo" |

### 3.3 Credit Ledger
| ID | Requirement |
|----|------------|
| FR-11 | Add credit entry: customer name + amount + optional item |
| FR-12 | Record repayment: customer name + amount |
| FR-13 | Show running balance per customer |
| FR-14 | Ledger persisted in browser localStorage |
| FR-15 | Confirmation card before any ledger write |

### 3.4 Reminders & Alarms
| ID | Requirement |
|----|------------|
| FR-16 | Create reminder with: target description + time + optional customer link |
| FR-17 | Show active reminders list |
| FR-18 | Fire browser notification at scheduled time |
| FR-19 | Reminders persisted in localStorage |

### 3.5 Product Rate & Stock Lookup
| ID | Requirement |
|----|------------|
| FR-20 | Maintain simple product catalog (name, rate, stock quantity) in localStorage |
| FR-21 | Voice query: "cement ka rate kya hai" → show rate card |
| FR-22 | Low-stock alert threshold configurable per product |

### 3.6 WhatsApp Draft & Confirmation
| ID | Requirement |
|----|------------|
| FR-23 | Generate structured WhatsApp message from intent (payment reminder, balance summary, custom message) |
| FR-24 | Show editable draft card with recipient, message text |
| FR-25 | Inline edit via tap or re-speak |
| FR-26 | Confirm → open `wa.me` deep link (WhatsApp URL scheme) |
| FR-27 | Cancel → discard draft, return to listening |

### 3.7 Human-in-the-Loop Confirmation
| ID | Requirement |
|----|------------|
| FR-28 | Every parsed action shows confirmation card before execution |
| FR-29 | Low-confidence fields (< 0.7) highlighted in amber |
| FR-30 | Merchant can edit any field via tap or voice correction |
| FR-31 | Voice confirm: "haan" / "yes" / "theek hai" → execute |
| FR-32 | Voice reject: "nahi" / "no" / "cancel" → discard |

---

## 4. Non-Functional Requirements

| Category | Requirement | Target | Verification |
|----------|------------|--------|-------------|
| **Latency** | Speech-end to action card | < 1.5 seconds | Performance timestamps in console |
| **Reliability** | Zero silent mutations | 100% confirmed | Integration tests |
| **Availability** | Works offline for ledger/lookup | Core features work without network | Manual test with network disabled |
| **Usability** | Large touch targets, bilingual prompts | ≥ 64dp buttons, Hindi+English labels | UI review |
| **Accessibility** | High contrast, clear typography | WCAG AA on primary actions | Contrast checker |
| **Security** | No data leaves browser (except WhatsApp URL) | localStorage only, no backend | Code audit |
| **Maintainability** | Top-of-file comments, < 15 source files | Every file has header comment | Code review |
| **Portability** | Runs in Chrome/Edge on Android & Desktop | Tested on Chrome 120+ | Cross-browser test |
| **Scalability** | Handles 500+ ledger entries smoothly | No UI lag with 500 entries | Load test with synthetic data |
| **Startup** | App loads without API keys | Graceful degradation | Docker smoke test |

---

## 5. User Stories

| As a... | I want to... | So that... |
|---------|-------------|-----------|
| Kirana shopkeeper | Say "Ramesh ka 500 udhar" while packing goods | Credit is logged without putting down items |
| Agri-input dealer | Say "Suresh ko payment reminder kal subah" | I get reminded to collect payment tomorrow morning |
| Shop owner | Say "DAP ka rate batao" | I instantly know the price without flipping through price lists |
| Merchant | Say "Ramesh ko WhatsApp bhejo — 2000 baaki hai" | A WhatsApp draft is ready to send after I confirm |
| Any user | See a confirmation card before any action | Nothing is logged or sent by mistake |

---

## 6. Data Flow Summary

```
[Merchant speaks] 
  → [Web Speech API / Wispr Flow captures transcript]
    → [Intent Router parses intent + entities + confidence]
      → [Confirmation Card displayed with edit option]
        → [Merchant confirms / edits]
          → [Action Handler executes: Ledger write | Reminder set | WhatsApp open]
            → [Success feedback shown]
```

---

## 7. Constraints & Assumptions

1. **Browser-only deployment** — no backend server required for core features
2. **Web Speech API** is the primary STT engine (Chrome/Edge); Sarvam AI as optional upgrade
3. **localStorage** for persistence — sufficient for prototype; IndexedDB for future scale
4. **WhatsApp integration** via `wa.me` URL scheme — no Business API needed
5. **No authentication** required for prototype — single-merchant, single-device
6. **Wispr Flow** provides enhanced voice capture UX on top of browser speech recognition
