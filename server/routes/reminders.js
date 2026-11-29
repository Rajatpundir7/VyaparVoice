/* Contains: Express Router for reminders and alarms.
   Provides: GET /api/reminders, POST /api/reminders, PATCH /api/reminders/:id/dismiss. */

import { Router } from 'express';
import { dbAll, dbRun } from '../db/database.js';

export const reminderRouter = Router();

// GET all reminders
reminderRouter.get('/', async (req, res) => {
  try {
    const reminders = await dbAll('SELECT * FROM reminders ORDER BY fire_at ASC');
    res.json({ success: true, reminders });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST create reminder
reminderRouter.post('/', async (req, res) => {
  try {
    const { description, fireAt, customerName } = req.body;
    if (!description || !fireAt) {
      return res.status(400).json({ success: false, error: 'Description and fireAt are required' });
    }

    const id = `rem_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const now = Date.now();

    await dbRun(
      `INSERT INTO reminders (id, description, customer_name, fire_at, status, created_at)
       VALUES (?, ?, ?, ?, 'PENDING', ?)`,
      [id, description.trim(), customerName || null, Number(fireAt), now]
    );

    res.json({
      success: true,
      reminder: { id, description, fireAt: Number(fireAt), customerName, status: 'PENDING' },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PATCH dismiss reminder
reminderRouter.patch('/:id/dismiss', async (req, res) => {
  try {
    const { id } = req.params;
    await dbRun("UPDATE reminders SET status = 'DISMISSED' WHERE id = ?", [id]);
    res.json({ success: true, id, status: 'DISMISSED' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});
