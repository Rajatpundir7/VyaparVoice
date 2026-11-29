/* Contains: Microphone diagnostic and permission helper modal.
   Provides: Step-by-step resolution for browser microphone permission blocks,
   verifies HTTPS / Localhost security context, and provides a 1-click mic test. */

import { useState, useEffect } from 'react';
import { isSecureContext, checkMicPermission, requestMicPermission } from '../services/speechService.js';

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
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '20px',
    cursor: 'pointer',
    color: '#8B9D83',
  },
  statusCard: {
    padding: '12px 16px',
    borderRadius: '10px',
    marginBottom: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    fontSize: '14px',
  },
  statusOk: {
    background: '#E8F5E9',
    color: '#2E7D32',
    border: '1px solid #A5D6A7',
  },
  statusWarning: {
    background: '#FFF3CD',
    color: '#856404',
    border: '1px solid #FFEBAA',
  },
  statusDanger: {
    background: '#FFF0F0',
    color: '#C0392B',
    border: '1px solid #FFCDD2',
  },
  instructionBlock: {
    background: '#F5F0E8',
    borderRadius: '10px',
    padding: '16px',
    marginBottom: '16px',
    fontSize: '13px',
    lineHeight: 1.6,
  },
  step: {
    display: 'flex',
    gap: '10px',
    marginBottom: '10px',
  },
  stepNum: {
    width: '22px',
    height: '22px',
    borderRadius: '50%',
    background: '#722F37',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: '700',
    flexShrink: 0,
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
    marginBottom: '10px',
  },
  secWarning: {
    padding: '10px',
    borderRadius: '8px',
    background: '#FFF0F0',
    color: '#C0392B',
    fontSize: '12px',
    marginBottom: '14px',
  },
};

export default function MicPermissionModal({ onClose }) {
  const [permState, setPermState] = useState('checking');
  const [testResult, setTestResult] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const secure = isSecureContext();

  useEffect(() => {
    checkMicPermission().then(setPermState);
  }, []);

  const handleTestMic = async () => {
    setIsTesting(true);
    setTestResult('');
    const res = await requestMicPermission();
    setIsTesting(false);
    if (res.success) {
      setPermState('granted');
      setTestResult('✅ माइक्रोफ़ोन चालू है और सही काम कर रहा है! (Mic working)');
    } else {
      setPermState('denied');
      setTestResult(`❌ अनुमति नहीं मिली: ${res.error}`);
    }
  };

  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <span style={styles.title}>🎙️ माइक्रोफ़ोन अनुमति सहायता</span>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {!secure && (
          <div style={styles.secWarning}>
            ⚠️ <strong>सुरक्षा सूचना (Browser Security):</strong><br />
            ब्राउज़र केवल <code>localhost</code> या <code>https://</code> पर ही माइक चलाने की अनुमति देता है। यदि आप नेटवर्क IP (जैसे 192.168.x.x) से चला रहे हैं तो <code>http://localhost:3000</code> खोलें या Vercel/Netlify पर डिप्लॉय करें।
          </div>
        )}

        <div style={{
          ...styles.statusCard,
          ...(permState === 'granted' ? styles.statusOk : permState === 'denied' ? styles.statusDanger : styles.statusWarning),
        }}>
          <span style={{ fontSize: '20px' }}>
            {permState === 'granted' ? '✅' : permState === 'denied' ? '🚫' : '⚠️'}
          </span>
          <div>
            <strong>स्थिति: </strong>
            {permState === 'granted'
              ? 'माइक्रोफ़ोन अनुमति स्वीकृत (Allowed)'
              : permState === 'denied'
              ? 'माइक्रोफ़ोन ब्लॉक है (Blocked)'
              : 'अनुमति नहीं पूछी गई (Prompt/Default)'}
          </div>
        </div>

        {testResult && (
          <div style={{
            padding: '10px', borderRadius: '8px', fontSize: '13px',
            marginBottom: '14px',
            background: testResult.startsWith('✅') ? '#E8F5E9' : '#FFF0F0',
            color: testResult.startsWith('✅') ? '#2E7D32' : '#C0392B',
          }}>
            {testResult}
          </div>
        )}

        <button style={styles.btn} onClick={handleTestMic} disabled={isTesting}>
          {isTesting ? 'जांच हो रही है...' : '🎙️ माइक अनुमति मांगें / टेस्ट करें'}
        </button>

        <div style={styles.instructionBlock}>
          <div style={{ fontWeight: '700', marginBottom: '10px', color: '#722F37' }}>
            Chrome / Edge में माइक कैसे चालू करें:
          </div>
          <div style={styles.step}>
            <div style={styles.stepNum}>1</div>
            <div>ऊपर ब्राउज़र के URL बार में बाईं तरफ <strong>🔒 ताला</strong> या <strong>🎛️ ट्यून/स्लाइडर</strong> आइकन पर क्लिक करें।</div>
          </div>
          <div style={styles.step}>
            <div style={styles.stepNum}>2</div>
            <div><strong>Microphone</strong> विकल्प को ढूंढें और उसे <strong>Allow (चालू)</strong> करें।</div>
          </div>
          <div style={styles.step}>
            <div style={styles.stepNum}>3</div>
            <div>पेज को रीलोड (Refresh) करें — आवाज़ से काम शुरू हो जाएगा!</div>
          </div>
        </div>
      </div>
    </div>
  );
}
