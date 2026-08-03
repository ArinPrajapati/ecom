import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { db, migrate, type DbCar } from './db.js';
import { internalPaymentProvider } from './paymentProvider.js';

migrate();

const app = express();
const port = Number(process.env.PORT || 8787);

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '64kb' }));

const money = (cents: number) => ({ cents, dollars: cents / 100, display: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(cents / 100) });

function toCar(row: DbCar) {
  const parsedImages = JSON.parse(row.image_urls_json || '[]') as string[];
  const imageUrls = parsedImages.length > 0 ? parsedImages : [row.image_url];

  return {
    id: row.id,
    slug: row.slug,
    make: row.make,
    model: row.model,
    year: row.year,
    trim: row.trim,
    bodyType: row.body_type,
    drivetrain: row.drivetrain,
    mileage: row.mileage,
    price: money(row.price_cents),
    stock: row.stock,
    imageUrl: row.image_url,
    imageUrls,
    description: row.description,
    specs: JSON.parse(row.specs_json) as Record<string, string>
  };
}

const itemSchema = z.object({ carId: z.number().int().positive(), quantity: z.number().int().min(1).max(20) });
const quoteSchema = z.object({ items: z.array(itemSchema).min(1).max(20) });
const orderSchema = z.object({
  customer: z.object({
    name: z.string().min(2).max(80),
    email: z.string().email().max(120),
    phone: z.string().min(6).max(40)
  }),
  items: z.array(itemSchema).min(1).max(20),
  payment: z.object({ testToken: z.string().max(40).optional() }).optional()
});

type QuoteLine = { car: DbCar; quantity: number; lineTotalCents: number };

function toFtsQuery(input: string) {
  return input
    .toLowerCase()
    .match(/[a-z0-9]+/g)
    ?.slice(0, 8)
    .map((token) => `${token}*`)
    .join(' AND ') || '';
}

function calculateQuote(items: Array<{ carId: number; quantity: number }>) {
  const merged = new Map<number, number>();
  for (const item of items) merged.set(item.carId, (merged.get(item.carId) || 0) + item.quantity);
  const lines: QuoteLine[] = [];
  let subtotalCents = 0;
  for (const [carId, quantity] of merged) {
    const car = db.prepare('SELECT * FROM cars WHERE id = ?').get(carId) as DbCar | undefined;
    if (!car) {
      const err = new Error(`Car ${carId} was not found`);
      (err as any).status = 404;
      throw err;
    }
    if (quantity > car.stock) {
      const err = new Error(`${car.year} ${car.make} ${car.model} has only ${car.stock} available`);
      (err as any).status = 409;
      throw err;
    }
    const lineTotalCents = car.price_cents * quantity;
    subtotalCents += lineTotalCents;
    lines.push({ car, quantity, lineTotalCents });
  }
  return { lines, subtotalCents, totalCents: subtotalCents };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'campfire-ecom-api', paymentProvider: internalPaymentProvider.name });
});

app.get('/api/cars', (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    const make = String(req.query.make || '').trim();
    const bodyType = String(req.query.bodyType || '').trim();
    const drivetrain = String(req.query.drivetrain || '').trim();
    const stock = String(req.query.stock || '').trim();
    const limit = Math.min(Math.max(Number(req.query.limit || 24), 1), 60);
    const offset = Math.max(Number(req.query.offset || 0), 0);

    const where: string[] = [];
    const params: Record<string, unknown> = { limit, offset };
    if (make) { where.push('cars.make = @make'); params.make = make; }
    if (bodyType) { where.push('cars.body_type = @bodyType'); params.bodyType = bodyType; }
    if (drivetrain) { where.push('cars.drivetrain = @drivetrain'); params.drivetrain = drivetrain; }
    if (stock === 'in') where.push('stock > 0');
    if (stock === 'low') where.push('stock BETWEEN 1 AND 12');
    if (stock === 'out') where.push('stock = 0');

    let rows: DbCar[];
    const ftsQuery = toFtsQuery(q);
    if (ftsQuery) {
      params.q = ftsQuery;
      const filter = where.length ? `AND ${where.join(' AND ')}` : '';
      rows = db.prepare(`
        SELECT cars.* FROM cars_fts
        JOIN cars ON cars_fts.rowid = cars.id
        WHERE cars_fts MATCH @q ${filter}
        ORDER BY rank
        LIMIT @limit OFFSET @offset
      `).all(params) as DbCar[];
    } else {
      const filter = where.length ? `WHERE ${where.join(' AND ').replaceAll('cars.', '')}` : '';
      rows = db.prepare(`SELECT * FROM cars ${filter} ORDER BY year DESC, price_cents DESC LIMIT @limit OFFSET @offset`).all(params) as DbCar[];
    }

    const facets = {
      makes: db.prepare('SELECT DISTINCT make FROM cars ORDER BY make').all(),
      bodyTypes: db.prepare('SELECT DISTINCT body_type as bodyType FROM cars ORDER BY body_type').all(),
      drivetrains: db.prepare('SELECT DISTINCT drivetrain FROM cars ORDER BY drivetrain').all()
    };

    res.json({ cars: rows.map(toCar), facets, page: { limit, offset, count: rows.length } });
  } catch (error) { next(error); }
});

