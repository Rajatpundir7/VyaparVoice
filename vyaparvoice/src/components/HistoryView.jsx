/* Contains: Usage metrics and chronological voice audit history view.
   Provides: Real-time query counts, financial aggregates, and full timeline of spoken commands. */

import { useState, useEffect } from 'react';
import { fetchUsageApi, fetchHistoryApi } from '../services/apiService.js';

const styles = {
  container: { padding: 0 },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  title: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#722F37',
  },
  refreshBtn: {
    padding: '6px 12px',
    borderRadius: '8px',
    border: '1px solid #E0DAD0',
    background: '#fff',
    fontSize: '12px',
    cursor: 'pointer',
    color: '#722F37',
    fontWeight: '600',
  },
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '10px',
    marginBottom: '20px',
  },
  metricCard: {
    background: '#fff',
    borderRadius: '12px',
    padding: '14px',
    border: '1px solid #E0DAD0',
    textAlign: 'center',
  },
  metricVal: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#722F37',
    marginTop: '4px',
  },
  metricLabel: {
    fontSize: '11px',
    color: '#6B6B6B',
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#2D2D2D',
    marginBottom: '10px',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  logList: {
    maxHeight: '380px',
    overflowY: 'auto',
  },
  logCard: {
    background: '#fff',
    borderRadius: '10px',
    padding: '12px 14px',
    marginBottom: '8px',
    border: '1px solid #E0DAD0',
    fontSize: '13px',
  },
  logHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '6px',
  },
  intentBadge: {
    fontSize: '10px',
    padding: '2px 8px',
    borderRadius: '10px',
    background: '#F5F0E8',
    color: '#722F37',
    fontWeight: '700',
  },
  transcript: {
    fontWeight: '600',
    color: '#2D2D2D',
    marginBottom: '4px',
  },
  logMeta: {
    fontSize: '11px',
    color: '#8B9D83',
    display: 'flex',
    justifyContent: 'space-between',
  },
  emptyState: {
    textAlign: 'center',
    padding: '30px',
    color: '#8B9D83',
    fontSize: '13px',
  },
};

export default function HistoryView() {
  const [usage, setUsage] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const [u, h] = await Promise.all([fetchUsageApi(), fetchHistoryApi(40)]);
    if (u) setUsage(u);
    if (h && h.voiceLogs) setHistory(h.voiceLogs);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.title}>📊 उपयोग व इतिहास (Usage & History)</span>
        <button style={styles.refreshBtn} onClick={loadData} disabled={loading}>
          {loading ? 'रिफ्रेश...' : '🔄 रिफ्रेश'}
        </button>
      </div>

      {/* Metrics Cards */}
      <div style={styles.metricsGrid}>
        <div style={styles.metricCard}>
          <div style={styles.metricLabel}>🎙️ कुल वॉइस क्वेरी</div>
          <div style={styles.metricVal}>{usage?.totalQueries || 0}</div>
        </div>
        <div style={styles.metricCard}>
          <div style={styles.metricLabel}>📅 आज की आवाज़ें</div>
          <div style={styles.metricVal}>{usage?.queriesToday || 0}</div>
        </div>
        <div style={styles.metricCard}>
          <div style={styles.metricLabel}>💳 कुल बकाया (उधार)</div>
          <div style={{ ...styles.metricVal, color: '#C0392B' }}>
            ₹{(usage?.activeOutstanding || 0).toLocaleString('en-IN')}
          </div>
        </div>
        <div style={styles.metricCard}>
          <div style={styles.metricLabel}>💰 कुल वापसी जमा</div>
          <div style={{ ...styles.metricVal, color: '#2E7D32' }}>
            ₹{(usage?.totalRepaid || 0).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      <div style={styles.sectionTitle}>
        📜 वॉइस ऑडिट टाइमलाइन (Voice Activity Log)
      </div>

      <div style={styles.logList}>
        {history.length > 0 ? (
          history.map((log) => (
            <div key={log.id} style={styles.logCard}>
              <div style={styles.logHeader}>
                <span style={styles.intentBadge}>{log.detected_intent}</span>
                <span style={{ fontSize: '11px', color: '#8B9D83' }}>
                  {new Date(log.created_at).toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div style={styles.transcript}>"{log.raw_transcript}"</div>
              <div style={styles.logMeta}>
                <span>Confidence: {Math.round((log.confidence || 0) * 100)}%</span>
                <span>{log.parse_time_ms ? `${log.parse_time_ms}ms` : ''}</span>
              </div>
            </div>
          ))
        ) : (
          <div style={styles.emptyState}>
            अभी तक कोई वॉइस हिस्ट्री नहीं है। बोलने पर यहाँ हर आवाज़ का रिकॉर्ड सुरक्षित रहेगा।
          </div>
        )}
      </div>
    </div>
  );
}
