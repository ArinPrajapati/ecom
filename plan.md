# Campfire Ecom Lab

A practical ecommerce experiment project.

## Current goal

Plan and create a real, working ecommerce website that looks great and can become a practical lab for production-grade commerce experiments.

The first version should be aesthetic, cinematic, and cool. It will sell **cars only**, from BMW to Honda. Cars are the right category because a future catalog can naturally grow into millions of searchable combinations across make, model, year, trim, drivetrain, condition, mileage, dealer, and specs.

## Planned stack

Initial stack:

- **Frontend:** Solid + Vite
- **Backend:** Node.js + Express
- **Database:** SQLite
- **Visual layer:** Three.js / 3D fibre-style ideas / GSAP where useful

This stack is intentionally simple so we can clearly understand every future production-grade change. If we later change any part of the stack, the reason must be written down.

## Phase 1: Real V1 car ecommerce app

V1 is not a dummy prototype. It should be a real working app with a beautiful storefront, backend APIs, SQLite persistence, cart, checkout, stock updates, and an internal test payment provider.

Planned storefront sections:

- Cinematic hero section
- Featured cars
- Product grid
- Search and filter UI
- Product detail preview
- Cart
- Checkout flow
- Order confirmation
- Experiment showcase section explaining what this app is testing

V1 will **not** include region support. The original app intentionally does not consider regions, currencies, regional tax, or regional pricing. That missing capability becomes the baseline for the later dynamic-pricing experiment.

## Future production experiments

This app will later be used to test real ecommerce problems in practice:

1. **Stock race condition / oversell protection**
   - Example: 100+ users try to buy the same car/item while only 96 units are in stock.
   - Goal: app should not crash and should not sell more than available stock.

2. **Large catalog search**
   - Example: search from 10M products in a few seconds.
   - Goal: compare SQLite FTS, indexing strategies, and possible future search services.

3. **Dynamic regional pricing**
   - Example: price changes based on user region, currency, tax, shipping, and business rules.
   - Goal: make pricing predictable, testable, and auditable.

4. **Checkout reliability**
   - Internal test payment provider
   - Idempotency keys
   - Retry-safe order creation
   - Clean payment failure handling

5. **Observability**
   - Logs
   - Metrics
   - Traces
   - Experiment reports

## Internal payment provider for V1

V1 includes a custom internal payment provider instead of Stripe, Razorpay, or any real payment service.

Purpose:

- Keep the checkout flow complete from cart to order confirmation
- Avoid blocking development on real payment setup
- Make payment behavior testable and controllable
- Allow later experiments around failures, retries, and idempotency

Provider behavior:

- Accepts test payment requests from the backend only
- Returns deterministic success/failure responses
- Stores payment attempts in SQLite
- Produces a fake provider reference id
- Supports simulated payment states: `authorized`, `captured`, `failed`, `refunded`
- Never handles real card data or real money

Recommended V1 checkout order:

1. Validate checkout request
2. Start database transaction
3. Check stock
4. Create pending order
5. Decrement stock
6. Call internal payment provider
7. Mark order as paid if payment succeeds
8. Roll back or mark failed cleanly if payment fails
9. Return order confirmation or clear error

## V1 implementation status

Implemented foundation:

- Solid + Vite frontend
- Express API
- SQLite database with WAL mode
- Seeded car inventory
- Search/filter inventory API with SQLite FTS5 baseline
- Cart and checkout UI
- Transaction-based order creation
- Conditional stock decrement
- Internal payment provider
- Payment failure simulation
- Order and payment persistence
- Cinematic dark automotive UI with Three.js stage and GSAP reveal motion

Known V1 follow-ups:

- Add automated API tests
- Add first load test for checkout concurrency
- Split Three.js into a lazy-loaded chunk if bundle size becomes a problem
- Add a richer order confirmation route

## Documentation rule

Every experiment must be recorded in `EXPERIMENTS.md`.

Every meaningful stack or code change should include:

- What problem caused the change
- What options were considered
- Why the selected option was chosen
- What changed in code or architecture
- How the change will be tested
- Whether the result was successful
