/* Contains: Web Speech API wrapper with push-to-talk control, security validation,
   permission diagnostics, and streaming feedback.
   Provides: startListening, stopListening, checkMicPermission, requestMicPermission,
   and testAudioDecibels for diagnosing and solving browser microphone blocks. */

const SpeechRecognition = typeof window !== 'undefined'
  ? (window.SpeechRecognition || window.webkitSpeechRecognition)
  : null;

let recognition = null;
let isListening = false;

/**
 * Check if the browser supports Web Speech API.
 */
export function isSpeechSupported() {
  return !!SpeechRecognition;
}

/**
 * Check if current context is secure (HTTPS or localhost).
 * Microphones are strictly blocked by browsers on unencrypted IP addresses.
 */
export function isSecureContext() {
  if (typeof window === 'undefined') return true;
  return window.isSecureContext || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
}

/**
 * Check browser microphone permission status.
 * @returns {Promise<'granted'|'prompt'|'denied'|'unsupported'>}
 */
export async function checkMicPermission() {
  if (typeof navigator === 'undefined' || !navigator.permissions) {
    return 'prompt';
  }
  try {
    const status = await navigator.permissions.query({ name: 'microphone' });
    return status.state;
  } catch (err) {
    return 'prompt';
  }
}

/**
 * Explicitly prompt user for microphone access.
 * Solves the issue where Chrome blocks SpeechRecognition without prompting.
 * @returns {Promise<{ success: boolean, error?: string }>}
 */
export async function requestMicPermission() {
  if (!isSecureContext()) {
    return {
      success: false,
      error: 'SECURITY_INSECURE_CONTEXT: Browser blocks mic on HTTP non-localhost addresses. Use localhost:3000 or deploy on HTTPS (e.g. Vercel/Netlify).',
    };
  }

  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return {
      success: false,
      error: 'BROWSER_UNSUPPORTED: Your browser does not support mediaDevices.',
    };
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    // Release tracks immediately after test
    stream.getTracks().forEach((track) => track.stop());
    return { success: true };
  } catch (err) {
    const name = err.name || '';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return {
        success: false,
        error: 'PERMISSION_DENIED: Microphone access was blocked. Click the lock/settings icon next to the URL bar to allow it.',
      };
    }
    return {
      success: false,
      error: err.message || 'Microphone could not be accessed.',
    };
  }
}

/**
 * Start listening for speech input.
 * @param {Object} options
 */
export function startListening({ lang = 'hi-IN', onInterim, onFinal, onError, onEnd }) {
  if (!isSecureContext()) {
    onError?.('⚠️ Browser Security: Microphone requires localhost or HTTPS. You are using an unencrypted connection.');
    return () => {};
  }

  if (!SpeechRecognition) {
    onError?.('आपका browser speech recognition support नहीं करता। कृपया Chrome या Edge इस्तेमाल करें।');
    return () => {};
  }

  if (isListening && recognition) {
    try { recognition.stop(); } catch {}
  }

  recognition = new SpeechRecognition();
  recognition.lang = lang;
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 3;

  const startTime = performance.now();

  recognition.onstart = () => {
    isListening = true;
  };

  recognition.onresult = (event) => {
    let interimTranscript = '';
    let finalTranscript = '';
    let bestConfidence = 0;

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      const text = result[0].transcript;
      const conf = result[0].confidence;

      if (result.isFinal) {
        finalTranscript += text;
        bestConfidence = Math.max(bestConfidence, conf);
      } else {
        interimTranscript += text;
      }
    }

    if (interimTranscript && onInterim) {
      onInterim(interimTranscript);
    }

    if (finalTranscript && onFinal) {
      const latencyMs = Math.round(performance.now() - startTime);
      onFinal({
        transcript: finalTranscript.trim(),
        confidence: bestConfidence || 0.6,
        latencyMs,
      });
    }
  };

  recognition.onerror = (event) => {
    isListening = false;
    const messages = {
      'no-speech': 'कोई आवाज़ नहीं सुनाई दी। फिर से बोलिए। (No speech detected)',
      'audio-capture': 'माइक्रोफ़ोन नहीं मिला। कृपया माइक कनेक्शन और अनुमति जांचें। (Microphone capture error)',
      'not-allowed': 'माइक्रोफ़ोन ब्लॉक है! ऊपर URL बार में 🔒 या 🎛️ आइकन पर क्लिक करके Microphone "Allow" करें।',
      'network': 'इंटरनेट कनेक्शन चाहिए। (Network error)',
      'aborted': '',
    };
    const msg = messages[event.error] || `Speech error: ${event.error}`;
    if (msg) onError?.(msg);
  };

  recognition.onend = () => {
    isListening = false;
    onEnd?.();
  };

  try {
    recognition.start();
  } catch (err) {
    onError?.(`माइक शुरू नहीं हो सका: ${err.message}`);
  }

  return function stopListening() {
    if (recognition && isListening) {
      try { recognition.stop(); } catch {}
      isListening = false;
    }
  };
}

export function stopListening() {
  if (recognition && isListening) {
    try { recognition.stop(); } catch {}
    isListening = false;
  }
}

export function getIsListening() {
  return isListening;
}
