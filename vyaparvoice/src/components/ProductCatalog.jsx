/* Contains: Product catalog display with rate and stock information.
   Provides: Grid of product cards showing current rate, stock level, unit, and low-stock
   warning badges. Used for the rate/stock lookup result display and settings view. */

const styles = {
  container: { padding: 0 },
  header: {
    fontSize: '18px', fontWeight: '700', color: '#722F37', marginBottom: '16px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    gap: '10px',
  },
  card: {
    background: '#fff', borderRadius: '12px', padding: '14px',
    border: '1px solid #E0DAD0', textAlign: 'center',
  },
  cardLowStock: {
    borderColor: '#C4A35A', background: '#FFFDF5',
  },
  productName: {
    fontSize: '14px', fontWeight: '600', color: '#2D2D2D', marginBottom: '4px',
  },
  nameHindi: {
    fontSize: '12px', color: '#8B9D83', marginBottom: '8px',
  },
  rate: {
    fontSize: '18px', fontWeight: '700', color: '#722F37',
  },
  unit: {
    fontSize: '11px', color: '#6B6B6B',
  },
  stock: {
    marginTop: '6px', fontSize: '12px', color: '#6B6B6B',
  },
  lowBadge: {
    display: 'inline-block', padding: '2px 8px', borderRadius: '10px',
    background: '#FFF3CD', color: '#856404', fontSize: '10px', fontWeight: '600',
    marginTop: '4px',
  },
};

export default function ProductCatalog({ products }) {
  if (!products || products.length === 0) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>📦 सामान सूची (Products)</div>
        <div style={{ textAlign: 'center', padding: '40px', color: '#8B9D83' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>📦</div>
          कोई सामान नहीं
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>📦 सामान सूची ({products.length})</div>
      <div style={styles.grid}>
        {products.map((p) => {
          const isLow = p.stock <= p.lowStockThreshold;
          return (
            <div key={p.id} style={{ ...styles.card, ...(isLow ? styles.cardLowStock : {}) }}>
              <div style={styles.productName}>{p.name}</div>
              {p.nameHindi && <div style={styles.nameHindi}>{p.nameHindi}</div>}
              <div style={styles.rate}>₹{p.rate.toLocaleString('en-IN')}</div>
              <div style={styles.unit}>/{p.unit}</div>
              <div style={styles.stock}>Stock: {p.stock} {p.unit}</div>
              {isLow && <div style={styles.lowBadge}>⚠ कम स्टॉक</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
