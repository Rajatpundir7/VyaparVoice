/* Contains: Express Router for ledger operations.
   Provides: GET /api/ledger, POST /api/ledger/credit, POST /api/ledger/repay,
   and customer-specific balance computations from the SQLite database. */

import { Router } from 'express';
import { dbAll, dbRun, dbGet } from '../db/database.js';

export const ledgerRouter = Router();

// GET all customer balances computed from DB
ledgerRouter.get('/', async (req, res) => {
  try {
    const { customer } = req.query;

    let query = `
      SELECT 
        customer_name as name,
        SUM(CASE WHEN type = 'CREDIT' THEN amount ELSE 0 END) as totalCredit,
        SUM(CASE WHEN type = 'REPAYMENT' THEN amount ELSE 0 END) as totalRepaid,
        MAX(timestamp) as lastActivity
      FROM ledger_entries
    `;
    const params = [];

    if (customer) {
      query += ` WHERE customer_name LIKE ?`;
      params.push(`%${customer}%`);
    }

    query += ` GROUP BY customer_name ORDER BY lastActivity DESC`;

    const rows = await dbAll(query, params);

    const balances = rows.map((r) => ({
      name: r.name,
      totalCredit: r.totalCredit || 0,
      totalRepaid: r.totalRepaid || 0,
      balance: (r.totalCredit || 0) - (r.totalRepaid || 0),
      lastActivity: r.lastActivity,
    }));

    // Attach last 5 entries per customer
    for (const b of balances) {
      b.entries = await dbAll(
        `SELECT id, type, amount, item, note, timestamp 
         FROM ledger_entries 
         WHERE customer_name = ? 
         ORDER BY timestamp DESC LIMIT 10`,
        [b.name]
      );
    }

    res.json({ success: true, balances });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST Add credit entry
ledgerRouter.post('/credit', async (req, res) => {
  try {
    const { customer, amount, item, note } = req.body;
    if (!customer || !amount) {
      return res.status(400).json({ success: false, error: 'Customer name and amount required' });
    }

    const id = `led_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const now = Date.now();

    // Ensure customer exists or auto-create in customers table
    let cust = await dbGet('SELECT id FROM customers WHERE name = ? COLLATE NOCASE', [customer.trim()]);
    let customerId = cust?.id;
    if (!customerId) {
      customerId = `cust_${Date.now()}`;
      await dbRun(
        'INSERT INTO customers (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)',
        [customerId, customer.trim(), now, now]
      );
    }

    await dbRun(
      `INSERT INTO ledger_entries (id, customer_id, customer_name, type, amount, item, note, timestamp, created_at)
       VALUES (?, ?, ?, 'CREDIT', ?, ?, ?, ?, ?)`,
      [id, customerId, customer.trim(), Math.abs(Number(amount)), item || null, note || null, now, now]
    );

    // Compute updated balance
    const totals = await dbGet(
      `SELECT 
        SUM(CASE WHEN type = 'CREDIT' THEN amount ELSE 0 END) as credit,
        SUM(CASE WHEN type = 'REPAYMENT' THEN amount ELSE 0 END) as repay
       FROM ledger_entries WHERE customer_name = ? COLLATE NOCASE`,
      [customer.trim()]
    );

    const balance = (totals?.credit || 0) - (totals?.repay || 0);

    res.json({
      success: true,
      entry: { id, customer: customer.trim(), type: 'CREDIT', amount: Number(amount), item },
      balance,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST Add repayment entry
ledgerRouter.post('/repay', async (req, res) => {
  try {
    const { customer, amount, note } = req.body;
    if (!customer || !amount) {
      return res.status(400).json({ success: false, error: 'Customer name and amount required' });
    }

    const id = `led_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const now = Date.now();

    let cust = await dbGet('SELECT id FROM customers WHERE name = ? COLLATE NOCASE', [customer.trim()]);
    let customerId = cust?.id;
    if (!customerId) {
      customerId = `cust_${Date.now()}`;
      await dbRun(
        'INSERT INTO customers (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)',
        [customerId, customer.trim(), now, now]
      );
    }

    await dbRun(
      `INSERT INTO ledger_entries (id, customer_id, customer_name, type, amount, item, note, timestamp, created_at)
       VALUES (?, ?, ?, 'REPAYMENT', ?, NULL, ?, ?, ?)`,
      [id, customerId, customer.trim(), Math.abs(Number(amount)), note || null, now, now]
    );

    const totals = await dbGet(
      `SELECT 
        SUM(CASE WHEN type = 'CREDIT' THEN amount ELSE 0 END) as credit,
        SUM(CASE WHEN type = 'REPAYMENT' THEN amount ELSE 0 END) as repay
       FROM ledger_entries WHERE customer_name = ? COLLATE NOCASE`,
      [customer.trim()]
    );

    const balance = (totals?.credit || 0) - (totals?.repay || 0);

    res.json({
      success: true,
      entry: { id, customer: customer.trim(), type: 'REPAYMENT', amount: Number(amount) },
      balance,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});
