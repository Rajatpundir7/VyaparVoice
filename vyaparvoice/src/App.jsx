/* Contains: Main VyaparVoice application orchestrator with voice workspace and feature routing.
   Provides: Coordinates the full voice-to-action pipeline: speech capture via Web Speech API
   or text input, intent parsing through intentRouter with AI fallback, confirmation card display,
   action execution (ledger writes, reminder scheduling, product lookup, WhatsApp
   draft), microphone permission diagnostics, and API keys management. */

import { useEffect, useCallback, useRef, useState } from 'react';
import { useAppReducer } from './hooks/useAppReducer.js';
import { ACTION_TYPES, APP_STATES, VIEWS } from './utils/constants.js';
import { startListening, stopListening, isSecureContext } from './services/speechService.js';
import { parseTranscriptAsync } from './services/intentRouter.js';
import {
  addCredit, addRepayment, getCustomerBalance,
  createReminder, rescheduleReminders, dismissReminder, getReminders,
  requestNotificationPermission,
  lookupProduct, getAllProducts,
  buildWhatsAppURL, generatePaymentMessage, generateBalanceSummary,
} from './services/shopActions.js';
import { loadContacts } from './services/storageService.js';

import VoiceButton from './components/VoiceButton.jsx';
import TranscriptDisplay from './components/TranscriptDisplay.jsx';
import ConfirmationCard from './components/ConfirmationCard.jsx';
import LedgerView from './components/LedgerView.jsx';
import ReminderList from './components/ReminderList.jsx';
import ProductCatalog from './components/ProductCatalog.jsx';
import MicPermissionModal from './components/MicPermissionModal.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import AuthModal from './components/AuthModal.jsx';
import NormalMessageModal from './components/NormalMessageModal.jsx';
import HistoryView from './components/HistoryView.jsx';
import {
  checkBackendHealth, addCreditApi, addRepayApi, createReminderApi, fetchLedgerBalances,
  getCurrentUser, logoutUser, getMeApi,
} from './services/apiService.js';

// ─── Styles ──────────────────────────────────────────────────────────────────

