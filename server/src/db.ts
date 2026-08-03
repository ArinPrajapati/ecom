import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.resolve(process.cwd(), 'data');
fs.mkdirSync(dataDir, { recursive: true });

export const db = new Database(path.join(dataDir, 'ecom.sqlite'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.pragma('busy_timeout = 5000');

export function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS cars (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      make TEXT NOT NULL,
      model TEXT NOT NULL,
      year INTEGER NOT NULL,
      trim TEXT NOT NULL,
      body_type TEXT NOT NULL,
      drivetrain TEXT NOT NULL,
      mileage INTEGER NOT NULL DEFAULT 0,
      price_cents INTEGER NOT NULL CHECK(price_cents >= 0),
      stock INTEGER NOT NULL CHECK(stock >= 0),
      image_url TEXT NOT NULL,
      image_urls_json TEXT NOT NULL DEFAULT '[]',
      description TEXT NOT NULL,
      specs_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_cars_make ON cars(make);
    CREATE INDEX IF NOT EXISTS idx_cars_model ON cars(model);
    CREATE INDEX IF NOT EXISTS idx_cars_year ON cars(year);
    CREATE INDEX IF NOT EXISTS idx_cars_body_type ON cars(body_type);
    CREATE INDEX IF NOT EXISTS idx_cars_drivetrain ON cars(drivetrain);
    CREATE INDEX IF NOT EXISTS idx_cars_price ON cars(price_cents);
    CREATE INDEX IF NOT EXISTS idx_cars_stock ON cars(stock);

    CREATE VIRTUAL TABLE IF NOT EXISTS cars_fts USING fts5(
      slug UNINDEXED,
      make,
      model,
      trim,
      body_type,
      drivetrain,
      description
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      idempotency_key TEXT UNIQUE,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('pending_payment','paid','payment_failed','cancelled')),
      subtotal_cents INTEGER NOT NULL,
      total_cents INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      car_id INTEGER NOT NULL REFERENCES cars(id),
      quantity INTEGER NOT NULL CHECK(quantity > 0),
      unit_price_cents INTEGER NOT NULL,
      line_total_cents INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      provider TEXT NOT NULL,
      provider_reference TEXT NOT NULL UNIQUE,
      amount_cents INTEGER NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('authorized','captured','failed','refunded')),
      failure_code TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const carColumns = db.prepare('PRAGMA table_info(cars)').all() as Array<{ name: string }>;
  if (!carColumns.some((column) => column.name === 'image_urls_json')) {
    db.exec("ALTER TABLE cars ADD COLUMN image_urls_json TEXT NOT NULL DEFAULT '[]'");
  }
}

export type DbCar = {
  id: number;
  slug: string;
  make: string;
  model: string;
  year: number;
  trim: string;
  body_type: string;
  drivetrain: string;
  mileage: number;
  price_cents: number;
  stock: number;
  image_url: string;
  image_urls_json: string;
  description: string;
  specs_json: string;
};
