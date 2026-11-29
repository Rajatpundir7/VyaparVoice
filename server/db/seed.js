/* Contains: Database seed script for initial customers and product catalog.
   Provides: Populates default kirana and agri-input retail data if tables are empty. */

import { dbAll, dbRun } from './database.js';

export const INITIAL_PRODUCTS = [
  { id: 'prod_1', name: 'DAP', name_hindi: 'डीएपी', rate: 1350, unit: 'bag', stock: 45, low_stock_threshold: 10 },
  { id: 'prod_2', name: 'Urea', name_hindi: 'यूरिया', rate: 267, unit: 'bag', stock: 120, low_stock_threshold: 20 },
  { id: 'prod_3', name: 'Cement', name_hindi: 'सीमेंट', rate: 380, unit: 'bag', stock: 30, low_stock_threshold: 5 },
  { id: 'prod_4', name: 'Sugar', name_hindi: 'चीनी', rate: 42, unit: 'kg', stock: 200, low_stock_threshold: 25 },
  { id: 'prod_5', name: 'Atta', name_hindi: 'आटा', rate: 35, unit: 'kg', stock: 150, low_stock_threshold: 20 },
  { id: 'prod_6', name: 'Rice', name_hindi: 'चावल', rate: 55, unit: 'kg', stock: 180, low_stock_threshold: 30 },
  { id: 'prod_7', name: 'Oil', name_hindi: 'तेल', rate: 160, unit: 'litre', stock: 50, low_stock_threshold: 10 },
  { id: 'prod_8', name: 'Pesticide', name_hindi: 'कीटनाशक', rate: 450, unit: 'bottle', stock: 25, low_stock_threshold: 5 },
  { id: 'prod_9', name: 'Seeds', name_hindi: 'बीज', rate: 220, unit: 'kg', stock: 60, low_stock_threshold: 10 },
  { id: 'prod_10', name: 'NPK', name_hindi: 'एनपीके', rate: 1200, unit: 'bag', stock: 35, low_stock_threshold: 8 },
];

export const INITIAL_CUSTOMERS = [
  { id: 'cust_1', name: 'Ramesh', phone: '9876543210', address: 'Village Rampur' },
  { id: 'cust_2', name: 'Suresh', phone: '9876543211', address: 'Main Market' },
  { id: 'cust_3', name: 'Mahesh', phone: '9876543212', address: 'Ward 4' },
  { id: 'cust_4', name: 'Manoj', phone: '9876543213', address: 'Station Road' },
  { id: 'cust_5', name: 'Sharma', phone: '9876543214', address: 'Shyam Nagar' },
];

export async function seedDb() {
  const existingProducts = await dbAll('SELECT COUNT(*) as count FROM products');
  if (existingProducts[0].count === 0) {
    const now = Date.now();
    for (const p of INITIAL_PRODUCTS) {
      await dbRun(
        `INSERT INTO products (id, name, name_hindi, rate, unit, stock, low_stock_threshold, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [p.id, p.name, p.name_hindi, p.rate, p.unit, p.stock, p.low_stock_threshold, now, now]
      );
    }
    console.log(`[DB] Seeded ${INITIAL_PRODUCTS.length} initial products.`);
  }

  const existingCustomers = await dbAll('SELECT COUNT(*) as count FROM customers');
  if (existingCustomers[0].count === 0) {
    const now = Date.now();
    for (const c of INITIAL_CUSTOMERS) {
      await dbRun(
        `INSERT INTO customers (id, name, phone, address, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [c.id, c.name, c.phone, c.address, now, now]
      );
    }
    console.log(`[DB] Seeded ${INITIAL_CUSTOMERS.length} initial customers.`);
  }
}
