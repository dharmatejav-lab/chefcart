# ChefCart — DESIGN.md

Design direction decided 13 Dec 2026: **Option A Pop Kitchen, with clean checkout.**
Final UI is hand-built in Next.js + Tailwind from these tokens.

## Feel
Modern Gen Z kitchen store. Loud where it sells, calm where money moves.

- Home and listing: cream background, orange-to-violet gradient hero, chunky rounded cards, sticker badges for wattage / capacity / warranty, category chips, compare tick on every card.
- Product and compare: same colours, quieter surfaces. Specs easy to scan side by side; highlight best price and longest warranty.
- Cart, checkout, orders, admin: clean and calm. White surfaces, one orange action per screen, clear totals, no gradient behind forms or prices.
- Order history is the "Warranty Vault": warranty end date per item is the hero detail, in violet.

Hero line: "Cook louder. Crisp faster."

## Colour tokens
| Token | Value | Use |
| --- | --- | --- |
| background | `#FFF8F5` | Page background, warm cream |
| surface-low | `#FCF2EB` | Section bands, filter panel |
| card | `#FFFFFF` | Product, form and order cards |
| action | `#FF5A1F` | Primary buttons, active chips, hero start |
| action-deep | `#AE3200` | Pressed/hover state, small orange text |
| action-tint | `#FFEDE8` | Sticker badges, selected states |
| accent | `#8A4CFC` | Warranty and compare highlights, hero end |
| accent-deep | `#712AE2` | Violet text on light backgrounds |
| accent-tint | `#F7EDFF` | Warranty/compare badge background |
| success | `#006C51` | In stock, order placed |
| error | `#BA1A1A` | Errors, out of stock, refused actions |

No blue in the palette. Orange means "do this". Violet means "warranty / compare". Never swap them.

## Typography
- Display/headlines: Plus Jakarta Sans, weight 700–800.
- Body, labels, forms: Rubik.
- Specs, SKU, order numbers, warranty dates: Source Code Pro, weight 600.
- Prices in ₹ with Indian comma formatting, e.g. ₹12,999.

## Shape and layout
- Container 1280px, 24px page padding and gutters, 8px spacing rhythm.
- Cards 24px radius, hero 32px radius, inputs 16px radius.
- Chips, badges and buttons: full pill.
- Mobile under 768px: 16px padding, 1–2 column product grids, filters collapse above the grid, compare table scrolls horizontally with the spec column pinned.

## Screens
1. Home — gradient hero, category chips, product cards with sticker spec badges and compare tick.
2. Listing — filter panel (type, brand, price), search, sort.
3. Product detail — spec tiles plus technical table: wattage, capacity, brand, warranty on every appliance.
4. Compare — up to 3 side by side.
5. Cart — quantity steppers, remove, subtotal, extended-warranty toggle.
6. Checkout — address, payment, clear totals, one Place Order button.
7. Orders / Warranty Vault — warranty end date per item.
8. Login / signup — split panel.
9. Admin — add/edit product form with every field, including stock and image URL; orders list.

## Rules
- Real catalogue comes from seed data (25+ appliances, 6 types, at least 5 air fryers) loaded from MongoDB.
- Payment step is **fake payment, demo only**, labelled in those words on screen. No real payment branding, no real-looking card fields.
- Every price, total and warranty end date shown comes from the server. The frontend never calculates money.
- Out-of-stock items cannot be added to cart; show the state on the card.
- Empty, loading and error states get the same cream/orange treatment.
