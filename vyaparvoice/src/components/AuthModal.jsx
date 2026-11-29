/* Contains: Merchant authentication modal for Login and Sign Up.
   Provides: User login, account creation, quick login for phone 8923365987,
   and persistent session token management. */

import { useState } from 'react';
import { loginApi, signupApi } from '../services/apiService.js';

const styles = {
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 250,
    padding: '16px',
  },
  modal: {
    background: '#fff',
    borderRadius: '16px',
    padding: '24px',
    maxWidth: '420px',
    width: '100%',
    boxShadow: '0 12px 40px rgba(0,0,0,0.25)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    borderBottom: '1px solid #E0DAD0',
    paddingBottom: '10px',
  },
  title: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#722F37',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '20px',
    cursor: 'pointer',
    color: '#8B9D83',
  },
  tabs: {
    display: 'flex',
    background: '#F5F0E8',
    borderRadius: '8px',
    padding: '4px',
    marginBottom: '16px',
  },
  tab: {
    flex: 1,
    padding: '8px',
    textAlign: 'center',
    border: 'none',
    background: 'transparent',
    fontSize: '13px',
    fontWeight: '600',
    color: '#6B6B6B',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  tabActive: {
    background: '#722F37',
    color: '#fff',
  },
  field: {
    marginBottom: '12px',
  },
  label: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#2D2D2D',
    marginBottom: '4px',
    display: 'block',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1.5px solid #E0DAD0',
    fontSize: '14px',
    fontFamily: 'inherit',
    outline: 'none',
    boxSizing: 'border-box',
  },
  btn: {
    width: '100%',
    padding: '12px',
    borderRadius: '10px',
    border: 'none',
    background: '#722F37',
    color: '#fff',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '6px',
  },
  quickLoginBtn: {
    width: '100%',
    padding: '10px',
    borderRadius: '10px',
    border: '1.5px solid #722F37',
    background: '#F5F0E8',
    color: '#722F37',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '10px',
  },
  error: {
    padding: '8px 12px',
    borderRadius: '6px',
    background: '#FFF0F0',
    color: '#C0392B',
    fontSize: '12px',
    marginBottom: '12px',
  },
};

export default function AuthModal({ onClose, onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('8923365987');
  const [password, setPassword] = useState('password123');
  const [shopName, setShopName] = useState('व्यापार वॉइस स्टोर');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setError('');
    setLoading(true);

    if (isLogin) {
      const res = await loginApi(phone, password);
      setLoading(false);
      if (res.success) {
        onAuthSuccess?.(res.user);
        onClose();
      } else {
        setError(res.error || 'Login failed');
      }
    } else {
      const res = await signupApi({
        name,
        phone,
        password,
        shopName,
        merchantPhone: phone,
      });
      setLoading(false);
      if (res.success) {
        onAuthSuccess?.(res.user);
        onClose();
      } else {
        setError(res.error || 'Signup failed');
      }
    }
  };

  const handleQuickLogin = async () => {
    setLoading(true);
    setError('');
    const res = await loginApi('8923365987', 'password123');
    setLoading(false);
    if (res.success) {
      onAuthSuccess?.(res.user);
      onClose();
    } else {
      // If default user was not seeded yet, sign them up
      const signupRes = await signupApi({
        name: 'Rajat Pundir',
        phone: '8923365987',
        password: 'password123',
        shopName: 'व्यापार वॉइस (प्रधान ट्रेडर्स)',
        merchantPhone: '8923365987',
      });
      if (signupRes.success) {
        onAuthSuccess?.(signupRes.user);
        onClose();
      } else {
        setError(signupRes.error || 'Quick login failed');
      }
    }
  };

  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <span style={styles.title}>
            {isLogin ? '🔐 दुकानदार लॉगिन (Merchant Login)' : '📝 नया खाता बनाएं (Sign Up)'}
          </span>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div style={styles.tabs}>
          <button
            style={{ ...styles.tab, ...(isLogin ? styles.tabActive : {}) }}
            onClick={() => { setIsLogin(true); setError(''); }}
          >
            लॉगिन
          </button>
          <button
            style={{ ...styles.tab, ...(!isLogin ? styles.tabActive : {}) }}
            onClick={() => { setIsLogin(false); setError(''); }}
          >
            साइन अप
          </button>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <div style={styles.field}>
                <label style={styles.label}>आपका नाम (Merchant Name)</label>
                <input
                  type="text"
                  style={styles.input}
                  placeholder="उदा. Rajat Pundir"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>दुकान का नाम (Shop Name)</label>
                <input
                  type="text"
                  style={styles.input}
                  placeholder="उदा. प्रधान ट्रेडर्स / गुप्ता किराना"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                />
              </div>
            </>
          )}

          <div style={styles.field}>
            <label style={styles.label}>फ़ोन नंबर (Mobile Number)</label>
            <input
              type="tel"
              style={styles.input}
              placeholder="10 अंकों का मोबाइल नंबर"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>पासवर्ड (Password)</label>
            <input
              type="password"
              style={styles.input}
              placeholder="कम से कम 6 अक्षर"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? 'प्रोसेसिंग...' : isLogin ? 'लॉगिन करें' : 'खाता बनाएं'}
          </button>
        </form>

        {isLogin && (
          <button style={styles.quickLoginBtn} onClick={handleQuickLogin} disabled={loading}>
            ⚡ 8923365987 से 1-क्लिक क्विक लॉगिन (Instant Login)
          </button>
        )}
      </div>
    </div>
  );
}
