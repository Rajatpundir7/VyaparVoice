/* Contains: Web Speech API wrapper with push-to-talk control and streaming feedback.
   Provides: startListening / stopListening functions, interim & final transcript callbacks,
   confidence scoring, language switching (hi-IN / en-IN), and error handling with
   user-friendly Hindi/English messages for microphone and browser issues. */

const SpeechRecognition = typeof window !== 'undefined'
  ? (window.SpeechRecognition || window.webkitSpeechRecognition)
  : null;

let recognition = null;
let isListening = false;

/**
 * Check if the browser supports Web Speech API.
 * @returns {boolean}
 */
export function isSpeechSupported() {
  return !!SpeechRecognition;
}

/**
 * Start listening for speech input.
 * @param {Object} options
 * @param {string} options.lang - BCP-47 language tag ('hi-IN' or 'en-IN')
 * @param {function} options.onInterim - Called with interim transcript text
 * @param {function} options.onFinal - Called with { transcript, confidence }
 * @param {function} options.onError - Called with error message string
 * @param {function} options.onEnd - Called when recognition session ends
 * @returns {function} stopListening - Call to manually stop
 */
export function startListening({ lang = 'hi-IN', onInterim, onFinal, onError, onEnd }) {
  if (!SpeechRecognition) {
    onError?.('आपका browser speech recognition support नहीं करता। कृपया Chrome या Edge इस्तेमाल करें।');
    return () => {};
  }

  // Prevent duplicate sessions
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
        confidence: bestConfidence || 0.5,
        latencyMs,
        alternatives: event.results[event.results.length - 1]
          ? Array.from({ length: event.results[event.results.length - 1].length }, (_, i) => ({
              text: event.results[event.results.length - 1][i].transcript,
              confidence: event.results[event.results.length - 1][i].confidence,
            }))
          : [],
      });
    }
  };

  recognition.onerror = (event) => {
    isListening = false;
    const messages = {
      'no-speech': 'कोई आवाज़ नहीं सुनाई दी। फिर से बोलिए। (No speech detected)',
      'audio-capture': 'माइक्रोफ़ोन नहीं मिला। कृपया माइक अनुमति दें। (Microphone not found)',
      'not-allowed': 'माइक्रोफ़ोन की अनुमति चाहिए। ब्राउज़र सेटिंग्स में जाकर अनुमति दें। (Mic permission denied)',
      'network': 'इंटरनेट कनेक्शन चाहिए। (Network error)',
      'aborted': '',  // User-initiated, ignore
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

/**
 * Stop current listening session.
 */
export function stopListening() {
  if (recognition && isListening) {
    try { recognition.stop(); } catch {}
    isListening = false;
  }
}

/**
 * Get current listening state.
 * @returns {boolean}
 */
export function getIsListening() {
  return isListening;
}
