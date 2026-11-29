# VyaparVoice — Technology Comparison & Selection
> Version 1.0 | 29 Nov 2026 | Senior System Design Engineer

---

## 1. Speech-to-Text (STT) Engine Comparison

| Criteria | Web Speech API (Browser) | Sarvam AI (Saaras) | OpenAI Whisper (Local) |
|----------|--------------------------|--------------------|-----------------------|
| **Hindi Support** | ✅ Good (`hi-IN`) | ✅ Excellent (22 languages) | ✅ Good |
| **Hinglish Code-Mix** | ⚠️ Poor — forces one script | ✅ Excellent — native support | ⚠️ Moderate — needs fine-tune |
| **Latency** | < 300ms (streaming) | ~ 500ms (API call) | 2-5s (local inference) |
| **Cost** | 🆓 Free (browser-native) | ₹0.49/min (free credits on signup) | 🆓 Free (but heavy compute) |
| **Offline** | ❌ No (Chrome sends to cloud) | ❌ No (API-dependent) | ✅ Yes (local model) |
| **Browser Compat** | Chrome/Edge only | Any (REST API) | Needs WASM or backend |
| **Setup Complexity** | None — 5 lines of JS | API key + REST call | Model download + server |
| **No-Key Startup** | ✅ Works without keys | ❌ Requires API key | ✅ No key needed |

### ✅ Decision: **Web Speech API as primary** (zero-cost, no-key, instant streaming)
- Fallback: Manual text input if unsupported browser
- Future upgrade path: Sarvam AI for production Hinglish accuracy

---

## 2. Frontend Framework Comparison

| Criteria | React 19 + Vite 6 | Vue 3 + Vite | Vanilla JS + Web Components |
|----------|-------------------|-------------|---------------------------|
| **Bundle Size** | ~45KB gzipped | ~33KB gzipped | 0KB framework overhead |
| **Dev Speed** | ✅ Fastest (huge ecosystem) | ✅ Fast | ⚠️ Slower (manual wiring) |
| **Component Model** | JSX, hooks, clean composition | SFC, Composition API | Custom elements, shadow DOM |
| **State Management** | Zustand/Jotai (2KB) or useReducer | Pinia (built-in) | Manual store pattern |
| **Testing** | Vitest + RTL (excellent) | Vitest + VTU (good) | Vitest (manual DOM) |
| **Community / Hiring** | Largest ecosystem | Strong but smaller | Minimal |
| **Hackathon Fit** | ✅ Best — fastest prototyping | Good | Poor for rapid UI |

### ✅ Decision: **React 19 + Vite 6**
- State: `useReducer` + Context (zero-dep, built-in, sufficient for prototype)
- Styling: CSS Modules (scoped, no extra deps)
- Testing: Vitest + React Testing Library

---

## 3. State Management Comparison

| Criteria | useReducer + Context | Zustand | Redux Toolkit |
|----------|---------------------|---------|--------------|
| **Bundle Addition** | 0 KB (built-in) | ~2 KB | ~12 KB |
| **Boilerplate** | Minimal | Minimal | Moderate |
| **DevTools** | React DevTools | Dedicated devtools | Redux DevTools |
| **Learning Curve** | None (core React) | Low | Medium |
| **Sufficient for Prototype** | ✅ Yes | ✅ Yes | Overkill |

### ✅ Decision: **useReducer + Context**
- Zero additional dependency
- Clean action dispatch pattern for voice → intent → action flow
- Easy to upgrade to Zustand later if needed

---

## 4. Persistence Layer Comparison

| Criteria | localStorage | IndexedDB | SQLite (WASM) |
|----------|-------------|-----------|---------------|
| **Capacity** | 5-10 MB | 50+ MB | Unlimited |
| **API Complexity** | Trivial (sync) | Moderate (async) | Complex (WASM setup) |
| **Query Support** | Key-only | Indexed queries | Full SQL |
| **Prototype Fit** | ✅ Perfect | Good but overkill | Overkill |
| **Data Structure** | JSON stringify/parse | Structured clones | Tables |

### ✅ Decision: **localStorage** for prototype
- JSON-based ledger, reminders, products
- Abstracted behind a `storageService` for easy swap to IndexedDB later
- 500 entries × ~200 bytes each ≈ 100 KB — well within limits

---

## 5. WhatsApp Integration Comparison

