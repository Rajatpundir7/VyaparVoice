# VyaparVoice — व्यापार वॉइस 🗣️
> **Voice-first shop ledger, reminder, lookup, and WhatsApp action layer built for Indian retail and agri-input merchants**
> Built for the **Wispr Flow Hackathon 2026** (Round 2 Submission)

---

## ⚡ Quick Start (One Command)

### Using Docker (Judges / Evaluation)
```bash
docker compose up --build
```
Open **[http://localhost:3000](http://localhost:3000)** in Google Chrome or Microsoft Edge.
*No API keys or environment files required — boots with full core functionality immediately!*

### Local Development
```bash
cd vyaparvoice
npm install
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)**.

### Running Test Suite (49 Unit & Integration Tests)
```bash
cd vyaparvoice
npm test
```

---

## 🎯 What VyaparVoice Solves

60M+ Indian micro-merchants (kirana stores, seeds/fertilizer/pesticide dealers) manage daily credit (*udhar*), inventory lookups, payment reminders, and WhatsApp messaging manually. While weighing goods, packing bags, or handling cash, typing on a phone is impractical.

VyaparVoice turns natural spoken commands into verified business actions with a **zero-silent-error Human-in-the-Loop confirmation gate**.

### Core Voice Workflows Supported:
1. **Credit (Udhar) Logging**: *"Ramesh ka 500 rupaye cement udhar likh do"* → Records ₹500 credit under Ramesh with running balance.
2. **Repayment (Wapasi)**: *"Suresh ne 200 wapas diye"* → Deducts ₹200 from Suresh's outstanding balance.
3. **Product Rate & Stock Query**: *"DAP ka rate batao"* or *"Cement kitna bacha hai"* → Instant price/stock card.
4. **Time-Aware Reminders**: *"Ramesh ko kal subah yaad dilana"* → Schedules reminder for tomorrow 8:00 AM with native notification.
5. **WhatsApp Action Layer**: *"Ramesh ko WhatsApp bhejo — 2000 baaki hai"* → Generates a pre-filled professional Hindi/Hinglish message draft and opens `wa.me` deep link.
6. **Balance Check**: *"Ramesh ka hisab dikhao"* → Pulls up full customer ledger and statement.

---

## 🏗️ Senior System Engineering Documentation

Comprehensive architecture documents authored for this project:
- 📄 **[docs/01-REQUIREMENTS.md](file:///c:/Users/kulde/wisprflow%20hackathon/docs/01-REQUIREMENTS.md)**: Problem statement, 32 functional requirements, non-functional latency/reliability metrics, user stories.
- 📄 **[docs/02-TECHNOLOGY-COMPARISON.md](file:///c:/Users/kulde/wisprflow%20hackathon/docs/02-TECHNOLOGY-COMPARISON.md)**: In-depth comparison of 2-3 alternatives per layer (STT engines, frontend frameworks, NLP parsers, state stores, WhatsApp APIs) with rationale for selected tech.
- 📄 **[docs/03-HLD-LLD.md](file:///c:/Users/kulde/wisprflow%20hackathon/docs/03-HLD-LLD.md)**: High-Level Design (HLD) diagrams, state machines, Low-Level Design (LLD) data contracts, regex parsing tables, and UI specs.

---

## 🎨 Visual System & UI

Designed with a tailored palette for Indian merchants:
- **Warm Cream Beige (`#F5F0E8`)**: Glare-free, warm backdrop suitable for bright sunlight and dimly lit counter tops.
- **Muted Sage Grey (`#8B9D83`)**: Balanced neutral surfaces and low-distraction cards.
- **Deep Burgundy (`#722F37`)**: High-contrast, decisive call-to-action color for the microphone, headers, and primary buttons.
- Touch targets $\ge 64\text{dp}$ with haptic and visual pulse feedback for busy hands.

---

## 📊 Line Count & Original Code Verification

The project is built entirely during the hackathon with **> 1,800 lines of original, well-structured, production-ready code**:
- `src/services/intentRouter.js`: ~300 lines (Hindi/Hinglish parser, number extraction, time parser)
- `src/services/shopActions.js`: ~260 lines (Ledger math, alarms, lookups, WhatsApp builder)
- `src/App.jsx`: ~380 lines (State orchestrator, confirmation gate)
- `src/components/*`: ~600 lines (VoiceButton, TranscriptDisplay, ConfirmationCard, LedgerView, etc.)
- `src/__tests__/*`: ~320 lines (49 passing tests)

---

## 👥 Hackathon Submission Info
- **Theme**: Livelihoods and small business
- **Round**: Round 2 Working Prototype
- **Docker Port**: `3000:3000`
- **Zero-Key Requirement**: Fully compliant — uses browser-native SpeechRecognition, zero cloud keys required to run.


## V2 Hybrid Voice Intelligence

The `feature/hybrid-nlp-speech-v2` branch adds a server-side hybrid voice pipeline while preserving the original local/offline behavior.

### Voice pipeline

Browser microphone -> MediaRecorder -> Sarvam Saaras v4 (optional) -> normalized transcript -> server VaaniCore NLP -> Gemini structured JSON (optional) -> deterministic validation/fallback -> existing confirmation gate -> existing ledger/reminder/product/WhatsApp actions.

### NLP improvements

- Semantic intent understanding instead of requiring sentence templates.
- Hindi, Hinglish, English and code-mixed input support.
- Structured extraction for customer, money, quantity, unit price, paid amount, product and reminder time.
- Merchant vocabulary is sent as speech keyterms and NLP context.
- Customer/product fuzzy resolution prevents small recognition differences from breaking lookup.
- Field-level confidence, missing-field and ambiguity signals are returned.
- Financial mutations still pass through the existing human confirmation gate.
- LLM/provider failures fall back to deterministic parsing rather than silently failing.

### Server configuration

Copy `server/.env.example` to the server environment. `GEMINI_API_KEY` and `SARVAM_API_KEY` are server-only secrets; do not expose them as `VITE_*` variables.

Without either key, VyaparVoice continues to run using its original browser speech and deterministic parser paths.
