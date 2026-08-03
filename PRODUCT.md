# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Solid + Vite frontend, Node.js + Express backend, SQLite database. This stack was chosen by the user for the first version so later experiments can document the reason for any change.

## Users

Primary users are builders and reviewers studying practical ecommerce system behavior through a real working storefront. The shopper experience must still feel credible: browsing cars, adding to cart, checking out, and seeing an order confirmation.

## Product Purpose

The product is a car ecommerce lab. It starts as a beautiful, working online car storefront, then becomes a showcase for production-grade commerce experiments such as stock race conditions, huge catalog search, regional pricing, checkout reliability, and observability.

## Positioning

Unlike a generic demo shop, the storefront is designed to expose and document real system behavior. The car category is intentional because make, model, year, trim, drivetrain, condition, mileage, dealer, and specs can credibly scale into millions of searchable listings.

## Operating Context

V1 sells cars only. It must support browsing, searching, product detail, cart, checkout, internal test payment, stock updates, and order confirmation. V1 intentionally has no region support so the later dynamic-pricing experiment has a clear baseline.

## Capabilities and Constraints

- V1 is not a dummy visual prototype; it needs real backend APIs and SQLite persistence.
- V1 includes an internal payment provider so checkout does not halt on real payment integration.
- The internal payment provider never handles real card data or real money.
- V1 should use basic safe stock handling during checkout.
- Future stack changes must be documented with reasons.

## Brand Commitments

Working project identity: Campfire Ecom Lab. Storefront concept may use a premium automotive marketplace name, but no permanent external brand assets are confirmed.

## Evidence on Hand

Planning files: `plan.md` and `EXPERIMENTS.md`. No real car inventory, logo, customer proof, benchmarks, or commercial claims are available; future work must not fabricate them as real.

## Product Principles

- Build real flows before testing scale claims.
- Prefer simple architecture until a measured experiment proves it is insufficient.
- Make future production experiments visible and understandable in the product.
- Keep checkout complete without introducing real payment complexity too early.
- Document every meaningful architecture change.

## Accessibility & Inclusion

The web app should remain keyboard-usable, responsive, and readable with reduced-motion support for cinematic effects.
