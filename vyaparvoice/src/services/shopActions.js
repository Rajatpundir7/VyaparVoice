/* Contains: Domain action handlers for credit ledger, reminders, product lookup, and WhatsApp.
   Provides: Functions to add credit/repayment entries, calculate customer balances, create
   and schedule reminders with browser notifications, look up product rates and stock,
   and build WhatsApp wa.me deep links. All mutations persist to localStorage. */

import {
  loadLedger, saveLedger,
  loadReminders, saveReminders,
  loadProducts, saveProducts,
  generateId,
} from './storageService.js';

// ─── Credit Ledger ───────────────────────────────────────────────────────────

/**
 * Add a credit (udhar) entry for a customer.
 * @param {string} customer - Customer name
 * @param {number} amount - Credit amount (positive)
 * @param {string} [item] - Optional item description
 * @returns {Object} - { entry, updatedBalance }
 */
export function addCredit(customer, amount, item) {
  const entries = loadLedger();
  const entry = {
    id: generateId(),
    timestamp: Date.now(),
    customerName: customer.trim(),
    type: 'CREDIT',
    amount: Math.abs(amount),
    item: item || null,
    note: null,
  };
  entries.push(entry);
  saveLedger(entries);

  const balance = getCustomerBalance(customer, entries);
  return { entry, updatedBalance: balance };
}

/**
 * Record a repayment from a customer.
 * @param {string} customer
 * @param {number} amount
 * @returns {Object} - { entry, updatedBalance }
 */
export function addRepayment(customer, amount) {
  const entries = loadLedger();
  const entry = {
    id: generateId(),
    timestamp: Date.now(),
    customerName: customer.trim(),
    type: 'REPAYMENT',
    amount: Math.abs(amount),
    item: null,
    note: null,
  };
  entries.push(entry);
  saveLedger(entries);

  const balance = getCustomerBalance(customer, entries);
  return { entry, updatedBalance: balance };
}

/**
 * Calculate running balance for a specific customer or all customers.
 * @param {string} [customerFilter] - Filter by name (case-insensitive partial match)
 * @param {Array} [entriesOverride] - Use specific entries instead of loading from storage
 * @returns {Object|Array} - Single CustomerBalance or array of all
 */
export function getCustomerBalance(customerFilter, entriesOverride) {
  const entries = entriesOverride || loadLedger();

  // Group by customer name (normalized)
  const grouped = {};
  for (const entry of entries) {
    const key = entry.customerName.toLowerCase().trim();
    if (!grouped[key]) {
      grouped[key] = {
        name: entry.customerName,
        totalCredit: 0,
        totalRepaid: 0,
        balance: 0,
        entries: [],
        lastActivity: 0,
      };
    }
    grouped[key].entries.push(entry);
    grouped[key].lastActivity = Math.max(grouped[key].lastActivity, entry.timestamp);

    if (entry.type === 'CREDIT') {
      grouped[key].totalCredit += entry.amount;
    } else {
      grouped[key].totalRepaid += entry.amount;
    }
    grouped[key].balance = grouped[key].totalCredit - grouped[key].totalRepaid;
  }

  if (customerFilter) {
    const key = customerFilter.toLowerCase().trim();
    // Exact match first
    if (grouped[key]) return grouped[key];
    // Partial match
    const match = Object.keys(grouped).find((k) => k.includes(key) || key.includes(k));
    return match ? grouped[match] : { name: customerFilter, totalCredit: 0, totalRepaid: 0, balance: 0, entries: [], lastActivity: 0 };
  }

  return Object.values(grouped).sort((a, b) => b.lastActivity - a.lastActivity);
}

/**
 * Get all ledger entries.
 * @returns {Array}
 */
export function getAllEntries() {
  return loadLedger();
}

// ─── Reminders & Alarms ──────────────────────────────────────────────────────

const activeTimeouts = new Map();

/**
 * Create a reminder and schedule a browser notification.
 * @param {string} description
 * @param {number} fireAt - Unix timestamp (ms)
 * @param {string} [customerName]
 * @returns {Object} reminder
 */
export function createReminder(description, fireAt, customerName) {
  const reminders = loadReminders();
  const reminder = {
    id: generateId(),
    createdAt: Date.now(),
    fireAt,
    description: description.trim(),
    customerName: customerName || null,
    status: 'PENDING',
  };
  reminders.push(reminder);
  saveReminders(reminders);

  // Schedule notification
  scheduleNotification(reminder);

  return reminder;
}

/**
 * Schedule a browser notification for a reminder.
 * @param {Object} reminder
 */
function scheduleNotification(reminder) {
  const delay = reminder.fireAt - Date.now();
  if (delay <= 0) return; // Already past

  // Clear any existing timeout for this ID
  if (activeTimeouts.has(reminder.id)) {
    clearTimeout(activeTimeouts.get(reminder.id));
  }

  const timeoutId = setTimeout(() => {
    fireReminder(reminder);
    activeTimeouts.delete(reminder.id);
  }, delay);

  activeTimeouts.set(reminder.id, timeoutId);
}

/**
 * Fire a reminder — show browser notification and update status.
 * @param {Object} reminder
 */
