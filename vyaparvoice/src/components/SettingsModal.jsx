/* Contains: Settings modal for entering optional Gemini and Wispr Flow API keys.
   Provides: UI for managing API credentials for hybrid AI intent routing and transcription. */

import { useState, useEffect } from 'react';
import { getApiKeys, saveApiKeys } from '../services/aiParserService.js';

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
    maxWidth: '440px',
    width: '100%',
    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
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
    marginBottom: '16px',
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
  infoBox: {
    padding: '12px',
    borderRadius: '8px',
    background: '#F5F0E8',
    fontSize: '12px',
    color: '#6B6B6B',
    marginBottom: '16px',
    lineHeight: 1.5,
  },
};

export default function SettingsModal({ onClose }) {
  const [geminiKey, setGeminiKey] = useState('');
  const [wisprKey, setWisprKey] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const keys = getApiKeys();
    setGeminiKey(keys.geminiKey);
    setWisprKey(keys.wisprKey);
  }, []);

  const handleSave = () => {
    saveApiKeys({ geminiKey: geminiKey.trim(), wisprKey: wisprKey.trim() });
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
          <span style={styles.title}>⚙️ सेटिंग्स & API Keys</span>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div style={styles.infoBox}>
          💡 <strong>बिना किसी Key के भी पूरा ऐप चलता है!</strong><br />
          ब्राउज़र का ऑन-डिवाइस पार्सर 100% फ्री है। यदि आप कठिन वाक्यों के लिए AI पार्सिंग चाहते हैं, तो नीचे मुफ़्त Google Gemini Key जोड़ सकते हैं।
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
            Google AI Studio (aistudio.google.com) से मुफ़्त में लें।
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
          {saved ? '✅ सुरक्षित हो गया!' : 'सेव करें (Save)'}
        </button>
      </div>
    </div>
  );
}
