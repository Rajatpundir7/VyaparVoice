/* Contains: API Client connecting VyaparVoice frontend to the production backend & database.
   Provides: Unified data layer with auth (login/signup), AI message drafting via Gemini,
   usage tracking, audit history, and offline-first fallback. */

const STORAGE_KEY_API_URL = 'vyaparvoice_backend_url';
const STORAGE_KEY_TOKEN = 'vyaparvoice_auth_token';
const STORAGE_KEY_USER = 'vyaparvoice_user';

export function getBackendUrl() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_API_URL);
    if (saved && saved.trim()) return saved.trim().replace(/\/+$/, '');
  } catch {}

  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/+$/, '');
  }

  if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
    return 'http://localhost:5000';
  }

  return '';
}

export function setBackendUrl(url) {
  try {
    localStorage.setItem(STORAGE_KEY_API_URL, url.trim().replace(/\/+$/, ''));
  } catch {}
}

export function getAuthToken() {
  try {
    return localStorage.getItem(STORAGE_KEY_TOKEN) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(STORAGE_KEY_TOKEN, token);
    else localStorage.removeItem(STORAGE_KEY_TOKEN);
  } catch {}
}

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setCurrentUser(user) {
  try {
    if (user) localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEY_USER);
  } catch {}
}

export function logoutUser() {
  setAuthToken('');
  setCurrentUser(null);
}

function getAuthHeaders() {
  const token = getAuthToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

/**
 * Health check for backend service.
 */
export async function checkBackendHealth() {
  const base = getBackendUrl();
  try {
    const res = await fetch(`${base}/api/health`, { method: 'GET' });
    if (!res.ok) return { online: false };
    const data = await res.json();
    return { online: true, database: data.database, uptime: data.uptime };
  } catch {
    return { online: false };
  }
}

// ─── Authentication API ──────────────────────────────────────────────────────

export async function loginApi(phone, password) {
  const base = getBackendUrl();
  try {
    const res = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, password }),
    });
    const data = await res.json();
    if (data.success && data.token) {
      setAuthToken(data.token);
      setCurrentUser(data.user);
    }
    return data;
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function signupApi(formData) {
  const base = getBackendUrl();
  try {
    const res = await fetch(`${base}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    const data = await res.json();
    if (data.success && data.token) {
      setAuthToken(data.token);
      setCurrentUser(data.user);
    }
    return data;
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function getMeApi() {
  const base = getBackendUrl();
  try {
    const res = await fetch(`${base}/api/auth/me`, {
      headers: getAuthHeaders(),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        return data.user;
      }
    }
  } catch {}
  return null;
}

// ─── AI Message Drafting API (Gemini Flash) ──────────────────────────────────

export async function draftAiMessageApi({ customerName, topic, amount, shopName, merchantPhone }) {
  const base = getBackendUrl();
  try {
    const res = await fetch(`${base}/api/ai/draft-message`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        customerName,
        topic,
        amount,
        shopName,
        merchantPhone: merchantPhone || '8923365987',
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.message) return data.message;
    }
  } catch {}

  // Fallback if backend offline
  if (amount) {
    return `🙏 नमस्ते ${customerName || 'ग्राहक'} जी, आपकी ${shopName || 'दुकान'} पर ₹${amount} बकाया है। कृपया भुगतान कर दें। धन्यवाद 🙏\n— ${shopName || 'हमारी दुकान'} (फ़ोन: ${merchantPhone || '8923365987'})`;
  }
  return `🙏 नमस्ते ${customerName || 'ग्राहक'} जी,\n\n${topic || 'दुकान से सूचना'}\n\nधन्यवाद 🙏\n— ${shopName || 'हमारी दुकान'} (फ़ोन: ${merchantPhone || '8923365987'})`;
}

// ─── Usage & Audit History API ───────────────────────────────────────────────

export async function fetchUsageApi() {
  const base = getBackendUrl();
  try {
    const res = await fetch(`${base}/api/history/usage`, { headers: getAuthHeaders() });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.usage) return data.usage;
    }
  } catch {}
  return null;
}

export async function fetchHistoryApi(limit = 50) {
  const base = getBackendUrl();
  try {
    const res = await fetch(`${base}/api/history?limit=${limit}`, { headers: getAuthHeaders() });
    if (res.ok) {
      const data = await res.json();
      if (data.success) return data;
    }
  } catch {}
  return null;
}

// ─── Ledger API ──────────────────────────────────────────────────────────────

export async function fetchLedgerBalances() {
  const base = getBackendUrl();
  try {
    const res = await fetch(`${base}/api/ledger`, { headers: getAuthHeaders() });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.balances) return data.balances;
    }
  } catch {}
  return null;
}

export async function addCreditApi(customer, amount, item) {
  const base = getBackendUrl();
  try {
    const res = await fetch(`${base}/api/ledger/credit`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ customer, amount, item }),
    });
    if (res.ok) return await res.json();
  } catch {}
  return null;
}

export async function addRepayApi(customer, amount) {
  const base = getBackendUrl();
  try {
    const res = await fetch(`${base}/api/ledger/repay`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ customer, amount }),
    });
    if (res.ok) return await res.json();
  } catch {}
  return null;
}

// ─── Products API ────────────────────────────────────────────────────────────

export async function fetchProductsApi() {
  const base = getBackendUrl();
  try {
    const res = await fetch(`${base}/api/products`, { headers: getAuthHeaders() });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.products) return data.products;
    }
  } catch {}
  return null;
}

// ─── Reminders API ───────────────────────────────────────────────────────────

export async function fetchRemindersApi() {
  const base = getBackendUrl();
  try {
    const res = await fetch(`${base}/api/reminders`, { headers: getAuthHeaders() });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.reminders) return data.reminders;
    }
  } catch {}
  return null;
}

export async function createReminderApi(description, fireAt, customerName) {
  const base = getBackendUrl();
  try {
    const res = await fetch(`${base}/api/reminders`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ description, fireAt, customerName }),
    });
    if (res.ok) return await res.json();
  } catch {}
  return null;
}

export async function dismissReminderApi(id) {
  const base = getBackendUrl();
  try {
    await fetch(`${base}/api/reminders/${id}/dismiss`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
  } catch {}
}
