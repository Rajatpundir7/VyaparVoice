/* Contains: Settings modal for entering Backend URL, Gemini, and Wispr Flow API keys.
   Provides: UI for managing production backend server connection and AI keys. */

import { useState, useEffect } from 'react';
import { getApiKeys, saveApiKeys } from '../services/aiParserService.js';
import { getBackendUrl, setBackendUrl, checkBackendHealth } from '../services/apiService.js';

const styles = {
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0,0,0,0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 200,
    padding: '16px',
  },
  modal: {
    background: '#fff',
    borderRadius: '16px',
    padding: '24px',
    maxWidth: '460px',
    width: '100%',
    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
    maxHeight: '90vh',
    overflowY: 'auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    borderBottom: '1px solid #E0DAD0',
    paddingBottom: '10px',
  },
  title: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#722F37',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '20px',
    cursor: 'pointer',
    color: '#8B9D83',
  },
  field: {
    marginBottom: '14px',
  },
  label: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#2D2D2D',
    marginBottom: '6px',
    display: 'block',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1.5px solid #E0DAD0',
    fontSize: '14px',
    fontFamily: 'inherit',
    outline: 'none',
    boxSizing: 'border-box',
  },
  hint: {
    fontSize: '11px',
    color: '#8B9D83',
    marginTop: '4px',
    lineHeight: 1.4,
  },
  btn: {
    width: '100%',
    padding: '12px',
    borderRadius: '10px',
    border: 'none',
    background: '#722F37',
    color: '#fff',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '8px',
  },
  testBtn: {
    padding: '6px 12px',
    borderRadius: '6px',
    border: '1px solid #722F37',
    background: 'transparent',
    color: '#722F37',
    fontSize: '12px',
    cursor: 'pointer',
    marginTop: '6px',
  },
  infoBox: {
    padding: '12px',
    borderRadius: '8px',
    background: '#F5F0E8',
    fontSize: '12px',
    color: '#6B6B6B',
    marginBottom: '16px',
    lineHeight: 1.5,
  },
  statusBadge: {
    display: 'inline-block',
    padding: '4px 8px',
    borderRadius: '10px',
    fontSize: '11px',
    fontWeight: '600',
    marginTop: '6px',
  },
};

export default function SettingsModal({ onClose }) {
  const [backendUrl, setBackendUrlState] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [wisprKey, setWisprKey] = useState('');
  const [backendStatus, setBackendStatus] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const keys = getApiKeys();
    setGeminiKey(keys.geminiKey);
    setWisprKey(keys.wisprKey);
    setBackendUrlState(getBackendUrl());
    checkBackendHealth().then(setBackendStatus);
  }, []);

  const handleTestBackend = async () => {
    setBackendStatus('testing');
    setBackendUrl(backendUrl);
    const res = await checkBackendHealth();
    setBackendStatus(res);
  };

  const handleSave = () => {
    saveApiKeys({ geminiKey: geminiKey.trim(), wisprKey: wisprKey.trim() });
    setBackendUrl(backendUrl.trim());
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 800);
  };

  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <span style={styles.title}>⚙️ प्रोडक्शन सेटिंग्स & डेटाबेस</span>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div style={styles.infoBox}>
          🌐 <strong>फुल-स्टैक प्रोडक्शन आर्किटेक्चर:</strong><br />
          फ्रंटएंड (Vercel) सीधे बैकएंड डेटाबेस (Render / Local) से जुड़ता है। अगर बैकएंड ऑफलाइन भी हो, तो लोकलस्टोरेज बैकअप काम करता रहता है।
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Render Backend URL (Production Database)</label>
          <input
            type="text"
            style={styles.input}
            placeholder="https://vyaparvoice-backend.onrender.com या http://localhost:5000"
            value={backendUrl}
            onChange={(e) => setBackendUrlState(e.target.value)}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button style={styles.testBtn} onClick={handleTestBackend}>
              ⚡ टेस्ट कनेक्शन (Test Connection)
            </button>
            {backendStatus && backendStatus !== 'testing' && (
              <span style={{
                ...styles.statusBadge,
                background: backendStatus.online ? '#E8F5E9' : '#FFF0F0',
                color: backendStatus.online ? '#2E7D32' : '#C0392B',
              }}>
                {backendStatus.online ? `🟢 ऑनलाइन (${backendStatus.database || 'SQLite'})` : '🔴 कनेक्ट नहीं हुआ'}
              </span>
            )}
          </div>
          <div style={styles.hint}>
            Render पर डिप्लॉय करने के बाद अपनी बैकएंड URL यहाँ डालें।
          </div>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Google Gemini API Key (मुफ़्त - Optional)</label>
          <input
            type="password"
            style={styles.input}
            placeholder="AIzaSy..."
            value={geminiKey}
            onChange={(e) => setGeminiKey(e.target.value)}
          />
          <div style={styles.hint}>
            Google AI Studio (aistudio.google.com) से मुफ़्त Key।
          </div>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Wispr Flow API Key (Optional)</label>
          <input
            type="password"
            style={styles.input}
            placeholder="fl-..."
            value={wisprKey}
            onChange={(e) => setWisprKey(e.target.value)}
          />
          <div style={styles.hint}>
            Wispr Flow हैकाथॉन पार्टनर पोर्टल या डेस्कटॉप क्लाइंट टोकन।
          </div>
        </div>

        <button style={styles.btn} onClick={handleSave}>
          {saved ? '✅ सुरक्षित हो गया!' : 'सेव करें (Save All)'}
        </button>
      </div>
    </div>
  );
}
