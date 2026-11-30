import { useState, useCallback } from 'react';
import { Button, Card } from '@astryxdesign/core';
import { isSpeechSupported } from '../services/speechService.js';

export default function VoiceButton({ isListening, language, onStartListening, onStopListening, onLanguageChange, onTextSubmit, disabled }) {
  const [textInput,setTextInput]=useState('');
  const supported=isSpeechSupported();
  const submit=useCallback(()=>{const t=textInput.trim();if(t){onTextSubmit?.(t);setTextInput('');}},[textInput,onTextSubmit]);

  return (
    <Card className="vv-voice-card">
      <div className="vv-voice-kicker">{isListening ? '🔴 सुन रहे हैं' : '🎙️ आवाज़ से काम करें'}</div>
      <div className="vv-mic-row">
        <button
          className={`vv-mic ${isListening?'is-listening':''}`}
          onClick={isListening ? onStopListening : onStartListening}
          disabled={disabled || !supported}
          aria-label={isListening ? 'बोलना बंद करें' : 'बोलना शुरू करें'}
        >
          <span>{isListening ? '■' : '🎙️'}</span>
        </button>
        <div className="vv-mic-copy">
          <strong>{disabled ? 'थोड़ा रुकिए…' : isListening ? 'बोलते रहिए…' : 'माइक दबाकर बोलिए'}</strong>
          <span>{isListening ? 'नाम, रकम और काम एक ही वाक्य में बोल सकते हैं।' : 'जैसे दुकान पर बोलते हैं, वैसे ही बोलें।'}</span>
        </div>
      </div>
      <div className="vv-language-row">
        <span>भाषा</span>
        <div className="vv-language">
          <button className={language==='hi-IN'?'active':''} onClick={()=>onLanguageChange?.('hi-IN')}>हिन्दी</button>
          <button className={language==='en-IN'?'active':''} onClick={()=>onLanguageChange?.('en-IN')}>English</button>
          <span className="vv-language-note">Hindi + Hinglish भी चलेगा</span>
        </div>
      </div>
      <div className="vv-type-row">
        <input
          value={textInput}
          onChange={e=>setTextInput(e.target.value)}
          onKeyDown={e=>e.key==='Enter'&&submit()}
          placeholder="माइक के बिना लिखकर भी बोल सकते हैं…"
          disabled={disabled}
          aria-label="Text command"
        />
        <Button variant="primary" onClick={submit} disabled={!textInput.trim() || disabled}>भेजें</Button>
      </div>
      {!supported && <div className="vv-support-note">इस browser में voice उपलब्ध नहीं है। Chrome/Edge या HTTPS इस्तेमाल करें।</div>}
    </Card>
  );
}