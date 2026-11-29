/* Contains: localStorage abstraction layer for all persistent data.
   Provides: Load/save functions for ledger entries, reminders, products, and contacts
   with JSON serialization, error handling, and default data seeding. */

import { DEFAULT_PRODUCTS, DEFAULT_CONTACTS } from '../utils/constants.js';

const KEYS = {
  LEDGER: 'vyaparvoice_ledger',
  REMINDERS: 'vyaparvoice_reminders',
  PRODUCTS: 'vyaparvoice_products',
  CONTACTS: 'vyaparvoice_contacts',
};

// ─── Generic Helpers ─────────────────────────────────────────────────────────

function safeLoad(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.warn(`[StorageService] Failed to load "${key}":`, err);
    return fallback;
  }
}

function safeSave(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error(`[StorageService] Failed to save "${key}":`, err);
  }
}

// ─── Ledger ──────────────────────────────────────────────────────────────────

export function loadLedger() {
  return safeLoad(KEYS.LEDGER, []);
}

export function saveLedger(entries) {
  safeSave(KEYS.LEDGER, entries);
}

// ─── Reminders ───────────────────────────────────────────────────────────────

export function loadReminders() {
  return safeLoad(KEYS.REMINDERS, []);
}

export function saveReminders(reminders) {
  safeSave(KEYS.REMINDERS, reminders);
}

// ─── Products ────────────────────────────────────────────────────────────────

export function loadProducts() {
  const products = safeLoad(KEYS.PRODUCTS, null);
  if (!products) {
    // Seed default catalog on first load
    safeSave(KEYS.PRODUCTS, DEFAULT_PRODUCTS);
    return [...DEFAULT_PRODUCTS];
  }
  return products;
}

export function saveProducts(products) {
  safeSave(KEYS.PRODUCTS, products);
}

// ─── Contacts ────────────────────────────────────────────────────────────────

export function loadContacts() {
  const contacts = safeLoad(KEYS.CONTACTS, null);
  if (!contacts) {
    safeSave(KEYS.CONTACTS, DEFAULT_CONTACTS);
    return [...DEFAULT_CONTACTS];
  }
  return contacts;
}

export function saveContacts(contacts) {
  safeSave(KEYS.CONTACTS, contacts);
}

// ─── Utility ─────────────────────────────────────────────────────────────────

export function clearAll() {
  Object.values(KEYS).forEach((key) => {
    try { localStorage.removeItem(key); } catch {}
  });
}

export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
