/* Contains: SQLite Database driver with WAL mode and query helpers.
   Provides: Initializes tables from schema.sql, executes transactions,
   and exports async dbQuery, dbRun, and dbGet utility functions. */

import sqlite3 from 'sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Database file path - allows persistent volume on Render via DB_PATH env var
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'vyaparvoice.db');

export const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('[DB] Connection error:', err.message);
  } else {
    console.log(`[DB] Connected to SQLite database at: ${DB_PATH}`);
  }
});

// Enable WAL mode (Write-Ahead Logging) for production concurrency
db.run('PRAGMA journal_mode = WAL;');
db.run('PRAGMA foreign_keys = ON;');

/**
 * Execute an SQL query returning all matching rows.
 */
export function dbAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

/**
 * Execute an SQL query returning the first matching row.
 */
export function dbGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

/**
 * Execute an INSERT, UPDATE, or DELETE SQL statement.
 */
export function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

/**
 * Initialize schema tables.
 */
export async function initDb() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');

  // Split and execute statements
  const statements = schemaSql
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  for (const statement of statements) {
    await dbRun(statement);
  }
  console.log('[DB] Schema initialized successfully.');
}
