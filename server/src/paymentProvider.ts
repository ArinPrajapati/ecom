import { randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';

export type PaymentRequest = {
  orderId: string;
  amountCents: number;
  testToken?: string;
};

export type PaymentResult = {
  paymentId: string;
  providerReference: string;
  status: 'captured' | 'failed';
  failureCode?: string;
};

export class InternalPaymentProvider {
  readonly name = 'campfire_internal_payments';

  charge(db: Database.Database, request: PaymentRequest): PaymentResult {
    const paymentId = randomUUID();
    const providerReference = `cip_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const token = request.testToken?.trim().toLowerCase() || 'approve';
    const shouldFail = ['fail', 'failed', 'decline', 'declined', 'insufficient_funds'].includes(token);
    const status = shouldFail ? 'failed' : 'captured';
    const failureCode = shouldFail ? (token === 'insufficient_funds' ? 'insufficient_funds' : 'test_payment_declined') : undefined;

    db.prepare(`
      INSERT INTO payments (id, order_id, provider, provider_reference, amount_cents, status, failure_code)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(paymentId, request.orderId, this.name, providerReference, request.amountCents, status, failureCode ?? null);

    return { paymentId, providerReference, status, failureCode };
  }
}

export const internalPaymentProvider = new InternalPaymentProvider();