function fireReminder(reminder) {
  // Update status in storage
  const reminders = loadReminders();
  const idx = reminders.findIndex((r) => r.id === reminder.id);
  if (idx >= 0) {
    reminders[idx].status = 'FIRED';
    saveReminders(reminders);
  }

  // Show notification
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('🔔 VyaparVoice Reminder', {
      body: `${reminder.customerName ? reminder.customerName + ': ' : ''}${reminder.description}`,
      icon: '/vite.svg',
      tag: reminder.id,
    });
  }
}

/**
 * Request notification permission.
 * @returns {Promise<string>} - 'granted', 'denied', or 'default'
 */
export async function requestNotificationPermission() {
  if (!('Notification' in window)) return 'denied';
  if (Notification.permission === 'granted') return 'granted';
  return Notification.requestPermission();
}

/**
 * Re-schedule all pending reminders (call on app startup).
 */
export function rescheduleReminders() {
  const reminders = loadReminders();
  for (const r of reminders) {
    if (r.status === 'PENDING' && r.fireAt > Date.now()) {
      scheduleNotification(r);
    }
  }
}

/**
 * Dismiss a reminder.
 * @param {string} reminderId
 */
export function dismissReminder(reminderId) {
  const reminders = loadReminders();
  const idx = reminders.findIndex((r) => r.id === reminderId);
  if (idx >= 0) {
    reminders[idx].status = 'DISMISSED';
    saveReminders(reminders);
  }
  if (activeTimeouts.has(reminderId)) {
    clearTimeout(activeTimeouts.get(reminderId));
    activeTimeouts.delete(reminderId);
  }
}

/**
 * Get all reminders, sorted by fireAt.
 * @returns {Array}
 */
export function getReminders() {
  return loadReminders().sort((a, b) => a.fireAt - b.fireAt);
}

// ─── Product Rate & Stock Lookup ─────────────────────────────────────────────

/**
 * Look up a product by name (fuzzy match).
 * @param {string} query
 * @returns {Object|null} - Product or null
 */
export function lookupProduct(query) {
  if (!query) return null;
  const products = loadProducts();
  const lower = query.toLowerCase().trim();

  // Exact match
  let match = products.find(
    (p) => p.name.toLowerCase() === lower ||
           (p.nameHindi && p.nameHindi === query)
  );
  if (match) return match;

  // Partial match
  match = products.find(
    (p) => p.name.toLowerCase().includes(lower) ||
           lower.includes(p.name.toLowerCase()) ||
           (p.nameHindi && (p.nameHindi.includes(query) || query.includes(p.nameHindi)))
  );
  return match || null;
}

/**
 * Get all products with low stock warnings.
 * @returns {Array}
 */
export function getLowStockProducts() {
  const products = loadProducts();
  return products.filter((p) => p.stock <= p.lowStockThreshold);
}

/**
 * Get all products.
 * @returns {Array}
 */
export function getAllProducts() {
  return loadProducts();
}

// ─── WhatsApp Draft & URL Builder ────────────────────────────────────────────

/**
 * Build a WhatsApp wa.me URL with pre-filled message.
 * @param {string} phone - Phone number (with or without country code)
 * @param {string} message - Message text
 * @returns {string} - Full wa.me URL
 */
export function buildWhatsAppURL(phone, message) {
  // Normalize phone: remove spaces, dashes, leading 0; add 91 if no country code
  let cleaned = (phone || '').replace(/[\s\-\(\)]/g, '');
  if (cleaned.startsWith('0')) cleaned = cleaned.slice(1);
  if (!cleaned.startsWith('+') && !cleaned.startsWith('91') && cleaned.length === 10) {
    cleaned = '91' + cleaned;
  }
  cleaned = cleaned.replace(/^\+/, '');

  const encoded = encodeURIComponent(message || '');
  return `https://wa.me/${cleaned}?text=${encoded}`;
}

/**
 * Generate a standard payment reminder message.
 * @param {string} customerName
 * @param {number} amount
 * @param {string} [shopName]
 * @returns {string}
 */
export function generatePaymentMessage(customerName, amount, shopName = 'हमारी दुकान') {
  return [
    `🙏 नमस्ते ${customerName} जी,`,
    '',
    `आपका ${shopName} पर ₹${amount.toLocaleString('en-IN')} बकाया है।`,
    'कृपया जल्द से जल्द भुगतान कर दें।',
    '',
    'धन्यवाद 🙏',
    `— ${shopName}`,
  ].join('\n');
}

/**
 * Generate a balance summary message for a customer.
 * @param {Object} balanceInfo - CustomerBalance object
 * @returns {string}
 */
export function generateBalanceSummary(balanceInfo) {
  const { name, totalCredit, totalRepaid, balance } = balanceInfo;
  return [
    `📋 ${name} जी का हिसाब:`,
    '',
    `कुल उधार: ₹${totalCredit.toLocaleString('en-IN')}`,
    `कुल वापसी: ₹${totalRepaid.toLocaleString('en-IN')}`,
    `बकाया राशि: ₹${balance.toLocaleString('en-IN')}`,
    '',
    `अपडेट: ${new Date().toLocaleDateString('hi-IN')}`,
  ].join('\n');
}