const appStyles = {
  app: {
    minHeight: '100dvh',
    background: '#F5F0E8',
    display: 'flex',
    flexDirection: 'column',
    fontFamily: "'Inter', 'Noto Sans Devanagari', system-ui, sans-serif",
  },
  header: {
    background: '#722F37',
    color: '#F5F0E8',
    padding: '12px 18px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 8px rgba(114, 47, 55, 0.3)',
    flexWrap: 'wrap',
    gap: '8px',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  logoIcon: {
    fontSize: '24px',
  },
  logoText: {
    fontSize: '18px',
    fontWeight: '700',
    letterSpacing: '-0.5px',
  },
  logoSubtext: {
    fontSize: '11px',
    opacity: 0.8,
    fontWeight: '400',
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  headerBtn: {
    padding: '5px 10px',
    borderRadius: '14px',
    background: 'rgba(255,255,255,0.18)',
    border: '1px solid rgba(255,255,255,0.25)',
    color: '#F5F0E8',
    fontSize: '11px',
    fontWeight: '500',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  headerBadge: {
    padding: '4px 10px',
    borderRadius: '12px',
    background: 'rgba(255,255,255,0.15)',
    fontSize: '11px',
    fontWeight: '500',
  },
  main: {
    flex: 1,
    padding: '16px',
    maxWidth: '480px',
    margin: '0 auto',
    width: '100%',
  },
  voiceSection: {
    marginBottom: '16px',
  },
  feedbackBanner: {
    padding: '12px 16px',
    borderRadius: '10px',
    marginBottom: '12px',
    fontSize: '14px',
    fontWeight: '500',
    textAlign: 'center',
    animation: 'slideUp 0.3s ease',
  },
  successBanner: {
    background: '#E8F5E9',
    color: '#2E7D32',
    border: '1px solid #A5D6A7',
  },
  errorBanner: {
    background: '#FFF0F0',
    color: '#C0392B',
    border: '1px solid #FFCDD2',
  },
  tabBar: {
    display: 'flex',
    gap: '0',
    background: '#fff',
    borderRadius: '12px',
    padding: '4px',
    marginBottom: '16px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
  },
  tab: {
    flex: 1,
    padding: '10px 8px',
    border: 'none',
    borderRadius: '8px',
    background: 'transparent',
    color: '#6B6B6B',
    fontSize: '12px',
    fontWeight: '500',
    cursor: 'pointer',
    fontFamily: 'inherit',
    transition: 'all 0.2s',
    textAlign: 'center',
  },
  tabActive: {
    background: '#722F37',
    color: '#F5F0E8',
    fontWeight: '600',
  },
  resultCard: {
    background: '#fff',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '12px',
    border: '1px solid #E0DAD0',
  },
  resultTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#722F37',
    marginBottom: '8px',
  },
  resultBody: {
    fontSize: '14px',
    color: '#2D2D2D',
    lineHeight: 1.6,
  },
  resultActions: {
    display: 'flex',
    gap: '8px',
    marginTop: '12px',
  },
  resultBtn: {
    padding: '8px 16px',
    borderRadius: '8px',
    border: 'none',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  footer: {
    padding: '12px 20px',
    textAlign: 'center',
    fontSize: '11px',
    color: '#8B9D83',
    borderTop: '1px solid #E0DAD0',
  },
};

// ─── App Component ───────────────────────────────────────────────────────────

export default function App() {
  const { state, dispatch, initializeData } = useAppReducer();
  const [lookupResult, setLookupResult] = useState(null);
  const [balanceResult, setBalanceResult] = useState(null);
  const [showMicModal, setShowMicModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showNormalMsgModal, setShowNormalMsgModal] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser() || {
    id: 'user_default',
    name: 'Rajat Pundir',
    phone: '8923365987',
    merchantPhone: '8923365987',
    shopName: 'व्यापार वॉइस (प्रधान ट्रेडर्स)',
  });
  const stopRef = useRef(null);

  // Initialize on mount and check production backend & user
  useEffect(() => {
    initializeData();
    rescheduleReminders();
    getMeApi().then((u) => { if (u) setCurrentUser(u); });
    checkBackendHealth().then((res) => {
      setBackendOnline(res.online);
      if (res.online) {
        fetchLedgerBalances().then((balances) => {
          if (balances) dispatch({ type: ACTION_TYPES.LOAD_LEDGER, payload: balances });
        });
      }
    });
  }, [initializeData, dispatch]);

  // Auto-reset after success/error
  useEffect(() => {
    if (state.appState === APP_STATES.SUCCESS || state.appState === APP_STATES.ERROR) {
      const timer = setTimeout(() => dispatch({ type: ACTION_TYPES.RESET }), 4000);
      return () => clearTimeout(timer);
    }
  }, [state.appState, dispatch]);

  // ─── Voice Handlers ──────────────────────────────────────────────────────

  const handleStartListening = useCallback(() => {
    dispatch({ type: ACTION_TYPES.START_LISTENING });

    const stop = startListening({
      lang: state.language,
      onInterim: (text) => {
        dispatch({ type: ACTION_TYPES.SET_PARTIAL_TRANSCRIPT, payload: text });
      },
      onFinal: async ({ transcript, confidence, latencyMs }) => {
        dispatch({
          type: ACTION_TYPES.SET_TRANSCRIPT,
          payload: { transcript, confidence, latencyMs },
        });

        const contacts = loadContacts();
        const products = getAllProducts();
        const parsed = await parseTranscriptAsync(transcript, { contacts, products });

        dispatch({ type: ACTION_TYPES.PARSE_COMPLETE, payload: parsed });
      },
      onError: (msg) => {
        dispatch({ type: ACTION_TYPES.SPEECH_ERROR, payload: msg });
        if (msg.includes('माइक्रोफ़ोन ब्लॉक') || msg.includes('अनुमति')) {
          setShowMicModal(true);
        }
      },
      onEnd: () => {
        dispatch({ type: ACTION_TYPES.STOP_LISTENING });
      },
    });

    stopRef.current = stop;
  }, [state.language, dispatch]);

  const handleStopListening = useCallback(() => {
    stopRef.current?.();
    dispatch({ type: ACTION_TYPES.STOP_LISTENING });
  }, [dispatch]);

  const handleTextSubmit = useCallback(async (text) => {
    dispatch({
      type: ACTION_TYPES.SET_TRANSCRIPT,
      payload: { transcript: text, confidence: 1.0, latencyMs: 0 },
    });

    const contacts = loadContacts();
    const products = getAllProducts();
    const parsed = await parseTranscriptAsync(text, { contacts, products });

    dispatch({ type: ACTION_TYPES.PARSE_COMPLETE, payload: parsed });
  }, [dispatch]);

  // ─── Confirmation Handlers ───────────────────────────────────────────────

  const handleEdit = useCallback((field, value) => {
    dispatch({ type: ACTION_TYPES.EDIT_FIELD, payload: { field, value } });
  }, [dispatch]);

  const handleCancel = useCallback(() => {
    dispatch({ type: ACTION_TYPES.CANCEL_ACTION });
    setLookupResult(null);
    setBalanceResult(null);
  }, [dispatch]);

  const handleConfirm = useCallback(() => {
    dispatch({ type: ACTION_TYPES.CONFIRM_ACTION });
    const intent = state.editableIntent || state.parsedIntent;
    if (!intent) return;

    try {
      const { entities } = intent;

      switch (intent.intent) {
        case 'CREDIT_ADD': {
          if (!entities.contact || !entities.amount) {
            dispatch({ type: ACTION_TYPES.EXECUTION_ERROR, payload: 'ग्राहक का नाम और राशि ज़रूरी है (Name & amount required)' });
            return;
          }
          const result = addCredit(entities.contact, entities.amount, entities.item);
          addCreditApi(entities.contact, entities.amount, entities.item);
          dispatch({
            type: ACTION_TYPES.EXECUTION_SUCCESS,
            payload: `✅ ${entities.contact} का ₹${entities.amount} उधार लिखा गया। बकाया: ₹${result.updatedBalance.balance}`,
          });
          break;
        }

        case 'CREDIT_REPAY': {
          if (!entities.contact || !entities.amount) {
            dispatch({ type: ACTION_TYPES.EXECUTION_ERROR, payload: 'ग्राहक का नाम और राशि ज़रूरी है' });
            return;
          }
          const result = addRepayment(entities.contact, entities.amount);
          addRepayApi(entities.contact, entities.amount);
          dispatch({
            type: ACTION_TYPES.EXECUTION_SUCCESS,
            payload: `✅ ${entities.contact} से ₹${entities.amount} वापसी दर्ज। बकाया: ₹${result.updatedBalance.balance}`,
          });
          break;
        }

        case 'BALANCE_CHECK': {
          const balance = getCustomerBalance(entities.contact);
          if (Array.isArray(balance)) {
            setBalanceResult(balance);
            dispatch({ type: ACTION_TYPES.EXECUTION_SUCCESS, payload: `📊 ${balance.length} ग्राहकों का हिसाब दिखाया` });
          } else {
            setBalanceResult([balance]);
            dispatch({
              type: ACTION_TYPES.EXECUTION_SUCCESS,
              payload: `📊 ${balance.name}: बकाया ₹${balance.balance.toLocaleString('en-IN')}`,
            });
          }
          dispatch({ type: ACTION_TYPES.SET_VIEW, payload: VIEWS.LEDGER });
          break;
        }

        case 'REMINDER_SET': {
          const fireAt = entities.reminderTime || (Date.now() + 3600000);
          const desc = entities.reminderDesc || intent.rawTranscript;
          requestNotificationPermission();
          createReminder(desc, fireAt, entities.contact);
          createReminderApi(desc, fireAt, entities.contact);
          const timeStr = new Date(fireAt).toLocaleString('hi-IN', {
            day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true,
          });
          dispatch({
            type: ACTION_TYPES.EXECUTION_SUCCESS,
            payload: `⏰ रिमाइंडर सेट: ${timeStr}`,
          });
          dispatch({ type: ACTION_TYPES.SET_VIEW, payload: VIEWS.REMINDERS });
          break;
        }

        case 'RATE_LOOKUP': {
          const product = lookupProduct(entities.item);
          if (product) {
            setLookupResult(product);
            dispatch({
              type: ACTION_TYPES.EXECUTION_SUCCESS,
              payload: `💲 ${product.name}: ₹${product.rate}/${product.unit} | Stock: ${product.stock} ${product.unit}`,
            });
          } else {
            dispatch({
              type: ACTION_TYPES.EXECUTION_ERROR,
              payload: `"${entities.item || 'सामान'}" नहीं मिला। सूची में DAP, Urea, Cement, Sugar, Rice आदि उपलब्ध हैं।`,
            });
          }
          break;
        }

        case 'STOCK_CHECK': {
          const product = lookupProduct(entities.item);
          if (product) {
            setLookupResult(product);
            const lowMsg = product.stock <= product.lowStockThreshold ? ' ⚠️ कम स्टॉक!' : '';
            dispatch({
              type: ACTION_TYPES.EXECUTION_SUCCESS,
              payload: `📦 ${product.name}: ${product.stock} ${product.unit} बचा है${lowMsg}`,
            });
          } else {
            dispatch({
              type: ACTION_TYPES.EXECUTION_ERROR,
              payload: `"${entities.item || 'सामान'}" नहीं मिला।`,
            });
          }
          break;
        }

        case 'WHATSAPP_DRAFT': {
          const phone = entities.contactPhone || '';
          const message = entities.whatsappMessage || '';
          let targetPhone = phone;
          if (!targetPhone && entities.contact) {
            const contacts = loadContacts();
            const match = contacts.find((c) => c.name.toLowerCase() === entities.contact.toLowerCase());
            targetPhone = match?.phone || '';
          }
          if (!targetPhone) {
            dispatch({ type: ACTION_TYPES.EXECUTION_ERROR, payload: `${entities.contact || 'ग्राहक'} का फ़ोन नंबर नहीं मिला। कृपया नंबर बताएं।` });
            return;
          }
          const url = buildWhatsAppURL(targetPhone, message);
          window.open(url, '_blank');
          dispatch({
            type: ACTION_TYPES.EXECUTION_SUCCESS,
            payload: `💬 WhatsApp खोला — ${entities.contact || targetPhone}`,
          });
          break;
        }

        default:
          dispatch({ type: ACTION_TYPES.EXECUTION_ERROR, payload: 'अज्ञात कार्य। कृपया फिर से बोलें।' });
      }
    } catch (err) {
      dispatch({ type: ACTION_TYPES.EXECUTION_ERROR, payload: `त्रुटि: ${err.message}` });
    }
  }, [state.editableIntent, state.parsedIntent, dispatch]);

  // ─── WhatsApp from Ledger ────────────────────────────────────────────────

  const handleWhatsAppReminder = useCallback((customer) => {
    const contacts = loadContacts();
    const match = contacts.find((c) => c.name.toLowerCase() === customer.name.toLowerCase());
    const phone = match?.phone;
    if (!phone) {
      dispatch({ type: ACTION_TYPES.EXECUTION_ERROR, payload: `${customer.name} का फ़ोन नंबर नहीं मिला` });
      return;
    }
    const message = generatePaymentMessage(customer.name, customer.balance);
    const url = buildWhatsAppURL(phone, message);
    window.open(url, '_blank');
  }, [dispatch]);

  // ─── Computed Data ───────────────────────────────────────────────────────

  const balances = getCustomerBalance();
  const reminders = getReminders();
  const products = getAllProducts();
  const isProcessing = [APP_STATES.PARSING, APP_STATES.EXECUTING].includes(state.appState);

  // ─── Render ──────────────────────────────────────────────────────────────

  const tabs = [
    { id: VIEWS.HOME, label: '🏠 होम', emoji: '🏠' },
    { id: VIEWS.LEDGER, label: '📒 खाता', emoji: '📒' },
    { id: VIEWS.REMINDERS, label: '⏰ याद', emoji: '⏰' },
    { id: VIEWS.PRODUCTS, label: '📦 सामान', emoji: '📦' },
    { id: VIEWS.HISTORY, label: '📊 उपयोग व इतिहास', emoji: '📊' },
  ];

  return (
    <div style={appStyles.app}>
      {/* Header */}
      <header style={appStyles.header}>
        <div style={appStyles.logo}>
          <span style={appStyles.logoIcon}>🗣️</span>
          <div>
            <div style={appStyles.logoText}>VyaparVoice</div>
            <div style={appStyles.logoSubtext}>व्यापार वॉइस — बोलो और लिखो</div>
          </div>
        </div>

        <div style={appStyles.headerActions}>
          <button
            style={{ ...appStyles.headerBtn, background: '#25D366', color: '#fff', border: 'none', fontWeight: '700' }}
            onClick={() => setShowNormalMsgModal(true)}
            title="ग्राहक को सामान्य संदेश / नोटिस भेजें"
          >
            💬 नया संदेश
          </button>
          <button
            style={appStyles.headerBtn}
            onClick={() => setShowAuthModal(true)}
            title="दुकानदार प्रोफ़ाइल / लॉगिन"
          >
            👤 {currentUser ? `${currentUser.name} (${currentUser.phone || '8923365987'})` : 'लॉगिन'}
          </button>
          <span style={{
            ...appStyles.headerBadge,
            background: backendOnline ? 'rgba(46, 125, 50, 0.4)' : 'rgba(255, 255, 255, 0.15)',
            border: backendOnline ? '1px solid #4CAF50' : 'none',
          }}>
            {backendOnline ? '🟢 DB ऑनलाइन' : '🟡 लोकल मोड'}
          </span>
          <button
            style={appStyles.headerBtn}
            onClick={() => setShowMicModal(true)}
            title="माइक्रोफ़ोन जांच"
          >
            🎙️ माइक जांच
          </button>
          <button
            style={appStyles.headerBtn}
            onClick={() => setShowSettingsModal(true)}
            title="सेटिंग्स & API"
          >
            ⚙️ AI/API
          </button>
          <span style={appStyles.headerBadge}>
            {state.language === 'hi-IN' ? 'हिन्दी' : 'EN'}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main style={appStyles.main}>
        {/* Voice Section — always visible */}
        <div style={appStyles.voiceSection}>
          <TranscriptDisplay
            partialTranscript={state.partialTranscript}
            finalTranscript={state.finalTranscript}
            confidence={state.speechConfidence}
            latencyMs={state.lastLatencyMs}
            isListening={state.isListening}
          />

          <VoiceButton
            isListening={state.isListening}
            language={state.language}
            onStartListening={handleStartListening}
            onStopListening={handleStopListening}
            onLanguageChange={(lang) => dispatch({ type: ACTION_TYPES.SET_LANGUAGE, payload: lang })}
            onTextSubmit={handleTextSubmit}
            disabled={isProcessing}
          />
        </div>

        {/* Feedback Banners */}
        {state.successMessage && (
          <div style={{ ...appStyles.feedbackBanner, ...appStyles.successBanner }}>
            {state.successMessage}
          </div>
        )}
        {state.errorMessage && (
          <div style={{ ...appStyles.feedbackBanner, ...appStyles.errorBanner }}>
            {state.errorMessage}
          </div>
        )}

        {/* Lookup Result Card */}
        {lookupResult && (
          <div style={appStyles.resultCard}>
            <div style={appStyles.resultTitle}>💲 {lookupResult.name} {lookupResult.nameHindi ? `(${lookupResult.nameHindi})` : ''}</div>
            <div style={appStyles.resultBody}>
              <div>रेट: <strong>₹{lookupResult.rate.toLocaleString('en-IN')}</strong> / {lookupResult.unit}</div>
              <div>स्टॉक: <strong>{lookupResult.stock}</strong> {lookupResult.unit}
                {lookupResult.stock <= lookupResult.lowStockThreshold && ' ⚠️ कम'}
              </div>
            </div>
            <div style={appStyles.resultActions}>
              <button
                style={{ ...appStyles.resultBtn, background: '#8B9D83', color: '#fff' }}
                onClick={() => setLookupResult(null)}
              >
                ✕ बंद करें
              </button>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div style={appStyles.tabBar}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              style={{
                ...appStyles.tab,
                ...(state.currentView === tab.id ? appStyles.tabActive : {}),
              }}
              onClick={() => dispatch({ type: ACTION_TYPES.SET_VIEW, payload: tab.id })}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {state.currentView === VIEWS.HOME && (
          <div style={appStyles.resultCard}>
            <div style={appStyles.resultTitle}>👋 नमस्ते! VyaparVoice में आपका स्वागत है</div>
            <div style={{ ...appStyles.resultBody, fontSize: '13px', color: '#6B6B6B' }}>
              <p style={{ marginBottom: '10px' }}>माइक दबाएं और बोलिए (या नीचे टाइप करें):</p>
              <ul style={{ paddingLeft: '18px', lineHeight: 2 }}>
                <li>"Ramesh ka 500 rupaye udhar likh do"</li>
                <li>"Manoj bhai ne 300 wapas diye"</li>
                <li>"DAP ka rate batao"</li>
                <li>"Urea bacha hai kya"</li>
                <li>"Suresh ko kal subah yaad dilana"</li>
                <li>"Ramesh ko WhatsApp bhejo 2000 baaki hai"</li>
              </ul>
              <div style={{ marginTop: '12px', padding: '10px', background: '#F5F0E8', borderRadius: '8px', fontSize: '12px' }}>
                💡 <strong>Tip:</strong> अगर माइक ब्लॉक बोले तो ऊपर <strong>"🎙️ माइक जांच"</strong> बटन दबाएं।
              </div>
            </div>
          </div>
        )}

        {state.currentView === VIEWS.LEDGER && (
          <LedgerView
            balances={Array.isArray(balances) ? balances : [balances]}
            onWhatsAppReminder={handleWhatsAppReminder}
          />
        )}

        {state.currentView === VIEWS.REMINDERS && (
          <ReminderList
            reminders={reminders}
            onDismiss={(id) => {
              dismissReminder(id);
              dispatch({ type: ACTION_TYPES.LOAD_REMINDERS, payload: getReminders() });
            }}
          />
        )}

        {state.currentView === VIEWS.PRODUCTS && (
          <ProductCatalog products={products} />
        )}

        {state.currentView === VIEWS.HISTORY && (
          <HistoryView />
        )}
      </main>

      {/* Confirmation Card Modal */}
      {state.appState === APP_STATES.CONFIRMING && state.parsedIntent && (
        <ConfirmationCard
          parsedIntent={state.parsedIntent}
          editableIntent={state.editableIntent}
          onEdit={handleEdit}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        />
      )}

      {/* Microphone Permission Modal */}
      {showMicModal && (
        <MicPermissionModal onClose={() => setShowMicModal(false)} />
      )}

      {/* Settings & API Key Modal */}
      {showSettingsModal && (
        <SettingsModal onClose={() => setShowSettingsModal(false)} />
      )}

      {/* Merchant Auth Modal */}
      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onAuthSuccess={(u) => setCurrentUser(u)}
        />
      )}

      {/* Normal Business Message & AI Draft Modal */}
      {showNormalMsgModal && (
        <NormalMessageModal
          onClose={() => setShowNormalMsgModal(false)}
          currentUser={currentUser}
        />
      )}

      {/* Footer */}
      <footer style={appStyles.footer}>
        VyaparVoice v1.1 — Wispr Flow Hackathon 2026 | Built for Indian Merchants 🇮🇳
      </footer>
    </div>
  );
}
