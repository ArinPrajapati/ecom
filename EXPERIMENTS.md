# Experiments Log

This file is the lab notebook for the ecommerce project.

The project should not only contain code. It should explain the reasoning behind every production-grade feature and every meaningful stack change.

## Experiment format

Use this template for every experiment:

```md
## EXP-000: Experiment title

Status: planned | running | complete | paused
Date started:
Date completed:

### Goal
What are we trying to prove or learn?

### Baseline
What does the app do before this experiment?

### Problem
What real production issue does this represent?

### Hypothesis
What do we expect will happen after the change?

### Implementation plan
- Step 1
- Step 2
- Step 3

### Stack / code changes
What changed, and why was that change needed?

### Test method
How will we test this practically?

### Result
What happened? Include numbers, logs, screenshots, failures, or notes.

### Decision
Keep, improve, rollback, or revisit.
```

---

## EXP-001: Prevent overselling under concurrent checkout

Status: planned

### Goal
Make sure the ecommerce app does not crash or oversell when 100+ users try to buy the same item but stock only has 96 units.

### Baseline
Phase 1 will only have a simple ecommerce storefront. It may show stock, but it will not yet prove safe concurrent checkout.

### Problem
In real ecommerce systems, many users can attempt to buy the same item at the same time. If stock updates are not atomic, the app can sell more units than actually exist.

### Initial implementation ideas
- Add orders table
- Add payments table
- Add inventory table or inventory ledger
- Use database transactions
- Use conditional stock decrement
- Add idempotency keys
- Include the internal payment provider in the checkout flow
- Add a load test that sends 100+ checkout requests at once

### Success target
If stock is 96 and 100+ users attempt checkout:

- Exactly 96 purchases should succeed
- Extra users should get a clean sold-out response
- The app should not crash
- Inventory should never go below 0

---

## EXP-002: Search 10M products in a few seconds

Status: planned

### Goal
Test how to search a very large product catalog quickly.

### Baseline
Phase 1 will likely use a small SQLite-backed product list.

### Problem
Simple SQL queries may work for a small catalog but can become slow when product count reaches millions.

### Initial implementation ideas
- Start with SQLite indexes
- Test SQLite FTS5
- Generate synthetic product data
- Measure query latency
- Compare search strategies before changing stack

### Success target
Search should feel fast to the user and return useful results within a few seconds, ideally much faster.

---

## EXP-003: Dynamic pricing by region

Status: planned

### Goal
Make pricing work based on user region.

### Baseline
V1 intentionally has no region support. It uses one global price and does not consider country, currency, tax, shipping region, import rules, or regional business rules.

### Problem
Real ecommerce pricing changes by country, currency, tax, shipping, availability, and business rules.

### Initial implementation ideas
- Add region table
- Add currency rules
- Add tax estimates
- Add price calculation endpoint
- Add tests for known regions and unknown fallback region
- Record why the original single-price model was not enough

### Success target
The same product can show different final prices for different regions in a predictable and testable way.

---

## EXP-004: Internal payment provider baseline

Status: complete
Date started: 2026-08-03
Date completed: 2026-08-03

### Goal
Create a custom internal payment provider so checkout does not halt because we do not have a real payment integration.

### Baseline
V1 needs a complete checkout path, but using a real provider would add accounts, credentials, webhooks, compliance concerns, and external failure modes too early.

### Problem
A commerce app cannot honestly test order flow if payment is skipped completely. At the same time, real payment integration is not the learning goal for V1.

### Implementation
- Added `payments` table
- Added internal payment provider module in the backend
- Supports captured and failed payment outcomes in V1
- Schema supports future states: `authorized`, `captured`, `failed`, `refunded`
- Generates fake provider reference ids
- Stores payment attempts in SQLite
- Allows deterministic failure modes using test payment tokens
- Checkout fails cleanly if internal payment fails and restores stock in the same transaction

### Success target
A user can complete checkout end-to-end using the internal test payment provider. No real card data or real money is handled.

### Result
Implemented in `server/src/paymentProvider.ts` and integrated into `POST /api/orders`. Smoke tested successful payment and declined payment flows.

### Decision
Keep as V1 baseline. Real payment provider integration is intentionally out of scope until a later experiment requires it.

---

## EXP-005: Document every stack change

Status: planned

### Goal
Make sure every change in stack or architecture has a written reason.

### Rule
If we change from Solid, Express, or SQLite to another tool, we must record:

- Why the old choice was not enough
- What alternatives were considered
- Why the new choice was selected
- What tradeoffs were accepted
- How to test whether the change helped
