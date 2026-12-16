# CLAUDE.md — ChefCart

> **Stack change (16 Dec 2026):** built as one Next.js app with MongoDB Atlas, deployed on Vercel. No FastAPI backend, no Render, no `frontend/` and `backend/` folders. shadcn/ui was not used; components are hand-built with Tailwind from DESIGN.md tokens. The rules below are the original, left unchanged.
Rules and context for Claude Code. Read this, PRD.md and PLAN.md before writing code.

## Project
ChefCart: online kitchen-appliance store for Masai AI Residency Evaluation 1.
Shoppers compare specifications and warranty before buying, not price alone.
Users: Shopper and Admin. Submit Fri 18 Dec 2026 8:00pm IST. Demo Sat 19 Dec, 6 min demo + 6 min questions.
Build fresh from this empty folder. Do not copy code from other projects.

## Stack (decided, do not change without asking)
- Frontend: Next.js, TypeScript, Tailwind CSS, shadcn/ui, ESLint. Folder: frontend/. Deploy: Vercel.
- Backend: Python FastAPI. Folder: backend/. Deploy: Render, backend as root directory.
- Database: MongoDB. Local for development, MongoDB Atlas for production. Connection string only in .env / hosting env vars.
- Auth: email + password, passwords hashed, token in cookie, role stored on user (shopper/admin), admin and order pages checked on the server.
- Design: modern Gen Z storefront. Design direction: Option A Pop Kitchen with clean checkout, see DESIGN.md for tokens, screens and rules. Google Stitch was used for design exploration; final UI is hand-built in Next.js/Tailwind from DESIGN.md tokens, not pasted generated code.

## How we work
- Small verified steps, co-pilot style. One feature at a time, in PLAN.md order. Stop and show me how to verify after each step.
- Before coding a feature: state the user flow, the API contract (endpoint, request, response), and which collections change.
- Explain decisions in plain words. Define any technical term the first time.
- Ask before changing the schema, adding a dependency, or changing the stack.
- Never invent product data fields, prices or features outside PRD.md. Flag ambiguity instead of guessing silently.
- Keep a running TODO in PLAN.md, tick steps only after I verify them.

## Data model (MongoDB collections)
- users: _id, name, email unique, password_hash, role, created_at
- products: _id, name, type, brand, wattage, capacity, warranty_months, price, image_url, stock, description, created_at
- cart_items: _id, user_id, product_id, quantity, extended_warranty. Unique user+product.
- orders: _id, user_id, items[], total, status, address, created_at. Each item: product_id, name, quantity, price_at_purchase, extended_warranty, warranty_end_date.
- reviews: _id, user_id, product_id, rating, text, created_at
- exchange_discounts: _id, type, amount

Seed at least 25 appliances across 6 types: Air Fryers, Mixers & Grinders, Kettles, Toasters, Microwaves, Coffee Makers. At least 5 air fryers. Every product has wattage, capacity, brand, warranty, price, image, stock.

## Non-negotiable rules
- Prices, totals, discounts and warranty end dates are calculated on the server, never trusted from the frontend.
- Checkout: block empty cart, check stock, decrement stock, clear cart, fake payment only, clearly labelled demo.
- Warranty end date = order date + warranty_months (+12 if extended warranty, ₹299 per item).
- Compare up to 3 appliances side by side. Filters: type, brand, price, plus search.
- Admin add/edit products and see orders. Shopper opening an admin URL is refused by the server.
- Secrets only in .env and hosting dashboards. Never commit .env, keys or passwords. Check logs/ exports for secrets before pushing.
- AI features, if built: recipe helper gives 2 recipes suited to that appliance, ingredients, max 5 steps. Review summary only at 3+ reviews, 2–3 sentences, 3–4 tags, labelled AI-generated from customer reviews. AI failure must never break the page.

## Definition of done
- Acceptance: compare 3 air fryers; order shows warranty end date; stock drops after order; admin-added appliance appears in store.
- Live URL public, works in a private window. Shopper and admin demo logins ready.
- README: live URL, stack, database, beyond-minimum list, 8–10 tests Pass/Fail including empty-cart checkout blocked.
- logs/ contains every session exported, secrets removed.
