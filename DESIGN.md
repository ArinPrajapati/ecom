# Design System

<!-- impeccable:design-schema 1 -->

## Surface

RPM Atelier storefront for Campfire Ecom Lab.

## Direction contract

A real car ecommerce lab presented as a minimal full-screen product showroom. The page refuses dense dashboard styling by using a clean white hero, massive product typography, a centered real 3D car model, sparse controls, and fullscreen vehicle detail views.

## Visual world

- **Base:** warm white product-stage background.
- **Material:** flat product photography surfaces, black hairline controls, generous whitespace, and minimal borders.
- **Accent:** green availability dot used only as semantic stock signal.
- **Texture:** no decorative grain or dark mesh. The product and typography carry the page.

## Typography

Primary CSS stack starts with `Cabinet Grotesk`, then premium sans fallbacks. Headings are oversized, uppercase, tightly tracked, and inspired by clean product launch typography.

## Components

- Fixed minimal navigation with text links, outlined action button, and circular cart count.
- Full-screen hero with product title, centered 3D model, side arrows, swatches, price, and order control.
- Product detail opens as a full-screen page-style overlay, not a small sidebar.
- Inventory cards are simple image-first tiles with restrained metadata.
- Cart remains a compact checkout drawer so payment flow stays available.

## Motion

- One WebGL product-stage moment in the hero using an actual GLB car model from `client/public/models/showroom-car.glb`, not procedural box geometry.
- GSAP-powered reveal on section entry using IntersectionObserver.
- Card hover uses transform and image scale only.
- Cart drawer and product overlay use transform and opacity.
- Reduced-motion users receive static content.

## Responsive rules

- Desktop hero is split copy/stage.
- Below tablet width, all asymmetric grids collapse to one-column or two-column layouts.
- Mobile cart becomes a bottom drawer.
- Navigation remains compact and single-row/flex-wrapped without covering the first action.

## Accessibility rules

- Keep controls keyboard focusable.
- Inputs use visible labels, not placeholder-only labels.
- Reduced motion must disable reveal and WebGL rotation.
- No real card data or real payment claims appear in the UI.
