/* Contains: Customer credit ledger view with balance summaries and transaction history.
   Provides: Displays all customer balances in a sortable list with expandable transaction
   detail, color-coded positive/negative balances, and quick-action buttons for WhatsApp
   reminder and new credit entry per customer. */

import { useState } from 'react';

const styles = {
  container: {
    padding: '0',
  },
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
  totalBadge: {
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '600',
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px 20px',
    color: '#8B9D83',
  },
  emptyIcon: {
    fontSize: '48px',
    marginBottom: '12px',
  },
  customerCard: {
    background: '#fff',
    borderRadius: '12px',
    padding: '14px 16px',
    marginBottom: '10px',
    border: '1px solid #E0DAD0',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  customerName: {
    fontSize: '15px',
    fontWeight: '600',
    color: '#2D2D2D',
  },
  balance: {
    fontSize: '16px',
    fontWeight: '700',
  },
  balancePositive: {
    color: '#C0392B',
  },
  balanceZero: {
    color: '#4A7C59',
  },
  details: {
    marginTop: '12px',
    paddingTop: '12px',
    borderTop: '1px solid #F0EBE3',
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '12px',
    color: '#6B6B6B',
    marginBottom: '4px',
  },
  entryList: {
    marginTop: '8px',
    maxHeight: '150px',
    overflowY: 'auto',
  },
  entry: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '6px 8px',
    fontSize: '12px',
    borderRadius: '6px',
    marginBottom: '4px',
  },
  entryCredit: {
    background: '#FFF0F0',
    color: '#C0392B',
  },
  entryRepay: {
    background: '#F0FFF4',
    color: '#4A7C59',
  },
  actions: {
    display: 'flex',
    gap: '8px',
    marginTop: '10px',
  },
  actionBtn: {
    padding: '6px 12px',
    borderRadius: '8px',
    border: '1px solid #E0DAD0',
    background: '#F5F0E8',
    fontSize: '12px',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
};

export default function LedgerView({ balances, onWhatsAppReminder }) {
  const [expandedCustomer, setExpandedCustomer] = useState(null);

  const totalOutstanding = (balances || []).reduce((sum, b) => sum + b.balance, 0);

  if (!balances || balances.length === 0) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <span style={styles.title}>📒 खाता बही (Ledger)</span>
        </div>
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>📒</div>
          <div>कोई एंट्री नहीं है</div>
          <div style={{ fontSize: '13px', marginTop: '4px' }}>
            "Ramesh ka 500 udhar" बोलकर शुरू करें
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.title}>📒 खाता बही ({balances.length})</span>
        <span style={{
          ...styles.totalBadge,
          background: totalOutstanding > 0 ? '#FFF0F0' : '#F0FFF4',
          color: totalOutstanding > 0 ? '#C0392B' : '#4A7C59',
        }}>
          कुल: ₹{totalOutstanding.toLocaleString('en-IN')}
        </span>
      </div>

      {balances.map((cust) => (
        <div
          key={cust.name}
          style={styles.customerCard}
          onClick={() => setExpandedCustomer(expandedCustomer === cust.name ? null : cust.name)}
        >
          <div style={styles.cardHeader}>
            <span style={styles.customerName}>👤 {cust.name}</span>
            <span style={{
              ...styles.balance,
              ...(cust.balance > 0 ? styles.balancePositive : styles.balanceZero),
            }}>
              ₹{cust.balance.toLocaleString('en-IN')}
            </span>
          </div>

          {expandedCustomer === cust.name && (
            <div style={styles.details}>
              <div style={styles.detailRow}>
                <span>कुल उधार (Credit)</span>
                <span style={{ color: '#C0392B' }}>₹{cust.totalCredit.toLocaleString('en-IN')}</span>
              </div>
              <div style={styles.detailRow}>
                <span>कुल वापसी (Repaid)</span>
                <span style={{ color: '#4A7C59' }}>₹{cust.totalRepaid.toLocaleString('en-IN')}</span>
              </div>

              <div style={styles.entryList}>
                {cust.entries.slice().reverse().slice(0, 10).map((entry) => (
                  <div key={entry.id} style={{
                    ...styles.entry,
                    ...(entry.type === 'CREDIT' ? styles.entryCredit : styles.entryRepay),
                  }}>
                    <span>
                      {entry.type === 'CREDIT' ? '📝' : '💰'} {entry.item || entry.type}
                    </span>
                    <span>
                      {entry.type === 'CREDIT' ? '+' : '-'}₹{entry.amount.toLocaleString('en-IN')}
                      {' · '}
                      {new Date(entry.timestamp).toLocaleDateString('hi-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                ))}
              </div>

              {cust.balance > 0 && onWhatsAppReminder && (
                <div style={styles.actions}>
                  <button
                    style={styles.actionBtn}
                    onClick={(e) => { e.stopPropagation(); onWhatsAppReminder(cust); }}
                  >
                    💬 WhatsApp भेजें
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