| Criteria | `wa.me` URL Scheme | WhatsApp Business API | WhatsApp Cloud API |
|----------|-------------------|----------------------|--------------------|
| **Cost** | 🆓 Free | Paid (per-message) | Paid |
| **Setup** | Zero — URL construction | Business account + verification | Meta developer setup |
| **Requires API Key** | ❌ No | ✅ Yes | ✅ Yes |
| **Auto-Send** | ❌ No (opens WhatsApp with pre-filled text) | ✅ Yes | ✅ Yes |
| **Prototype Fit** | ✅ Perfect — user confirms in WhatsApp | Overkill | Overkill |

### ✅ Decision: **`wa.me` URL Scheme**
- Format: `https://wa.me/{phoneNumber}?text={encodedMessage}`
- Opens WhatsApp with pre-filled message — merchant taps send
- Perfect for human-in-the-loop: app drafts, merchant confirms in WhatsApp
- No API key needed

---

## 6. Reminder/Alarm Mechanism Comparison

| Criteria | setTimeout + Notification API | Service Worker + Push | node-cron (Backend) |
|----------|-------------------------------|----------------------|-------------------|
| **Offline Capable** | ⚠️ Only while tab is open | ✅ Yes (background) | ❌ Needs server |
| **Setup Complexity** | Trivial | Moderate | Backend required |
| **Browser Support** | Universal | Chrome/Edge/Firefox | N/A |
| **Prototype Fit** | ✅ Good enough | Good but complex | Overkill |

### ✅ Decision: **setTimeout + Notification API** for prototype
- Schedule reminders as future timestamps in localStorage
- On app load, re-schedule any pending reminders
- Request notification permission on first reminder creation
- Future: Service Worker for background notifications

---

## 7. NLP / Intent Parsing Comparison

| Criteria | Rule-Based (Regex + Keywords) | LLM API (Gemini/GPT) | On-Device ML (TF.js) |
|----------|------------------------------|----------------------|--------------------|
| **Latency** | < 5ms (instant) | 500ms-2s (API call) | 50-200ms |
| **Cost** | 🆓 Free | Per-token pricing | 🆓 Free (but model size) |
| **Hindi/Hinglish Support** | ✅ Custom rules for target domain | ✅ Excellent (general) | ⚠️ Limited pre-trained |
| **Accuracy (Domain)** | ✅ High for known patterns | ✅ High (general) | ⚠️ Moderate |
| **No-Key Startup** | ✅ No key needed | ❌ Requires API key | ✅ No key needed |
| **Prototype Fit** | ✅ Best — fast, free, predictable | Good fallback | Complex setup |

### ✅ Decision: **Rule-based parser as primary** + optional Gemini API fallback
- Regex patterns for Hindi numbers, time expressions, intent keywords
- Keyword dictionaries for contact matching, product lookups
- Confidence scoring based on matched entity count
- Optional: Gemini API for complex/ambiguous parses (requires user-provided key)

---

## 8. Final Technology Stack Summary

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Speech-to-Text** | Web Speech API (`hi-IN` / `en-IN`) | Free, no-key, streaming, Chrome-native |
| **Frontend** | React 19 + Vite 6 | Fastest prototyping, best ecosystem |
| **State** | useReducer + Context | Zero-dep, clean action flow |
| **Styling** | CSS Modules + CSS Custom Properties | Scoped, themeable, no deps |
| **Persistence** | localStorage (abstracted) | Simple, sufficient, swappable |
| **Intent Parsing** | Rule-based regex + keyword engine | Instant, free, domain-optimized |
| **WhatsApp** | `wa.me` URL scheme | Free, no-key, human-in-the-loop |
| **Reminders** | setTimeout + Notification API | Simple, browser-native |
| **Testing** | Vitest + React Testing Library | Fast, modern, Vite-native |
| **Containerization** | Docker + docker-compose | Hackathon requirement |
| **Language** | JavaScript (ES2024+) | Universal, no compile step issues |

### Design Color Palette
| Token | Color | Usage |
|-------|-------|-------|
| `--sage-grey` | `#8B9D83` | Backgrounds, cards, muted surfaces |
| `--warm-cream` | `#F5F0E8` | Page background, input fields |
| `--deep-burgundy` | `#722F37` | Primary actions, headers, accent |
| `--burgundy-light` | `#8B3A42` | Hover states, secondary accent |
| `--text-dark` | `#2D2D2D` | Primary text |
| `--text-muted` | `#6B6B6B` | Secondary text, labels |
| `--success` | `#4A7C59` | Confirmations, positive balances |
| `--warning` | `#C4A35A` | Low-confidence highlights |
| `--error` | `#C0392B` | Errors, negative balances |
