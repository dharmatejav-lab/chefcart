# ChefCart

Online kitchen-appliance store where shoppers compare **specs and warranty**, not just price.
Built for Masai AI Residency, Evaluation 1, from an empty folder with Claude Code.

- **Live:** https://chefcart-sable.vercel.app
- **Repo:** https://github.com/dharmatejav-lab/chefcart

## Stack
| Layer | Choice |
| --- | --- |
| App | Next.js 16 (App Router, TypeScript) |
| Styling | Tailwind CSS v4 only. shadcn/ui was not used; every component is hand-built from the DESIGN.md tokens |
| Backend | Next.js server actions and server components (no separate API server) |
| Database | MongoDB (Atlas in production) via the official `mongodb` driver |
| Auth | Email + password (bcrypt hashed), signed JWT in an httpOnly cookie, role stored in the database |
| Hosting | Vercel (app), MongoDB Atlas (database) |

> Deviation from CLAUDE.md: the original plan had a separate FastAPI backend on Render. It was merged into Next.js so the whole app deploys on Vercel. The data model and rules are unchanged.

## Folder map
There is one app at the repo root. There are no `frontend/` or `backend/` folders.
```
chefcart/
├── README.md, PRD.md, PLAN.md, CLAUDE.md, DESIGN.md   project docs
├── PHOTO-PROMPTS.md                                    prompts used to generate the product photos
├── package.json, next.config.ts, vercel.json, ...      Next.js and Vercel config
├── .env.example                                        names of the environment variables (no values)
├── public/
│   ├── products/                                       31 product photos, one per appliance
│   └── img/                                            placeholder drawings (fallback for admin-added products)
├── scripts/
│   ├── seed.mjs                                        seeds 31 appliances and the demo accounts
│   ├── build-images.mjs                                resizes and maps the generated photos
│   └── make-images.mjs                                 builds the placeholder drawings
└── src/
    ├── app/
    │   ├── actions.ts                                  server actions: auth, cart, checkout, reviews, admin
    │   ├── page.tsx                                    home, listing, search and filters
    │   ├── products/[id]/  compare/  cart/  checkout/  orders/
    │   ├── login/  signup/  add/[id]/  forbidden/
    │   └── admin/  (products, products/new, products/[id], orders)
    ├── components/                                     Header, ProductCard, Compare, SubmitButton, ...
    └── lib/                                            db, auth, cart, products, format
```

## Features
Mandatory: signup/login, product list from the database, search + type/brand/price filters + sort, product page, per-user cart in the database, fake-payment checkout, order history with a **warranty end date per item**, admin add/edit products and orders list, compare up to 3, 31 appliances across 6 types.

Beyond the minimum:
- Server-checked roles: shoppers and guests are refused at every admin page and admin action.
- Extended warranty (+1 year, ₹299 per unit): warranty end date moves by 12 months.
- "Use my location" fills city and PIN in the checkout address.
- Buyer-only reviews (1–5 stars + text) with average and count.
- Compare highlights best price and longest warranty.
- "Warranty Vault" order history with violet warranty dates.

## Database (MongoDB collections)
- `users`: name, unique email, password hash, role.
- `products`: name, type, brand, wattage, capacity, warranty months, price, image, stock, description.
- `cart_items`: one row per user + product (unique), quantity, extended warranty flag.
- `orders`: user, address, total, status, and embedded items (name, quantity, price paid, warranty end date).
- `reviews`: one per user + product, rating, text.

What changes when:
- **Add to cart** → `cart_items` row inserted or its quantity raised.
- **Place order** → in one transaction: `products.stock` decreases, an `orders` document is inserted, that user's `cart_items` are deleted. If any item lacks stock, nothing changes.
- **Admin adds a product** → a new `products` row, instantly visible in the store.
- **Review submitted** → `reviews` row upserted, only if the user has an order containing that product.

Prices, totals and warranty dates are always computed on the server.

## Run locally
```bash
npm install
cp .env.example .env.local   # fill in MONGODB_URI, AUTH_SECRET, seed passwords
npm run seed                 # 31 products + demo admin and shopper accounts
npm run dev
```
Demo accounts: `admin@chefcart.demo` and `shopper@chefcart.demo`. Their passwords are the `SEED_*_PASSWORD` values you set in `.env.local`.

## Tests (manual, run on the app against Atlas)
| # | Check | Result |
| --- | --- | --- |
| 1 | Compare three air fryers side by side, best price highlighted | Pass |
| 2 | Place an order, see the warranty end date in order history (24 mo + 12 extended = 13 Dec 2029) | Pass |
| 3 | Stock drops after an order (9 → 8) | Pass |
| 4 | Admin adds an appliance and it appears in the store | Pass |
| 5 | Cart is cleared after checkout | Pass |
| 6 | Shopper opening `/admin/products` is refused with a 403 page | Pass |
| 7 | Guest opening `/cart`, `/checkout` or `/admin` is redirected to login | Pass |
| 8 | Checkout with an empty cart is blocked (page and server action) | Pass |
| 9 | Extended warranty adds ₹299 and moves the end date by 12 months | Pass |
| 10 | Live URL opens publicly and lists the catalogue | Pass |

## Design
Pop Kitchen with a calm checkout. Tokens and rules are in [DESIGN.md](DESIGN.md). Fonts: Plus Jakarta Sans, Rubik, Source Code Pro.

## Session logs
I built ChefCart with Claude Code from PLAN.md and CLAUDE.md in this repo. The session log is [logs/session-01-chefcart-build.md](logs/session-01-chefcart-build.md). It covers the build from 13 Dec 2026 through the audit and documentation work on 16 Dec 2026. It is not an official /export: /export was unavailable in this app, so on 16 Dec 2026 I converted the real Claude Code session transcript to markdown. The file header says the same, and that private reasoning and images are omitted and long tool outputs are cut. Secret values (database credentials, demo passwords, Vercel codes, the Atlas cluster host and project ID) and personal identifiers (two email addresses and a dummy phone number) are redacted and marked [REDACTED], [EMAIL REDACTED] and [PHONE REDACTED]. Prompts, decisions, tool names, timestamps and code structure are unchanged. PLAN.md was written before prompting and CLAUDE.md holds the rules given to Claude Code. The stack-change notes dated 16 Dec 2026 in PLAN.md and CLAUDE.md record where the built app differs from the original plan: one Next.js app with MongoDB Atlas on Vercel, no FastAPI, no Render, no frontend/ and backend/ folders, and shadcn/ui not used.

## Project docs
[PRD.md](PRD.md) · [PLAN.md](PLAN.md) · [CLAUDE.md](CLAUDE.md)
