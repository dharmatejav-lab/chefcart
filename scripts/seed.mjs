// Seeds the catalogue (30 appliances, 6 types) and the two demo accounts.
// Run: npm run seed   (reads .env.local). Safe to re-run: it resets products only if the collection is empty,
// unless you pass --reset, and it always upserts the demo accounts.
import bcrypt from "bcryptjs";
import { MongoClient, ObjectId } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI missing. Run with: node --env-file=.env.local scripts/seed.mjs");
const adminPw = process.env.SEED_ADMIN_PASSWORD;
const shopperPw = process.env.SEED_SHOPPER_PASSWORD;
if (!adminPw || !shopperPw) throw new Error("SEED_ADMIN_PASSWORD and SEED_SHOPPER_PASSWORD must be set");

const img = {
  "Air Fryers": "/img/air-fryers.svg",
  "Mixers & Grinders": "/img/mixers-grinders.svg",
  Kettles: "/img/kettles.svg",
  Toasters: "/img/toasters.svg",
  Microwaves: "/img/microwaves.svg",
  "Coffee Makers": "/img/coffee-makers.svg",
};

// [name, type, brand, wattage, capacity, warrantyMonths, price, stock, description]
const rows = [
  ["AirCrisp Digital 4.2L", "Air Fryers", "Philips", 1500, "4.2 L", 24, 8999, 18, "Rapid-air tech, 7 presets and a dishwasher-safe basket."],
  ["CrispMax XL 5.5L", "Air Fryers", "Havells", 1700, "5.5 L", 24, 7499, 22, "Large family basket with a digital touch panel."],
  ["Prestige Fry Pro 3.5L", "Air Fryers", "Prestige", 1400, "3.5 L", 12, 4999, 30, "Compact air fryer for 1–2 people with a simple dial."],
  ["Bajaj Hot Air 4L", "Air Fryers", "Bajaj", 1500, "4 L", 12, 5799, 14, "Eight preset menus with a see-through window."],
  ["Inalsa Nutri Fry 6L", "Air Fryers", "Inalsa", 1800, "6 L", 24, 9499, 9, "Big 6 litre basket with a rotisserie-style rack."],
  ["Wonderchef Mini Crisp 2L", "Air Fryers", "Wonderchef", 1000, "2 L", 12, 3299, 40, "Small kitchens, big crunch. Great for solo cooks."],
  ["Preethi Zodiac MG 218", "Mixers & Grinders", "Preethi", 750, "1.5 L", 24, 9199, 16, "Three jars with a powerful motor for tough masalas."],
  ["Bajaj Rex 500W", "Mixers & Grinders", "Bajaj", 500, "1.0 L", 24, 3499, 28, "Everyday mixer grinder with three stainless jars."],
  ["Prestige Iris 750W", "Mixers & Grinders", "Prestige", 750, "1.5 L", 24, 4599, 20, "Quiet motor, overload protection and four jars."],
  ["Philips HL7756", "Mixers & Grinders", "Philips", 750, "1.5 L", 24, 5799, 12, "Turbo motor and a leak-proof jar lid."],
  ["Havells Stilus 1000W", "Mixers & Grinders", "Havells", 1000, "1.75 L", 24, 6999, 8, "Heavy-duty grinder for large batches."],
  ["Usha Mix Smart 500W", "Mixers & Grinders", "Usha", 500, "1.0 L", 12, 2999, 35, "Budget mixer with sturdy jars."],
  ["Prestige PKGSS 1.5L", "Kettles", "Prestige", 1500, "1.5 L", 12, 1099, 60, "Stainless steel body with auto cut-off."],
  ["Philips HD9350", "Kettles", "Philips", 2200, "1.7 L", 24, 1999, 33, "Fast boil with a concealed element."],
  ["Bajaj Majesty KTX 1.2L", "Kettles", "Bajaj", 1200, "1.2 L", 12, 799, 50, "Light and compact for hostel rooms."],
  ["Havells Aqua Plus 1.2L", "Kettles", "Havells", 1500, "1.2 L", 24, 1299, 26, "Double-wall body that stays cool to touch."],
  ["Borosil Glass Kettle 1.8L", "Kettles", "Borosil", 1800, "1.8 L", 12, 1899, 17, "Borosilicate glass with blue LED boil indicator."],
  ["Usha EK 3010", "Kettles", "Usha", 1500, "1.0 L", 12, 899, 4, "Entry level kettle. Limited stock."],
  ["Bajaj Pop-Up 750W", "Toasters", "Bajaj", 750, "2 slice", 12, 1399, 44, "Two-slice toaster with seven browning levels."],
  ["Philips HD2582", "Toasters", "Philips", 830, "2 slice", 24, 2599, 21, "Extra wide slots and a bun-warming rack."],
  ["Havells Crisp Toast 4S", "Toasters", "Havells", 1500, "4 slice", 24, 3299, 11, "Four slice toaster for the whole family."],
  ["Morphy Richards AT 201", "Toasters", "Morphy Richards", 800, "2 slice", 12, 1899, 25, "Cool-wall body with a crumb tray."],
  ["Prestige PPTPKA", "Toasters", "Prestige", 900, "2 slice", 12, 1299, 0, "Out of stock. Back soon."],
  ["IFB 20SC2 Solo 20L", "Microwaves", "IFB", 800, "20 L", 12, 6299, 15, "Solo microwave with a mechanical dial."],
  ["Samsung MS23 23L", "Microwaves", "Samsung", 800, "23 L", 12, 7499, 13, "Ceramic enamel cavity that wipes clean."],
  ["LG MH2044DB 20L", "Microwaves", "LG", 700, "20 L", 12, 7199, 10, "Grill microwave with auto-cook menus."],
  ["Panasonic NN-CT353 27L", "Microwaves", "Panasonic", 1000, "27 L", 24, 14999, 6, "Convection microwave that bakes, grills and reheats."],
  ["Morphy Richards 25CG", "Microwaves", "Morphy Richards", 900, "25 L", 24, 9999, 8, "Convection and grill with a 24 month warranty."],
  ["Philips Daily Collection Drip", "Coffee Makers", "Philips", 1000, "1.2 L", 24, 4499, 19, "Drip coffee maker with a pause-and-serve function."],
  ["Morphy Richards Europa", "Coffee Makers", "Morphy Richards", 800, "0.6 L", 12, 3199, 23, "Compact drip brewer for a home desk."],
  ["Bajaj Espresso Pro", "Coffee Makers", "Bajaj", 1450, "1.5 L", 12, 7999, 7, "15 bar espresso machine with a steam wand."],
];

