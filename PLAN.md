# ChefCart — Build Plan
Deadline Fri 18 Dec 2026 8:00pm IST. Demo Sat 19 Dec, 2:00–4:00pm window.

## Decisions before prompting
- Stack (class stack, decided 13 Dec): Next.js + TypeScript + Tailwind + shadcn/ui frontend on Vercel; FastAPI backend on Render; MongoDB local then Atlas.
- Fresh empty folder and new public GitHub repo. No DemoKart code copied.
- CLAUDE.md written first: rules, stack, table list, small verified steps, never commit secrets, explain before changing schema.
- Seed data planned: 25+ appliances, 6 types, 5 air fryers, every field plus stock.

## Steps (TODO — tick only after verified)
- [ ] 1. Scaffold frontend/ and backend/, CLAUDE.md, PLAN.md, DESIGN.md, .gitignore with .env, first commit.
- [ ] 2. Database collections: users, products, cart_items, orders with embedded items. Seed 25+ products.
- [ ] 3. Product listing from database: cards with wattage, capacity, brand, warranty, price, stock. Search, type/brand/price filters, sort.
- [ ] 4. Product detail page.
- [ ] 5. Compare: select up to 3, side-by-side table. Test with three air fryers.
- [ ] 6. Auth: signup, login, hashed passwords, session cookie, roles in database, server-checked admin and orders pages. Admin and shopper demo accounts.
- [ ] 7. Cart in database per user: add, quantity, remove, server-recalculated totals. Extended warranty toggle ₹299 per item.
- [ ] 8. Checkout: address form with Use my location, fake payment labelled demo, empty-cart blocked, stock checked, order + items in one transaction, stock decremented, cart cleared, warranty end dates computed.
- [ ] 9. Order history with warranty end date per item.
- [ ] 10. Admin: add/edit products with stock and image, orders list. Test: admin adds appliance, it appears in store.
- [ ] 11. Stretch in order: exchange discount table + checkout declaration; reviews by buyers only with average/count; AI Customers say summary at 3+ reviews; AI recipe helper on product page.
- [ ] 12. Design pass: theme, home hero, categories, empty states, mobile check, loading and error states.
- [ ] 13. Deploy; environment variables set in dashboards; live URL tested in private window end to end.
- [ ] 14. README: live URL, stack, database, beyond-minimum list, 8–10 tests Pass/Fail including empty-cart checkout blocked and shopper opening admin URL refused.
- [ ] 15. Export every Claude Code session to logs/, remove keys/passwords, final push, submit form.
- [ ] 16. Demo rehearsal with timer.

## Risks
- Deployment or database connection failing late: deploy early.
- AI features needing a key: keep behind environment variable, graceful fallback message, never block core flow.
- Scope creep: mandatory eight plus acceptance checks first, stretch only in the order above.
- Secrets in logs: check every export before pushing.