app.get('/api/cars/:slug', (req, res, next) => {
  try {
    const row = db.prepare('SELECT * FROM cars WHERE slug = ?').get(req.params.slug) as DbCar | undefined;
    if (!row) return res.status(404).json({ error: 'not_found', message: 'Car not found' });
    res.json({ car: toCar(row) });
  } catch (error) { next(error); }
});

app.post('/api/cart/quote', (req, res, next) => {
  try {
    const body = quoteSchema.parse(req.body);
    const quote = calculateQuote(body.items);
    res.json({
      lines: quote.lines.map((line) => ({ car: toCar(line.car), quantity: line.quantity, lineTotal: money(line.lineTotalCents) })),
      subtotal: money(quote.subtotalCents),
      total: money(quote.totalCents)
    });
  } catch (error) { next(error); }
});

app.post('/api/orders', (req, res, next) => {
  try {
    const body = orderSchema.parse(req.body);
    const idempotencyKey = String(req.header('Idempotency-Key') || '').trim() || null;

    if (idempotencyKey) {
      const existing = db.prepare('SELECT id, status, total_cents FROM orders WHERE idempotency_key = ?').get(idempotencyKey) as any;
      if (existing) return res.status(200).json({ orderId: existing.id, status: existing.status, total: money(existing.total_cents), idempotent: true });
    }

    const createOrder = db.transaction(() => {
      const quote = calculateQuote(body.items);
      const orderId = randomUUID();
      db.prepare(`
        INSERT INTO orders (id, idempotency_key, customer_name, customer_email, customer_phone, status, subtotal_cents, total_cents)
        VALUES (?, ?, ?, ?, ?, 'pending_payment', ?, ?)
      `).run(orderId, idempotencyKey, body.customer.name, body.customer.email, body.customer.phone, quote.subtotalCents, quote.totalCents);

      for (const line of quote.lines) {
        const updated = db.prepare('UPDATE cars SET stock = stock - ? WHERE id = ? AND stock >= ?').run(line.quantity, line.car.id, line.quantity);
        if (updated.changes !== 1) {
          const err = new Error(`${line.car.make} ${line.car.model} sold out before checkout completed`);
          (err as any).status = 409;
          throw err;
        }
        db.prepare(`
          INSERT INTO order_items (order_id, car_id, quantity, unit_price_cents, line_total_cents)
          VALUES (?, ?, ?, ?, ?)
        `).run(orderId, line.car.id, line.quantity, line.car.price_cents, line.lineTotalCents);
      }

      const payment = internalPaymentProvider.charge(db, {
        orderId,
        amountCents: quote.totalCents,
        testToken: body.payment?.testToken
      });

      if (payment.status === 'failed') {
        for (const line of quote.lines) {
          db.prepare('UPDATE cars SET stock = stock + ? WHERE id = ?').run(line.quantity, line.car.id);
        }
        db.prepare("UPDATE orders SET status = 'payment_failed' WHERE id = ?").run(orderId);
        return { orderId, status: 'payment_failed', totalCents: quote.totalCents, payment };
      }

      db.prepare("UPDATE orders SET status = 'paid' WHERE id = ?").run(orderId);
      return { orderId, status: 'paid', totalCents: quote.totalCents, payment };
    });

    const result = createOrder();
    const status = result.status === 'paid' ? 201 : 402;
    res.status(status).json({
      orderId: result.orderId,
      status: result.status,
      total: money(result.totalCents),
      payment: result.payment,
      message: result.status === 'paid' ? 'Order confirmed' : `Payment failed: ${result.payment.failureCode}`
    });
  } catch (error) { next(error); }
});

app.get('/api/orders/:id', (req, res, next) => {
  try {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id) as any;
    if (!order) return res.status(404).json({ error: 'not_found', message: 'Order not found' });
    const items = db.prepare(`
      SELECT order_items.*, cars.slug, cars.make, cars.model, cars.year, cars.image_url
      FROM order_items JOIN cars ON cars.id = order_items.car_id
      WHERE order_id = ?
    `).all(req.params.id);
    const payments = db.prepare('SELECT * FROM payments WHERE order_id = ? ORDER BY created_at DESC').all(req.params.id);
    res.json({ order, items, payments });
  } catch (error) { next(error); }
});

const clientDist = path.resolve(process.cwd(), 'dist/client');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err instanceof z.ZodError) {
    return res.status(400).json({ error: 'invalid_request', message: 'Request validation failed', details: err.flatten() });
  }
  const status = err.status || 500;
  res.status(status).json({ error: status >= 500 ? 'server_error' : 'request_failed', message: err.message || 'Unexpected server error' });
});

app.listen(port, () => {
  console.log(`Campfire Ecom API running on http://localhost:${port}`);
});
