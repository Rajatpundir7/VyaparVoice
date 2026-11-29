/* Contains: Active reminders list with status badges and dismiss functionality.
   Provides: Displays pending, fired, and dismissed reminders in chronological order
   with time-relative labels (e.g., "2 hours from now"), customer link if present,
   and one-tap dismiss action. */

const styles = {
  container: { padding: 0 },
  header: {
    fontSize: '18px', fontWeight: '700', color: '#722F37', marginBottom: '16px',
  },
  emptyState: {
    textAlign: 'center', padding: '40px 20px', color: '#8B9D83',
  },
  emptyIcon: { fontSize: '48px', marginBottom: '12px' },
  card: {
    background: '#fff', borderRadius: '12px', padding: '14px 16px',
    marginBottom: '10px', border: '1px solid #E0DAD0',
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
  },
  cardFired: { borderColor: '#C4A35A', background: '#FFFDF5' },
  cardDismissed: { opacity: 0.5 },
  info: { flex: 1 },
  desc: { fontSize: '14px', fontWeight: '600', color: '#2D2D2D', marginBottom: '4px' },
  time: { fontSize: '12px', color: '#6B6B6B' },
  customer: {
    fontSize: '11px', color: '#722F37', background: '#FFF0F0',
    padding: '2px 8px', borderRadius: '10px', marginTop: '4px', display: 'inline-block',
  },
  badge: {
    padding: '3px 8px', borderRadius: '12px',
    fontSize: '10px', fontWeight: '600', marginLeft: '8px',
  },
  badgePending: { background: '#E8F5E9', color: '#4A7C59' },
  badgeFired: { background: '#FFF3CD', color: '#856404' },
  badgeDismissed: { background: '#E0DAD0', color: '#6B6B6B' },
  dismissBtn: {
    padding: '6px 10px', borderRadius: '8px', border: '1px solid #E0DAD0',
    background: 'transparent', fontSize: '12px', cursor: 'pointer', color: '#6B6B6B',
    fontFamily: 'inherit', flexShrink: 0, marginLeft: '10px',
  },
};

function formatRelativeTime(timestamp) {
  const diff = timestamp - Date.now();
  if (diff < 0) return 'बीत चुका (Past)';
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} मिनट में`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} घंटे में`;
  const days = Math.floor(hours / 24);
  return `${days} दिन में`;
}

function formatAbsTime(timestamp) {
  return new Date(timestamp).toLocaleString('hi-IN', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true,
  });
}

export default function ReminderList({ reminders, onDismiss }) {
  if (!reminders || reminders.length === 0) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>⏰ रिमाइंडर (Reminders)</div>
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>⏰</div>
          <div>कोई रिमाइंडर नहीं</div>
          <div style={{ fontSize: '13px', marginTop: '4px' }}>
            "Ramesh ko kal subah yaad dilana" बोलें
          </div>
        </div>
      </div>
    );
  }

  const badgeStyle = (s) =>
    s === 'FIRED' ? styles.badgeFired : s === 'DISMISSED' ? styles.badgeDismissed : styles.badgePending;
  const badgeLabel = (s) =>
    s === 'FIRED' ? '🔔 बजा' : s === 'DISMISSED' ? '✖ हटाया' : '⏳ आने वाला';

  return (
    <div style={styles.container}>
      <div style={styles.header}>⏰ रिमाइंडर ({reminders.length})</div>
      {reminders.map((r) => (
        <div
          key={r.id}
          style={{
            ...styles.card,
            ...(r.status === 'FIRED' ? styles.cardFired : {}),
            ...(r.status === 'DISMISSED' ? styles.cardDismissed : {}),
          }}
        >
          <div style={styles.info}>
            <div style={styles.desc}>
              {r.description}
              <span style={{ ...styles.badge, ...badgeStyle(r.status) }}>
                {badgeLabel(r.status)}
              </span>
            </div>
            <div style={styles.time}>
              🕐 {formatAbsTime(r.fireAt)} · {formatRelativeTime(r.fireAt)}
            </div>
            {r.customerName && <div style={styles.customer}>👤 {r.customerName}</div>}
          </div>
          {r.status === 'PENDING' && (
            <button style={styles.dismissBtn} onClick={() => onDismiss?.(r.id)}>
              ✖ हटाएं
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
