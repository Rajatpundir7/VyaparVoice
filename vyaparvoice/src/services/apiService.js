/* Contains: API Client connecting VyaparVoice frontend to the production backend & database.
   Provides: Unified data layer with offline-first fallback. If the Render backend is online,
   all ledger mutations, inventory checks, and reminders are saved to the SQLite/PostgreSQL
   database. If offline or booting, it falls back to local storage and syncs when online. */

import {
  loadLedger, saveLedger,
  loadReminders, saveReminders,
  loadProducts, saveProducts,
} from './storageService.js';

const STORAGE_KEY_API_URL = 'vyaparvoice_backend_url';

/**
 * Get active Backend URL (Custom Render URL, VITE_API_URL, or local fallback).
 */
export function getBackendUrl() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_API_URL);
    if (saved && saved.trim()) return saved.trim().replace(/\/+$/, '');
  } catch {}

  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/+$/, '');
  }

  // Default to localhost:5000 in dev or relative /api in prod
  if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
    return 'http://localhost:5000';
  }

  return '';
}

/**
 * Save user-configured Render backend URL.
 */
export function setBackendUrl(url) {
  try {
    localStorage.setItem(STORAGE_KEY_API_URL, url.trim().replace(/\/+$/, ''));
  } catch {}
}

/**
 * Check health status of production backend.
 * @returns {Promise<{ online: boolean, database?: string, uptime?: number }>}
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

// ─── Ledger API ──────────────────────────────────────────────────────────────

export async function fetchLedgerBalances() {
  const base = getBackendUrl();
  try {
    const res = await fetch(`${base}/api/ledger`);
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.balances) return data.balances;
    }
  } catch {}
  return null; // Fallback to local
}

export async function addCreditApi(customer, amount, item) {
  const base = getBackendUrl();
  try {
    const res = await fetch(`${base}/api/ledger/credit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer, amount, item }),
    });
    if (res.ok) {
      const data = await res.json();
      return data;
    }
  } catch {}
  return null;
}

export async function addRepayApi(customer, amount) {
  const base = getBackendUrl();
  try {
    const res = await fetch(`${base}/api/ledger/repay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer, amount }),
    });
    if (res.ok) {
      const data = await res.json();
      return data;
    }
  } catch {}
  return null;
}

// ─── Products API ────────────────────────────────────────────────────────────

export async function fetchProductsApi() {
  const base = getBackendUrl();
  try {
    const res = await fetch(`${base}/api/products`);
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
    const res = await fetch(`${base}/api/reminders`);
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
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description, fireAt, customerName }),
    });
    if (res.ok) return await res.json();
  } catch {}
  return null;
}

export async function dismissReminderApi(id) {
  const base = getBackendUrl();
  try {
    await fetch(`${base}/api/reminders/${id}/dismiss`, { method: 'PATCH' });
  } catch {}
}
