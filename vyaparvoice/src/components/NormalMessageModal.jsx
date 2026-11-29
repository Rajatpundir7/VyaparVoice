/* Contains: Modal for composing normal business messages and AI-generated notices.
   Provides: Drafts custom notices, order ready alerts, delivery updates, and greetings
   with Gemini AI formatting and 1-click WhatsApp transmission from merchant number 8923365987. */

import { useState } from 'react';
import { draftAiMessageApi } from '../services/apiService.js';
import { buildWhatsAppURL } from '../services/shopActions.js';

const styles = {
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 250,
    padding: '16px',
  },
  modal: {
    background: '#fff',
    borderRadius: '16px',
    padding: '24px',
    maxWidth: '460px',
    width: '100%',
    boxShadow: '0 12px 40px rgba(0,0,0,0.25)',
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
    marginBottom: '12px',
  },
  label: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#2D2D2D',
    marginBottom: '4px',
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
  textarea: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1.5px solid #E0DAD0',
    fontSize: '14px',
    fontFamily: 'inherit',
    outline: 'none',
    minHeight: '100px',
    resize: 'vertical',
    boxSizing: 'border-box',
    background: '#FAFAF7',
  },
  chips: {
    display: 'flex',
    gap: '6px',
    flexWrap: 'wrap',
    marginBottom: '12px',
  },
  chip: {
    padding: '4px 10px',
    borderRadius: '16px',
    border: '1px solid #8B9D83',
    background: '#F5F0E8',
    fontSize: '11px',
    cursor: 'pointer',
    color: '#2D2D2D',
  },
  aiBtn: {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid #722F37',
    background: '#FFF0F0',
    color: '#722F37',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    marginBottom: '12px',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
  },
  sendBtn: {
    width: '100%',
    padding: '12px',
    borderRadius: '10px',
    border: 'none',
    background: '#25D366',
    color: '#fff',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  signatureBox: {
    fontSize: '11px',
    color: '#8B9D83',
    marginTop: '10px',
    textAlign: 'center',
  },
};

export default function NormalMessageModal({ onClose, currentUser, initialCustomer }) {
  const [recipient, setRecipient] = useState(initialCustomer?.name || 'Ramesh');
  const [phone, setPhone] = useState(initialCustomer?.phone || '9876543210');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  const merchantPhone = currentUser?.merchantPhone || currentUser?.phone || '8923365987';
  const shopName = currentUser?.shopName || 'व्यापार वॉइस (प्रधान ट्रेडर्स)';

  const templates = [
    { label: '📦 माल आ गया है', text: 'आपका ऑर्डर किया हुआ सामान दुकान पर आ गया है, आकर ले जाएं।' },
    { label: '🚚 डिलीवरी निकल गई', text: 'आपका सामान गाड़ी में लोड होकर निकल चुका है, कुछ देर में पहुंचेगा।' },
    { label: '🌾 नई खाद/बीज आई', text: 'दुकान पर नई डीएपी व यूरिया खाद का स्टॉक उपलब्ध हो गया है।' },
    { label: '🎉 त्योहार की बधाई', text: 'आपको और आपके परिवार को व्यापार वॉइस की तरफ से हार्दिक शुभकामनाएं।' },
  ];

  const handleSelectTemplate = (t) => {
    setTopic(t.text);
    setMessage(`🙏 नमस्ते ${recipient} जी,\n\n${t.text}\n\nधन्यवाद 🙏\n— ${shopName} (फ़ोन: ${merchantPhone})`);
  };

  const handleGenerateAi = async () => {
    if (!topic.trim()) return;
    setLoadingAi(true);
    const drafted = await draftAiMessageApi({
      customerName: recipient,
      topic,
      shopName,
      merchantPhone,
    });
    setLoadingAi(false);
    setMessage(drafted);
  };

  const handleSendWhatsApp = () => {
    if (!phone) return;
    const url = buildWhatsAppURL(phone, message || topic);
    window.open(url, '_blank');
    onClose();
  };

  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <span style={styles.title}>💬 सामान्य संदेश & AI ड्राफ्ट</span>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>ग्राहक का नाम (Customer Name)</label>
          <input
            type="text"
            style={styles.input}
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>ग्राहक का WhatsApp नंबर</label>
          <input
            type="tel"
            style={styles.input}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div style={{ fontSize: '11px', fontWeight: '600', color: '#6B6B6B', marginBottom: '6px' }}>
          त्वरित विषय (Quick Templates):
        </div>
        <div style={styles.chips}>
          {templates.map((t) => (
            <button key={t.label} style={styles.chip} onClick={() => handleSelectTemplate(t)}>
              {t.label}
            </button>
          ))}
        </div>

        <div style={styles.field}>
          <label style={styles.label}>संदेश का विषय या कच्चा वाक्य (Draft Topic)</label>
          <input
            type="text"
            style={styles.input}
            placeholder="उदा. रमेश जी खाद का नया स्टॉक आ गया है"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </div>

        <button style={styles.aiBtn} onClick={handleGenerateAi} disabled={loadingAi || !topic.trim()}>
          {loadingAi ? '✨ AI लिख रहा है...' : '✨ Google Gemini से सुंदर संदेश बनाएं'}
        </button>

        <div style={styles.field}>
          <label style={styles.label}>अंतिम संदेश (WhatsApp Message)</label>
          <textarea
            style={styles.textarea}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="यहाँ संदेश दिखेगा या सीधे टाइप करें..."
          />
        </div>

        <button style={styles.sendBtn} onClick={handleSendWhatsApp} disabled={!phone.trim()}>
          <span>📲 WhatsApp पर भेजें</span>
        </button>

        <div style={styles.signatureBox}>
          दुकानदार फ़ोन: <strong>{merchantPhone}</strong> | दुकान: <strong>{shopName}</strong>
        </div>
      </div>
    </div>
  );
}
