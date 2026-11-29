/* Contains: Push-to-talk voice capture button with animated listening state.
   Provides: Large, accessible microphone button with ripple animation during listening,
   language toggle (Hindi/English), and status text in Hindi/English. */

import { useState, useCallback } from 'react';
import { isSpeechSupported } from '../services/speechService.js';

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
  },
  button: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '32px',
    transition: 'all 0.2s ease',
    position: 'relative',
    outline: 'none',
    boxShadow: '0 4px 15px rgba(114, 47, 55, 0.3)',
  },
  idle: {
    background: '#722F37',
    color: '#F5F0E8',
  },
  listening: {
    background: '#C0392B',
    color: '#fff',
    animation: 'pulse 1.2s ease-in-out infinite',
  },
  disabled: {
    background: '#8B9D83',
    color: '#F5F0E8',
    cursor: 'not-allowed',
    opacity: 0.6,
  },
  statusText: {
    fontSize: '14px',
    color: '#6B6B6B',
    textAlign: 'center',
    minHeight: '20px',
    fontWeight: '500',
  },
  langToggle: {
    display: 'flex',
    gap: '8px',
    marginTop: '4px',
  },
  langBtn: {
    padding: '4px 12px',
    borderRadius: '16px',
    border: '1.5px solid #8B9D83',
    background: 'transparent',
    color: '#6B6B6B',
    fontSize: '12px',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'all 0.2s',
  },
  langBtnActive: {
    background: '#722F37',
    color: '#F5F0E8',
    border: '1.5px solid #722F37',
  },
  unsupported: {
    padding: '12px 20px',
    background: '#FFF3CD',
    border: '1px solid #C4A35A',
    borderRadius: '8px',
    color: '#2D2D2D',
    textAlign: 'center',
    fontSize: '13px',
  },
  textInputContainer: {
    display: 'flex',
    gap: '8px',
    width: '100%',
    maxWidth: '400px',
  },
  textInput: {
    flex: 1,
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1.5px solid #8B9D83',
    background: '#fff',
    fontSize: '14px',
    fontFamily: 'inherit',
    outline: 'none',
  },
  sendBtn: {
    padding: '10px 16px',
    borderRadius: '8px',
    border: 'none',
    background: '#722F37',
    color: '#F5F0E8',
    fontSize: '14px',
    cursor: 'pointer',
    fontWeight: '600',
  },
};

// Inject keyframe animation
if (typeof document !== 'undefined') {
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    @keyframes pulse {
      0% { box-shadow: 0 0 0 0 rgba(192, 57, 43, 0.5); }
      70% { box-shadow: 0 0 0 20px rgba(192, 57, 43, 0); }
      100% { box-shadow: 0 0 0 0 rgba(192, 57, 43, 0); }
    }
  `;
  document.head.appendChild(styleEl);
}

export default function VoiceButton({ isListening, language, onStartListening, onStopListening, onLanguageChange, onTextSubmit, disabled }) {
  const [textInput, setTextInput] = useState('');
  const supported = isSpeechSupported();

  const handleClick = useCallback(() => {
    if (disabled) return;
    if (isListening) {
      onStopListening?.();
    } else {
      onStartListening?.();
    }
  }, [isListening, disabled, onStartListening, onStopListening]);

  const handleTextSubmit = useCallback(() => {
    if (textInput.trim()) {
      onTextSubmit?.(textInput.trim());
      setTextInput('');
    }
  }, [textInput, onTextSubmit]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter') handleTextSubmit();
  }, [handleTextSubmit]);

  const statusMessages = {
    idle: 'माइक दबाएं और बोलिए 🎙️',
    listening: '🔴 सुन रहे हैं... बोलिए',
    disabled: 'रुकें... प्रोसेसिंग हो रही है',
  };

  return (
    <div style={styles.container}>
      {supported ? (
        <>
          <button
            style={{
              ...styles.button,
              ...(disabled ? styles.disabled : isListening ? styles.listening : styles.idle),
            }}
            onClick={handleClick}
            disabled={disabled}
            aria-label={isListening ? 'Stop listening' : 'Start listening'}
          >
            {isListening ? '⏹️' : '🎙️'}
          </button>

          <span style={styles.statusText}>
            {disabled ? statusMessages.disabled : isListening ? statusMessages.listening : statusMessages.idle}
          </span>

          <div style={styles.langToggle}>
            <button
              style={{ ...styles.langBtn, ...(language === 'hi-IN' ? styles.langBtnActive : {}) }}
              onClick={() => onLanguageChange?.('hi-IN')}
            >
              हिन्दी
            </button>
            <button
              style={{ ...styles.langBtn, ...(language === 'en-IN' ? styles.langBtnActive : {}) }}
              onClick={() => onLanguageChange?.('en-IN')}
            >
              English
            </button>
          </div>
        </>
      ) : (
        <div style={styles.unsupported}>
          ⚠️ आपका ब्राउज़र voice input सपोर्ट नहीं करता।<br />
          कृपया Chrome या Edge इस्तेमाल करें, या नीचे टाइप करें:
        </div>
      )}

      {/* Text input fallback — always available */}
      <div style={styles.textInputContainer}>
        <input
          type="text"
          style={styles.textInput}
          placeholder="या यहाँ टाइप करें... (Type here)"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
        />
        <button
          style={{ ...styles.sendBtn, opacity: textInput.trim() ? 1 : 0.5 }}
          onClick={handleTextSubmit}
          disabled={!textInput.trim() || disabled}
        >
          भेजें
        </button>
      </div>
    </div>
  );
}