const client = await new MongoClient(uri).connect();
const db = client.db(process.env.MONGODB_DB || "chefcart");
const reset = process.argv.includes("--reset");

if (reset) {
  await db.collection("products").deleteMany({});
}
if ((await db.collection("products").countDocuments()) === 0) {
  const now = new Date();
  await db.collection("products").insertMany(
    rows.map(([name, type, brand, wattage, capacity, warranty_months, price, stock, description], i) => ({
      _id: new ObjectId(),
      name,
      type,
      brand,
      wattage,
      capacity,
      warranty_months,
      price,
      image_url: img[type],
      stock,
      description,
      created_at: new Date(now.getTime() - i * 1000),
    })),
  );
  console.log(`Seeded ${rows.length} products`);
} else {
  console.log("Products already present, skipping (use --reset to reseed)");
}

await db.collection("users").createIndex({ email: 1 }, { unique: true });
await db.collection("cart_items").createIndex({ user_id: 1, product_id: 1 }, { unique: true });
await db.collection("reviews").createIndex({ user_id: 1, product_id: 1 }, { unique: true });
await db.collection("orders").createIndex({ user_id: 1, created_at: -1 });

for (const [name, email, pw, role] of [
  ["ChefCart Admin", "admin@chefcart.demo", adminPw, "admin"],
  ["Demo Shopper", "shopper@chefcart.demo", shopperPw, "shopper"],
]) {
  await db.collection("users").updateOne(
    { email },
    {
      $set: { name, password_hash: await bcrypt.hash(pw, 10), role },
      $setOnInsert: { _id: new ObjectId(), email, created_at: new Date() },
    },
    { upsert: true },
  );
}
console.log("Demo accounts ready: admin@chefcart.demo, shopper@chefcart.demo");
console.log("Products by type:", await db.collection("products").aggregate([{ $group: { _id: "$type", n: { $sum: 1 } } }]).toArray());
await client.close();
