# VyaparVoice — व्यापार वॉइस 🗣️

> Voice-first shop ledger, reminder, lookup, and WhatsApp action layer for Indian retail & agri-input merchants.

Built with ❤️ for the **Wispr Flow Hackathon 2026**.

---

## 🎯 What It Does

VyaparVoice lets shopkeepers manage their daily business by **speaking** — no typing, no tapping through menus. Just press the mic and say:

| Say this... | VyaparVoice does this... |
|------------|-------------------------|
| "Ramesh ka 500 rupaye cement udhar likh do" | 📝 Logs ₹500 credit for Ramesh |
| "Suresh ne 200 wapas diye" | 💰 Records ₹200 repayment from Suresh |
| "DAP ka rate batao" | 💲 Shows DAP price: ₹1,350/bag |
| "Ramesh ko kal subah yaad dilana" | ⏰ Sets reminder for tomorrow 8 AM |
| "Ramesh ko WhatsApp bhejo — 2000 baaki hai" | 💬 Opens WhatsApp with pre-filled payment reminder |
| "Ramesh ka hisab dikhao" | 📊 Shows Ramesh's full balance |

**Works in Hindi, Hinglish, and English.** Human-in-the-loop confirmation before every action — nothing is sent or saved without your OK.

---

## 🏗️ Architecture

```
Voice Input → Web Speech API → Intent Router → Confirmation Card → Action Handler
                                (regex-based)     (edit/confirm)    (ledger/reminder/
                                                                     lookup/WhatsApp)
```

- **Frontend**: React 19 + Vite 6
- **State**: useReducer + Context (zero deps)
- **Speech**: Web Speech API (browser-native, free, no API key)
- **Storage**: localStorage (no backend needed)
- **WhatsApp**: `wa.me` URL scheme (free, opens WhatsApp with pre-filled text)
- **Reminders**: setTimeout + Notification API

---

## 🚀 Quick Start

### Local Development
```bash
cd vyaparvoice
npm install
npm run dev
# → http://localhost:3000
```

### Docker (Hackathon Submission)
```bash
cd vyaparvoice
docker compose up --build
# → http://localhost:3000
```

### Run Tests
```bash
npm test
```

---

## 📁 Project Structure

```
vyaparvoice/
├── docs/                           # System design documents
│   ├── 01-REQUIREMENTS.md          # Functional & non-functional requirements
│   ├── 02-TECHNOLOGY-COMPARISON.md # Tech stack evaluation & selection
│   └── 03-HLD-LLD.md              # High-level & low-level design
├── index.html                      # App shell
├── src/
│   ├── main.jsx                    # React bootstrap
│   ├── App.jsx                     # Main orchestrator & state machine
│   ├── hooks/
│   │   └── useAppReducer.js        # Central state reducer
│   ├── services/
│   │   ├── speechService.js        # Web Speech API wrapper
│   │   ├── intentRouter.js         # Hindi/Hinglish intent & entity parser
│   │   ├── shopActions.js          # Ledger, reminders, lookup, WhatsApp
│   │   └── storageService.js       # localStorage abstraction
│   ├── components/
│   │   ├── VoiceButton.jsx         # Push-to-talk with animation
│   │   ├── TranscriptDisplay.jsx   # Live speech transcript
│   │   ├── ConfirmationCard.jsx    # Intent review & edit modal
│   │   ├── LedgerView.jsx         # Customer balance list
│   │   ├── ReminderList.jsx        # Active reminders
│   │   └── ProductCatalog.jsx      # Rate & stock grid
│   ├── utils/
│   │   └── constants.js            # Keywords, number maps, config
│   └── __tests__/
│       ├── intentRouter.test.js    # Parser tests (40+ cases)
│       └── shopActions.test.js     # Action handler tests
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── package.json
└── vite.config.js
```

---

## 🎨 Design

Muted, professional color palette:
- **Warm Cream** `#F5F0E8` — Page background
- **Sage Grey** `#8B9D83` — Secondary surfaces
- **Deep Burgundy** `#722F37` — Primary actions & headers

---

## ⚙️ No API Keys Required

The app starts and runs fully without any API keys. All speech recognition uses the browser's built-in Web Speech API. Optional Sarvam AI and Gemini API keys can be added in `.env` for enhanced accuracy.

---

## 📋 Documentation

See the `docs/` folder for comprehensive system design:
1. **Requirements** — Business, functional, and non-functional requirements
2. **Technology Comparison** — Evaluated 2-3 options per layer, selected the best
3. **HLD + LLD** — Architecture diagrams, data models, interface contracts

---

## 👥 Team

**Rajat Pundir** — Solo entry | rajatpundir07@gmail.com

---

## 📄 License

MIT — Built for the Wispr Flow Hackathon 2026.


## Farmer-first UI + free/open services

The frontend now uses Meta Astryx, Meta's open-source React design system, with a custom warm farmer/market theme. Astryx provides pre-built accessible components while the custom theme keeps VyaparVoice from looking like a generic AI dashboard. Astryx is MIT licensed and supports React 19. 

The voice UX is intentionally touch-first: one large microphone action, Hindi/Hinglish guidance, simple language switching, large readable cards, and short examples instead of technical labels.

### Services worth adding

- Sarvam Saaras v4 — primary Indian-language speech recognition. It supports 23 languages and codemix; verified Sarvam accounts currently receive ₹100 of free API credits.
- Open-Meteo — useful for farmer weather cards and irrigation/rain alerts. It needs no API key and has a free non-commercial tier; attribution is required.
- Government OGD/AGMARKNET data — useful for mandi price history and daily commodity prices. The official dataset contains minimum, maximum and modal market prices.

Weather and mandi features should be added behind explicit data-source labels; the app should never present an estimate as an official market price or agronomic recommendation.
