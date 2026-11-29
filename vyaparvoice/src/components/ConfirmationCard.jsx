/* Contains: Confirmation card UI for reviewing and editing parsed voice actions.
   Provides: Displays parsed intent as an editable card with intent icon, entity fields
   (contact, amount, item, time, message), low-confidence field highlighting, inline
   editing, and large confirm/cancel buttons. Adapts card layout per intent type. */

import { useState, useCallback } from 'react';

const styles = {
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0,0,0,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    padding: '16px',
  },
  card: {
    background: '#fff',
    borderRadius: '16px',
    padding: '20px',
    maxWidth: '420px',
    width: '100%',
    boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
    animation: 'slideUp 0.3s ease',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    paddingBottom: '12px',
    borderBottom: '1px solid #E0DAD0',
  },
  title: {
    fontSize: '16px',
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
    padding: '4px',
  },
  field: {
    marginBottom: '12px',
  },
  label: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#6B6B6B',
    marginBottom: '4px',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  input: {
    width: '100%',
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1.5px solid #E0DAD0',
    fontSize: '15px',
    fontFamily: 'inherit',
    outline: 'none',
    transition: 'border-color 0.2s',
    background: '#FAFAF7',
  },
  inputLowConf: {
    borderColor: '#C4A35A',
    background: '#FFF9E6',
  },
  textarea: {
    width: '100%',
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1.5px solid #E0DAD0',
    fontSize: '14px',
    fontFamily: 'inherit',
    outline: 'none',
    minHeight: '80px',
    resize: 'vertical',
    background: '#FAFAF7',
  },
  transcript: {
    fontSize: '12px',
    color: '#8B9D83',
    fontStyle: 'italic',
    marginBottom: '16px',
    padding: '8px',
    background: '#F5F0E8',
    borderRadius: '6px',
  },
  buttons: {
    display: 'flex',
    gap: '12px',
    marginTop: '16px',
  },
  cancelBtn: {
    flex: 1,
    padding: '14px',
    borderRadius: '10px',
    border: '2px solid #8B9D83',
    background: 'transparent',
    color: '#6B6B6B',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  confirmBtn: {
    flex: 1.5,
    padding: '14px',
    borderRadius: '10px',
    border: 'none',
    background: '#722F37',
    color: '#F5F0E8',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'pointer',
    boxShadow: '0 3px 10px rgba(114, 47, 55, 0.3)',
    fontFamily: 'inherit',
  },
  badge: {
    fontSize: '10px',
    padding: '2px 6px',
    borderRadius: '10px',
    background: '#C4A35A',
    color: '#fff',
    fontWeight: '600',
  },
  confidenceRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '11px',
    color: '#8B9D83',
    marginBottom: '12px',
  },
};

