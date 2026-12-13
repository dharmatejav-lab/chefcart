# ChefCart — Product Requirements Document
Masai AI Residency, Evaluation 1. Submit Fri 18 Dec 2026, 8:00pm IST. Demo Sat 19 Dec 2026, 12 minutes: 6 demo + 6 questions.

## 1. Product
ChefCart is an online kitchen-appliance store. Shoppers compare specifications and warranty before buying, not price alone.
Users: Shopper (browse, compare, buy) and Admin (add/edit appliances, see orders).
The brief's list is the bare minimum. Design, ease of use and beyond-brief features earn top scores.

## 2. Mandatory features
1. Sign up and log in.
2. Product list loaded from a database.
3. Search AND filters by type, brand and price.
4. Individual product page.
5. Cart saved in the database for each user.
6. Checkout with fake payment. No real money.
7. Order history for the user.
8. Admin can add and edit products.

ChefCart-specific: every appliance displays wattage, capacity, brand and warranty; compare up to three side by side; each order shows the warranty end date for each item.

Acceptance checks (all must be demoable):
- Compare three air fryers side by side.
- Place an order and see the warranty end date in order history.
- Stock drops after an order is placed.
- Admin adds a new appliance and it appears in the store.

## 3. Data
- At least 25 appliances across 6 types: Air Fryers, Mixers & Grinders, Kettles, Toasters, Microwaves, Coffee Makers. Seed 5 air fryers.
- Each appliance: name, type, brand, wattage, capacity, warranty, price, image, stock.
- Prices in ₹. Warranty stored as months; warranty end date = order date + warranty months (+12 if extended warranty bought).

## 4. Frontend
Pages: Home/listing, product detail, compare, cart, checkout with address form, order history, login, signup, admin products (list/add/edit), admin orders.
- Listing: search; type, brand, price filters; sort by price/rating; card shows image, name, brand, wattage, capacity, warranty, price, stock state, Add to cart, Compare tick.
- Compare: up to 3 items, side-by-side table; highlight best price and longest warranty.
- Product page: full specs, stock, quantity, Add to cart, Buy now, reviews + AI summary if built, AI recipe helper if built.
- Cart: quantity change, remove, subtotal, extended-warranty toggle per item, exchange declaration if built.
- Checkout: address form, fake payment clearly labelled demo, order summary, place order. Empty cart checkout blocked.
- Orders: items, quantities, prices paid, warranty end date per item, status.
- Admin: product form with every field including stock and image URL; orders list.
- Live site public, no passcode, works in private window. Responsive.

## 5. Backend
Server responsibilities:
- Auth: signup/login, hashed passwords, session cookie. Shopper and admin demo logins.
- Products API: list with search/filter/sort, detail, admin create/update.
- Cart API: per-user persisted cart, add/update/remove, prices recalculated on the server.
- Checkout: validate cart not empty, check stock, create order in one transaction, decrement stock, clear cart, compute warranty end dates, fake payment only.
- Orders API: current user's orders only. Admin orders list.
- Authorisation: roles in the database; admin and order pages checked on the server.

### Collections (MongoDB)
- users: _id, name, email unique, password_hash, role (shopper/admin), created_at.
- products: _id, name, type, brand, wattage, capacity, warranty_months, price, image_url, stock, description, created_at.
- cart_items: _id, user_id, product_id, quantity, extended_warranty. Unique user+product.
- orders: _id, user_id, items[] embedded (product_id, name, quantity, price_at_purchase, extended_warranty, warranty_end_date), total, status, address, created_at.
- reviews (stretch): _id, user_id, product_id, rating 1-5, text, created_at. Buyers only.
- exchange_discounts (stretch): _id, type, amount. Admin editable.

## 6. Stretch features (build order)
a) Roles and private pages, server-checked (build with auth).
d) Extended warranty: +1 year for ₹299 per item.
b) Use my location: fills city and PIN in the address form.
e) Exchange old appliance: same-type declaration, discount from admin-editable table.
f) Reviews and AI "Customers say" summary at 3+ reviews (2–3 sentences + 3–4 tags, labelled AI-generated).
c) AI recipe helper: two recipes per appliance, ingredients, up to five steps.

## 7. Rules
- Built from an empty folder with Claude Code. No copied work.
- API keys only in environment variables, never in GitHub or logs.

## 8. Submission artefacts
Live URL; public GitHub repo; CLAUDE.md; PLAN.md; logs/ (exported sessions, secrets removed); README with live URL, stack, database, beyond-minimum list, 8–10 tests Pass/Fail incl. a wrong-use case.
