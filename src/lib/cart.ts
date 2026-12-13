import { ObjectId } from "mongodb";
import { getDb, EXTENDED_WARRANTY_PRICE, type CartItemDoc, type ProductDoc } from "./db";

export interface CartLine {
  itemId: string;
  productId: string;
  name: string;
  brand: string;
  imageUrl: string;
  unitPrice: number;
  quantity: number;
  stock: number;
  warrantyMonths: number;
  extendedWarranty: boolean;
  extendedFee: number;
  lineTotal: number;
}

export interface CartView {
  lines: CartLine[];
  subtotal: number;
  extendedTotal: number;
  total: number;
  count: number;
}

/** Every price here is read from the products collection on the server. */
export async function getCart(userId: string): Promise<CartView> {
  const db = await getDb();
  const uid = new ObjectId(userId);
  const items = await db.collection<CartItemDoc>("cart_items").find({ user_id: uid }).toArray();
  const products = await db
    .collection<ProductDoc>("products")
    .find({ _id: { $in: items.map((i) => i.product_id) } })
    .toArray();
  const byId = new Map(products.map((p) => [p._id.toString(), p]));
  const lines: CartLine[] = [];
  for (const it of items) {
    const p = byId.get(it.product_id.toString());
    if (!p) continue;
    const extendedFee = it.extended_warranty ? EXTENDED_WARRANTY_PRICE * it.quantity : 0;
    lines.push({
      itemId: it._id.toString(),
      productId: p._id.toString(),
      name: p.name,
      brand: p.brand,
      imageUrl: p.image_url,
      unitPrice: p.price,
      quantity: it.quantity,
      stock: p.stock,
      warrantyMonths: p.warranty_months,
      extendedWarranty: it.extended_warranty,
      extendedFee,
      lineTotal: p.price * it.quantity + extendedFee,
    });
  }
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const extendedTotal = lines.reduce((s, l) => s + l.extendedFee, 0);
  return {
    lines,
    subtotal,
    extendedTotal,
    total: subtotal + extendedTotal,
    count: lines.reduce((s, l) => s + l.quantity, 0),
  };
}

export async function cartCount(userId: string): Promise<number> {
  const db = await getDb();
  const rows = await db
    .collection<CartItemDoc>("cart_items")
    .aggregate<{ n: number }>([
      { $match: { user_id: new ObjectId(userId) } },
      { $group: { _id: null, n: { $sum: "$quantity" } } },
    ])
    .toArray();
  return rows[0]?.n ?? 0;
}

/** Adds a product to the user's cart. Returns an error message, or null on success. */
export async function addItem(userId: string, productId: string, qty = 1): Promise<string | null> {
  if (!ObjectId.isValid(productId)) return "That appliance could not be found.";
  const db = await getDb();
  const pid = new ObjectId(productId);
  const uid = new ObjectId(userId);
  const product = await db.collection<ProductDoc>("products").findOne({ _id: pid });
  if (!product) return "That appliance could not be found.";
  if (product.stock < 1) return "That appliance is out of stock.";
  const cart = db.collection<CartItemDoc>("cart_items");
  const existing = await cart.findOne({ user_id: uid, product_id: pid });
  if (existing) {
    await cart.updateOne({ _id: existing._id }, { $set: { quantity: Math.min(existing.quantity + qty, product.stock, 10) } });
  } else {
    await cart.insertOne({
      _id: new ObjectId(),
      user_id: uid,
      product_id: pid,
      quantity: Math.min(qty, product.stock),
      extended_warranty: false,
    });
  }
  return null;
}