// Inject slideUp animation
if (typeof document !== 'undefined') {
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    @keyframes slideUp {
      from { transform: translateY(30px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
  `;
  document.head.appendChild(styleEl);
}

const INTENT_INFO = {
  CREDIT_ADD:     { icon: '📝', label: 'उधार एंट्री (Credit Entry)' },
  CREDIT_REPAY:   { icon: '💰', label: 'वापसी (Repayment)' },
  BALANCE_CHECK:  { icon: '📊', label: 'हिसाब (Balance Check)' },
  REMINDER_SET:   { icon: '⏰', label: 'रिमाइंडर (Reminder)' },
  RATE_LOOKUP:    { icon: '💲', label: 'रेट जानकारी (Rate Lookup)' },
  STOCK_CHECK:    { icon: '📦', label: 'स्टॉक चेक (Stock Check)' },
  WHATSAPP_DRAFT: { icon: '💬', label: 'WhatsApp मैसेज (Draft)' },
  UNKNOWN:        { icon: '❓', label: 'अज्ञात (Unknown)' },
};

function formatTime(timestamp) {
  if (!timestamp) return '';
  const d = new Date(timestamp);
  return d.toLocaleString('hi-IN', {
    day: 'numeric', month: 'short',
    hour: '2-digit', minute: '2-digit',
    hour12: true,
  });
}

export default function ConfirmationCard({ parsedIntent, editableIntent, onEdit, onConfirm, onCancel }) {
  const intent = editableIntent || parsedIntent;
  if (!intent) return null;

  const info = INTENT_INFO[intent.intent] || INTENT_INFO.UNKNOWN;
  const lowConf = new Set(intent.lowConfidenceFields || []);

  const handleFieldChange = useCallback((field, value) => {
    onEdit?.(field, value);
  }, [onEdit]);

  const renderField = (label, field, value, type = 'text') => {
    const isLow = lowConf.has(field);
    return (
      <div style={styles.field} key={field}>
        <div style={styles.label}>
          {label}
          {isLow && <span style={styles.badge}>⚠ Low Confidence</span>}
        </div>
        {type === 'textarea' ? (
          <textarea
            style={{ ...styles.textarea, ...(isLow ? styles.inputLowConf : {}) }}
            value={value || ''}
            onChange={(e) => handleFieldChange(field, e.target.value)}
          />
        ) : type === 'number' ? (
          <input
            type="number"
            style={{ ...styles.input, ...(isLow ? styles.inputLowConf : {}) }}
            value={value || ''}
            onChange={(e) => handleFieldChange(field, parseFloat(e.target.value) || 0)}
          />
        ) : type === 'datetime' ? (
          <input
            type="text"
            style={{ ...styles.input, ...(isLow ? styles.inputLowConf : {}) }}
            value={typeof value === 'number' ? formatTime(value) : (value || '')}
            readOnly
          />
        ) : (
          <input
            type="text"
            style={{ ...styles.input, ...(isLow ? styles.inputLowConf : {}) }}
            value={value || ''}
            onChange={(e) => handleFieldChange(field, e.target.value)}
          />
        )}
      </div>
    );
  };

  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onCancel?.()}>
      <div style={styles.card}>
        <div style={styles.header}>
          <span style={styles.title}>{info.icon} {info.label}</span>
          <button style={styles.closeBtn} onClick={onCancel}>✕</button>
        </div>

        <div style={styles.confidenceRow}>
          <span>Confidence: {Math.round((intent.confidence || 0) * 100)}%</span>
          {intent.parseTimeMs > 0 && <span>Parse: {intent.parseTimeMs}ms</span>}
        </div>

        {/* Intent-specific fields */}
        {(intent.intent === 'CREDIT_ADD' || intent.intent === 'CREDIT_REPAY') && (
          <>
            {renderField('ग्राहक (Customer)', 'contact', intent.entities?.contact)}
            {renderField('राशि (Amount ₹)', 'amount', intent.entities?.amount, 'number')}
            {intent.entities?.item && renderField('सामान (Item)', 'item', intent.entities?.item)}
          </>
        )}

        {intent.intent === 'BALANCE_CHECK' && (
          <>
            {renderField('ग्राहक (Customer)', 'contact', intent.entities?.contact)}
          </>
        )}

        {intent.intent === 'REMINDER_SET' && (
          <>
            {renderField('समय (Time)', 'reminderTime', intent.entities?.reminderTime, 'datetime')}
            {intent.entities?.contact && renderField('ग्राहक (Customer)', 'contact', intent.entities?.contact)}
            {renderField('विवरण (Description)', 'reminderDesc', intent.entities?.reminderDesc || intent.rawTranscript)}
          </>
        )}

        {(intent.intent === 'RATE_LOOKUP' || intent.intent === 'STOCK_CHECK') && (
          <>
            {renderField('सामान (Product)', 'item', intent.entities?.item)}
          </>
        )}

        {intent.intent === 'WHATSAPP_DRAFT' && (
          <>
            {renderField('प्राप्तकर्ता (Recipient)', 'contact', intent.entities?.contact)}
            {renderField('फ़ोन नंबर (Phone)', 'contactPhone', intent.entities?.contactPhone)}
            {renderField('संदेश (Message)', 'whatsappMessage', intent.entities?.whatsappMessage, 'textarea')}
          </>
        )}

        <div style={styles.transcript}>
          🗣️ "{intent.rawTranscript}"
        </div>

        <div style={styles.buttons}>
          <button style={styles.cancelBtn} onClick={onCancel}>
            ❌ रद्द करें
          </button>
          <button style={styles.confirmBtn} onClick={onConfirm}>
            ✅ पक्का करें (Confirm)
          </button>
        </div>
      </div>
    </div>
  );
}
