# ChefCart — Build Plan

> **Stack change (16 Dec 2026):** built as one Next.js app with MongoDB Atlas, deployed on Vercel. No FastAPI backend, no Render, no `frontend/` and `backend/` folders. The plan below is the original, left unchanged.
Deadline Fri 18 Dec 2026 8:00pm IST. Demo Sat 19 Dec, 2:00–4:00pm window.

## Decisions before prompting
- Stack (class stack, decided 13 Dec): Next.js + TypeScript + Tailwind + shadcn/ui frontend on Vercel; FastAPI backend on Render; MongoDB local then Atlas.
- Fresh empty folder and new public GitHub repo. No DemoKart code copied.
- CLAUDE.md written first: rules, stack, table list, small verified steps, never commit secrets, explain before changing schema.
- Seed data planned: 25+ appliances, 6 types, 5 air fryers, every field plus stock.

## Steps (TODO — tick only after verified)
- [x] 1. Scaffold frontend/ and backend/, CLAUDE.md, PLAN.md, DESIGN.md, .gitignore with .env, first commit.
- [x] 2. Database collections: users, products, cart_items, orders with embedded items. Seed 25+ products.
- [x] 3. Product listing from database: cards with wattage, capacity, brand, warranty, price, stock. Search, type/brand/price filters, sort.
- [x] 4. Product detail page.
- [x] 5. Compare: select up to 3, side-by-side table. Test with three air fryers.
- [x] 6. Auth: signup, login, hashed passwords, session cookie, roles in database, server-checked admin and orders pages. Admin and shopper demo accounts.
- [x] 7. Cart in database per user: add, quantity, remove, server-recalculated totals. Extended warranty toggle ₹299 per item.
- [x] 8. Checkout: address form with Use my location, fake payment labelled demo, empty-cart blocked, stock checked, order + items in one transaction, stock decremented, cart cleared, warranty end dates computed.
- [x] 9. Order history with warranty end date per item.
- [x] 10. Admin: add/edit products with stock and image, orders list. Test: admin adds appliance, it appears in store.
- [x] 11. Stretch done: roles/private pages, extended warranty, use-my-location, reviews by buyers only with average/count. Not built: exchange discount table, AI Customers say summary, AI recipe helper.
- [ ] 12. Design pass: theme, home hero, categories, empty states, mobile check, loading and error states.
- [x] 13. Deploy; environment variables set in dashboards; live URL tested in private window end to end.
- [x] 14. README: live URL, stack, database, beyond-minimum list, 8–10 tests Pass/Fail including empty-cart checkout blocked and shopper opening admin URL refused.
- [ ] 15. Export every Claude Code session to logs/, remove keys/passwords, final push, submit form.
- [ ] 16. Demo rehearsal with timer.

## Risks
- Deployment or database connection failing late: deploy early.
- AI features needing a key: keep behind environment variable, graceful fallback message, never block core flow.
- Scope creep: mandatory eight plus acceptance checks first, stretch only in the order above.
- Secrets in logs: check every export before pushing.
