/* Contains: Express Router for product inventory and rate lookups.
   Provides: GET /api/products, GET /api/products/search?q=..., and POST /api/products. */

import { Router } from 'express';
import { dbAll, dbRun, dbGet } from '../db/database.js';

export const productRouter = Router();

// GET all products
productRouter.get('/', async (req, res) => {
  try {
    const products = await dbAll('SELECT * FROM products ORDER BY name ASC');
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET search product
productRouter.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json({ success: true, product: null });

    const query = q.trim();
    const product = await dbGet(
      `SELECT * FROM products 
       WHERE name LIKE ? OR name_hindi LIKE ? 
       LIMIT 1`,
      [`%${query}%`, `%${query}%`]
    );

    res.json({ success: true, product: product || null });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST add or update product
productRouter.post('/', async (req, res) => {
  try {
    const { name, nameHindi, rate, unit, stock, lowStockThreshold } = req.body;
    if (!name || rate === undefined) {
      return res.status(400).json({ success: false, error: 'Name and rate are required' });
    }

    const now = Date.now();
    const existing = await dbGet('SELECT id FROM products WHERE name = ? COLLATE NOCASE', [name.trim()]);

    if (existing) {
      await dbRun(
        `UPDATE products SET 
          name_hindi = COALESCE(?, name_hindi),
          rate = ?,
          unit = COALESCE(?, unit),
          stock = COALESCE(?, stock),
          low_stock_threshold = COALESCE(?, low_stock_threshold),
          updated_at = ?
         WHERE id = ?`,
        [nameHindi || null, Number(rate), unit || 'unit', stock !== undefined ? Number(stock) : 0, lowStockThreshold || 5, now, existing.id]
      );
      res.json({ success: true, id: existing.id, updated: true });
    } else {
      const id = `prod_${Date.now()}`;
      await dbRun(
        `INSERT INTO products (id, name, name_hindi, rate, unit, stock, low_stock_threshold, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, name.trim(), nameHindi || null, Number(rate), unit || 'unit', Number(stock) || 0, Number(lowStockThreshold) || 5, now, now]
      );
      res.json({ success: true, id, created: true });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});
