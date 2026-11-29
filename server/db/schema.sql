-- Production SQLite / PostgreSQL Schema for VyaparVoice
-- Designed for high concurrency, fast lookups, and auditability

CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL COLLATE NOCASE,
  phone TEXT,
  address TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name);
CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);

CREATE TABLE IF NOT EXISTS ledger_entries (
  id TEXT PRIMARY KEY,
  customer_id TEXT,
  customer_name TEXT NOT NULL COLLATE NOCASE,
  type TEXT NOT NULL CHECK(type IN ('CREDIT', 'REPAYMENT')),
  amount REAL NOT NULL,
  item TEXT,
  note TEXT,
  timestamp INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_ledger_customer_name ON ledger_entries(customer_name);
CREATE INDEX IF NOT EXISTS idx_ledger_timestamp ON ledger_entries(timestamp);

CREATE TABLE IF NOT EXISTS reminders (
  id TEXT PRIMARY KEY,
  description TEXT NOT NULL,
  customer_id TEXT,
  customer_name TEXT,
  fire_at INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK(status IN ('PENDING', 'FIRED', 'DISMISSED')),
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_reminders_status_fire_at ON reminders(status, fire_at);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name_hindi TEXT,
  rate REAL NOT NULL,
  unit TEXT NOT NULL DEFAULT 'unit',
  stock REAL NOT NULL DEFAULT 0,
  low_stock_threshold REAL NOT NULL DEFAULT 5,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);

CREATE TABLE IF NOT EXISTS voice_logs (
  id TEXT PRIMARY KEY,
  raw_transcript TEXT NOT NULL,
  detected_intent TEXT NOT NULL,
  confidence REAL NOT NULL,
  entities_json TEXT,
  parse_time_ms INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_voice_logs_created_at ON voice_logs(created_at);
