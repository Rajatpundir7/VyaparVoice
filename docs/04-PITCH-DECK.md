# VyaparVoice — Pitch Deck (Wispr Flow Hackathon Round 2)
> Theme: Livelihoods and small business | Category: Voice-first India

---

## Slide 1: Title & Vision
**VyaparVoice — व्यापार वॉइस**
*Voice-first shop ledger, reminder, lookup, and WhatsApp action layer for Bharat's merchants.*

- **Presenter**: Rajat Pundir (Solo Entry)
- **Theme**: Livelihoods & Small Business
- **Core Principle**: Hands-busy, voice-ready. Zero typing. Zero silent errors.

---

## Slide 2: The Problem
**Kirana & Agri-Input Merchants Can't Type While They Work.**
- **Occupied Hands**: Weighing grain, measuring fertilizer bags, packing pulses, counting cash. Stopping to unlock a phone, open an app, navigate menus, and type amounts breaks customer service flow.
- **Paper Bahi-Khata Chaos**: Over 60% of tier-2/3/4 Indian merchants still write daily credit (*udhar*) in physical paper registers. These get damaged, lost, or misplaced, leading to delayed collections.
- **Payment Follow-up Friction**: Writing reminder messages on WhatsApp is tedious. Customers delay payments simply because merchants lack the time to calculate running balances and draft professional reminders.
- **Language Barrier**: Traditional apps force rigid English or formal Hindi forms; real Indian trade speaks conversational code-switched Hinglish.

---

## Slide 3: The Solution — VyaparVoice
**Speak Naturally. Verify in One Tap. Done.**
- **Speech-First Capture**: Tap the large mic or push-to-talk button and speak naturally: *"Ramesh ka 500 rupaye cement udhar likh do"*.
- **Domain-Tuned Intent & Entity Routing**: Automatically extracts customer name, transaction type (credit vs. repayment), numerical amount (supporting words like *paanch sau*, *do hazaar*), product items, and time expressions.
- **Human-in-the-Loop Confirmation Gate**: An explicit review card shows extracted parameters with amber flags on uncertain fields before any ledger mutation or message trigger occurs.
- **Direct WhatsApp Bridge**: Instantly generates courteous, localized reminder drafts and opens `wa.me` links without requiring expensive business API accounts.
- **Voice-Driven Alarms & Lookups**: Ask *"DAP ka rate kya hai"* or say *"Ramesh ko kal subah yaad dilana"* to get instant prices and scheduled notifications.

---

## Slide 4: Target Market & TAM (Who It Is For)
- **Primary Users**:
  - 13 Million+ Kirana and grocery stores across urban, semi-urban, and rural India.
  - 300,000+ Agri-input retailers (fertilizers, pesticides, seeds) managing seasonal farmer credit cycles.
  - Hardware, electrical, and small construction supply counters.
- **Total Addressable Market (TAM)**:
  - 60+ Million micro, small, and medium retail enterprises (MSMEs) in India.
  - Estimated $1.2B annual market potential for digitized merchant workflows, ledger SaaS, and embedded financial services.

---

## Slide 5: Dependencies & Resilience Strategy
**What happens if services get costly, rate-limited, or go offline?**

| Component | Primary Provider | Fallback / Redundancy Strategy |
|-----------|------------------|--------------------------------|
| **Speech Recognition (STT)** | Browser Web Speech API (`hi-IN` / `en-IN`) | Zero-cost, on-device/browser native. If unsupported, instant on-screen text input is available. Optional Sarvam AI / Wispr Flow streaming API upgrade for noisy environments. |
| **Intent & Entity Parsing** | On-device Regex & Domain Keyword Engine | 100% deterministic, zero latency (< 5ms), zero cloud cost, works completely offline. Optional Gemini API fallback for unstructured multi-intent sentences. |
| **Data Persistence** | Browser LocalStorage (Modular Service) | Zero cloud hosting cost; zero latency. Seamless migration path to IndexedDB / PouchDB with background SQLite cloud sync. |
| **WhatsApp Action** | Native `wa.me` URL Scheme | 100% free, no Meta Cloud API fees, zero risk of account ban or per-message charges. User retains complete sending control. |

---

## Slide 6: Go-To-Market & Launch Plan
1. **Phase 1: Hyper-Local Pilot (Mandi & Market Clusters)**
   - Onboard 50 agri-input dealers and kirana merchants in Western UP / NCR agriculture mandis.
   - Measure daily voice retention, correction rates, and WhatsApp reminder collection turnaround time.
2. **Phase 2: Word-of-Mouth & Merchant Communities**
   - Distribute as an installable Progressive Web App (PWA) via merchant WhatsApp groups and Vyapar associations.
   - Zero-install barrier: single link, works instantly in mobile Chrome.
3. **Phase 3: Value-Added Monetization**
   - Core voice ledger remains free forever.
   - Premium features: Multi-staff voice PIN, automated IVR call reminders for elderly debtors, and GST/e-invoice voice summaries.

---

## Slide 7: Why VyaparVoice Wins
- **Built for Busy Hands**: Designed from the ground up for grease-stained, flour-covered, busy merchant counters.
- **Accurate with Accents**: Handles Hindi numbers, regional accents, and colloquial phrases natively.
- **Zero Lock-in & Zero Secret Keys**: Instant evaluation, runs offline, respects merchant privacy.
