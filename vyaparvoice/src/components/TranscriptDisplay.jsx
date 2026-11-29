/* Contains: Live transcript display showing partial and final speech text.
   Provides: Real-time visual feedback of speech recognition with partial (grey italic)
   and final (bold) transcript text, speech confidence meter, and latency display. */

const styles = {
  container: {
    padding: '12px 16px',
    minHeight: '48px',
    borderRadius: '10px',
    background: '#fff',
    border: '1.5px solid #E0DAD0',
    marginBottom: '12px',
    transition: 'all 0.3s ease',
  },
  listening: {
    borderColor: '#C0392B',
    boxShadow: '0 0 0 2px rgba(192, 57, 43, 0.15)',
  },
  partial: {
    color: '#8B9D83',
    fontStyle: 'italic',
    fontSize: '15px',
    lineHeight: 1.5,
  },
  final: {
    color: '#2D2D2D',
    fontWeight: '600',
    fontSize: '16px',
    lineHeight: 1.5,
  },
  meta: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '6px',
    fontSize: '11px',
    color: '#8B9D83',
  },
  confidence: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  confidenceBar: {
    width: '50px',
    height: '4px',
    borderRadius: '2px',
    background: '#E0DAD0',
    overflow: 'hidden',
  },
  confidenceFill: {
    height: '100%',
    borderRadius: '2px',
    transition: 'width 0.3s ease',
  },
  placeholder: {
    color: '#B0A898',
    fontSize: '14px',
  },
};

export default function TranscriptDisplay({ partialTranscript, finalTranscript, confidence, latencyMs, isListening }) {
  const hasContent = partialTranscript || finalTranscript;
  const confidencePercent = Math.round((confidence || 0) * 100);
  const confidenceColor = confidencePercent >= 70 ? '#4A7C59' : confidencePercent >= 40 ? '#C4A35A' : '#C0392B';

  return (
    <div style={{ ...styles.container, ...(isListening ? styles.listening : {}) }}>
      {hasContent ? (
        <>
          {finalTranscript && <div style={styles.final}>"{finalTranscript}"</div>}
          {partialTranscript && !finalTranscript && <div style={styles.partial}>"{partialTranscript}..."</div>}

          {finalTranscript && (
            <div style={styles.meta}>
              <div style={styles.confidence}>
                <span>Confidence:</span>
                <div style={styles.confidenceBar}>
                  <div style={{
                    ...styles.confidenceFill,
                    width: `${confidencePercent}%`,
                    background: confidenceColor,
                  }} />
                </div>
                <span>{confidencePercent}%</span>
              </div>
              {latencyMs > 0 && <span>{latencyMs}ms</span>}
            </div>
          )}
        </>
      ) : (
        <div style={styles.placeholder}>
          {isListening ? '🎧 सुन रहे हैं...' : '🗣️ बोलने के बाद यहाँ दिखेगा'}
        </div>
      )}
    </div>
  );
}
