/* Contains: Unit tests for shopActions module — ledger, reminders, lookup, WhatsApp.
   Provides: Tests for addCredit/addRepayment balance math, getCustomerBalance aggregation,
   lookupProduct fuzzy matching, buildWhatsAppURL formatting, and generatePaymentMessage. */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  addCredit,
  addRepayment,
  getCustomerBalance,
  lookupProduct,
  buildWhatsAppURL,
  generatePaymentMessage,
  generateBalanceSummary,
  getAllProducts,
} from '../services/shopActions.js';
import { clearAll } from '../services/storageService.js';

beforeEach(() => {
  clearAll();
  if (typeof localStorage !== 'undefined') {
    localStorage.clear();
  }
});

// ─── Ledger Tests ────────────────────────────────────────────────────────────

describe('Credit Ledger', () => {
  it('adds a credit entry and returns updated balance', () => {
    const result = addCredit('Ramesh', 500, 'Cement');
    expect(result.entry.customerName).toBe('Ramesh');
    expect(result.entry.amount).toBe(500);
    expect(result.entry.type).toBe('CREDIT');
    expect(result.entry.item).toBe('Cement');
    expect(result.updatedBalance.balance).toBe(500);
  });

  it('adds a repayment and updates balance', () => {
    addCredit('Ramesh', 1000);
    const result = addRepayment('Ramesh', 400);
    expect(result.updatedBalance.balance).toBe(600);
    expect(result.updatedBalance.totalCredit).toBe(1000);
    expect(result.updatedBalance.totalRepaid).toBe(400);
  });

  it('handles multiple customers independently', () => {
    addCredit('Ramesh', 500);
    addCredit('Suresh', 300);
    addRepayment('Ramesh', 200);

    const rBalance = getCustomerBalance('Ramesh');
    const sBalance = getCustomerBalance('Suresh');

    expect(rBalance.balance).toBe(300);
    expect(sBalance.balance).toBe(300);
  });

  it('returns all customer balances when no filter', () => {
    addCredit('Ramesh', 500);
    addCredit('Suresh', 300);
    const all = getCustomerBalance();
    expect(Array.isArray(all)).toBe(true);
    expect(all.length).toBe(2);
  });

  it('returns zero balance for unknown customer', () => {
    const balance = getCustomerBalance('UnknownPerson');
    expect(balance.balance).toBe(0);
  });
});

// ─── Product Lookup Tests ────────────────────────────────────────────────────

describe('Product Lookup', () => {
  it('finds product by exact name', () => {
    const result = lookupProduct('DAP');
    expect(result).not.toBeNull();
    expect(result.name).toBe('DAP');
    expect(result.rate).toBe(1350);
  });

  it('finds product by partial name', () => {
    const result = lookupProduct('cem');
    expect(result).not.toBeNull();
    expect(result.name).toBe('Cement');
  });

  it('finds product by Hindi name', () => {
    const result = lookupProduct('चीनी');
    expect(result).not.toBeNull();
    expect(result.name).toBe('Sugar');
  });

  it('returns null for unknown product', () => {
    expect(lookupProduct('XYZ123')).toBeNull();
  });

  it('returns null for empty query', () => {
    expect(lookupProduct('')).toBeNull();
    expect(lookupProduct(null)).toBeNull();
  });
});

// ─── WhatsApp URL Tests ──────────────────────────────────────────────────────

describe('WhatsApp URL Builder', () => {
  it('builds correct wa.me URL with 10-digit number', () => {
    const url = buildWhatsAppURL('9876543210', 'Hello');
    expect(url).toBe('https://wa.me/919876543210?text=Hello');
  });

  it('handles number with country code', () => {
    const url = buildWhatsAppURL('919876543210', 'Test');
    expect(url).toBe('https://wa.me/919876543210?text=Test');
  });

  it('strips leading zero', () => {
    const url = buildWhatsAppURL('09876543210', 'Hi');
    expect(url).toBe('https://wa.me/919876543210?text=Hi');
  });

  it('encodes message text', () => {
    const url = buildWhatsAppURL('9876543210', 'Hello World!');
    expect(url).toContain('text=Hello%20World!');
  });

  it('handles empty inputs gracefully', () => {
    const url = buildWhatsAppURL('', '');
    expect(url).toBe('https://wa.me/?text=');
  });
});

// ─── Message Generation Tests ────────────────────────────────────────────────

describe('Message Generation', () => {
  it('generates payment reminder in Hindi', () => {
    const msg = generatePaymentMessage('Ramesh', 2000);
    expect(msg).toContain('Ramesh');
    expect(msg).toContain('₹2,000');
    expect(msg).toContain('बकाया');
  });

  it('generates balance summary', () => {
    const summary = generateBalanceSummary({
      name: 'Suresh', totalCredit: 5000, totalRepaid: 2000, balance: 3000,
    });
    expect(summary).toContain('Suresh');
    expect(summary).toContain('₹5,000');
    expect(summary).toContain('₹3,000');
  });
});
