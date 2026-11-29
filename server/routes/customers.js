/* Contains: Express Router for customer contacts.
   Provides: GET /api/customers, POST /api/customers to manage phone numbers and names. */

import { Router } from 'express';
import { dbAll, dbRun, dbGet } from '../db/database.js';

export const customerRouter = Router();

// GET all customers
customerRouter.get('/', async (req, res) => {
  try {
    const customers = await dbAll('SELECT * FROM customers ORDER BY name ASC');
    res.json({ success: true, customers });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST add or update customer
customerRouter.post('/', async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    if (!name) return res.status(400).json({ success: false, error: 'Name is required' });

    const now = Date.now();
    const existing = await dbGet('SELECT id FROM customers WHERE name = ? COLLATE NOCASE', [name.trim()]);

    if (existing) {
      await dbRun(
        'UPDATE customers SET phone = COALESCE(?, phone), address = COALESCE(?, address), updated_at = ? WHERE id = ?',
        [phone || null, address || null, now, existing.id]
      );
      res.json({ success: true, id: existing.id, updated: true });
    } else {
      const id = `cust_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      await dbRun(
        'INSERT INTO customers (id, name, phone, address, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
        [id, name.trim(), phone || null, address || null, now, now]
      );
      res.json({ success: true, id, created: true });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});
