"use server";

import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSession, destroySession, getUser, requireAdmin, requireUser } from "@/lib/auth";
import {
  EXTENDED_WARRANTY_PRICE,
  PRODUCT_TYPES,
  getClient,
  getDb,
  toId,
  type CartItemDoc,
  type OrderDoc,
  type OrderItem,
  type ProductDoc,
  type ReviewDoc,
  type UserDoc,
} from "@/lib/db";
import { addMonths } from "@/lib/format";
import { addItem } from "@/lib/cart";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const safeNext = (n: string) => (n.startsWith("/") && !n.startsWith("//") ? n : "/");
const err = (path: string, msg: string) => `${path}${path.includes("?") ? "&" : "?"}error=${encodeURIComponent(msg)}`;

/* ---------------------------------- auth ---------------------------------- */

export async function signup(fd: FormData) {
  const name = str(fd, "name");
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const next = safeNext(str(fd, "next"));
  if (name.length < 2) redirect(err("/signup", "Please enter your name."));
  if (!/^\S+@\S+\.\S+$/.test(email)) redirect(err("/signup", "Enter a valid email."));
  if (password.length < 8) redirect(err("/signup", "Password must be at least 8 characters."));
  const db = await getDb();
  const users = db.collection<UserDoc>("users");
  if (await users.findOne({ email })) redirect(err("/signup", "That email is already registered."));
  const res = await users.insertOne({
    _id: new ObjectId(),
    name,
    email,
    password_hash: await bcrypt.hash(password, 10),
    role: "shopper",
    created_at: new Date(),
  });
  await createSession(res.insertedId.toString());
  redirect(next);
}

export async function login(fd: FormData) {
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const next = safeNext(str(fd, "next"));
  const db = await getDb();
  const user = await db.collection<UserDoc>("users").findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    redirect(err("/login", "Wrong email or password."));
  }
  await createSession(user._id.toString());
  redirect(next);
}

export async function logout() {
  await destroySession();
  redirect("/");
}

/* ----------------------------------- cart ---------------------------------- */

export async function addToCart(fd: FormData) {
  const productId = str(fd, "productId");
  const back = safeNext(str(fd, "back")) || "/";
  const buyNow = str(fd, "buyNow") === "1";
  const user = await getUser();
  if (!user) {
    redirect(
      `/login?next=${encodeURIComponent(`/add/${productId}`)}&msg=${encodeURIComponent("Log in to add this to your cart. We'll add it for you right after.")}`,
    );
  }
  const qty = Math.max(1, Math.min(10, parseInt(str(fd, "quantity") || "1", 10) || 1));
  const problem = await addItem(user.id, productId, qty);
  if (problem) redirect(err(back, problem));
  revalidatePath("/", "layout");
  redirect(buyNow ? "/checkout" : "/cart");
}

export async function updateCartItem(fd: FormData) {
  const user = await requireUser("/cart");
  const itemId = toId(str(fd, "itemId"));
  if (!itemId) redirect("/cart");
  let notice = "";
  let failed = false;
  try {
    const db = await getDb();
    const cart = db.collection<CartItemDoc>("cart_items");
    const uid = new ObjectId(user.id);
    const item = await cart.findOne({ _id: itemId, user_id: uid });
    if (item) {
      const action = str(fd, "action");
      if (action === "remove") {
        await cart.deleteOne({ _id: itemId, user_id: uid });
      } else if (action === "warranty") {
        await cart.updateOne({ _id: itemId, user_id: uid }, { $set: { extended_warranty: !item.extended_warranty } });
      } else {
        const product = await db.collection<ProductDoc>("products").findOne({ _id: item.product_id });
        const limit = Math.max(0, Math.min(product?.stock ?? 10, 10));
        const wanted = item.quantity + (action === "inc" ? 1 : -1);
        if (wanted < 1) {
          await cart.deleteOne({ _id: itemId, user_id: uid });
        } else {
          const q = Math.min(wanted, limit);
          if (q < wanted) notice = `Only ${limit} available, so the quantity was set to ${limit}.`;
          if (q < 1) await cart.deleteOne({ _id: itemId, user_id: uid });
          else await cart.updateOne({ _id: itemId, user_id: uid }, { $set: { quantity: q } });
        }
      }
    }
  } catch (e) {
    console.error("updateCartItem failed", e);
    failed = true;
  }
  revalidatePath("/", "layout");
  if (failed) redirect(err("/cart", "That didn't go through. Please try again."));
  redirect(notice ? `/cart?notice=${encodeURIComponent(notice)}` : "/cart");
}

/* -------------------------------- checkout --------------------------------- */

class CheckoutError extends Error {}

export async function placeOrder(fd: FormData) {
  const user = await requireUser("/checkout");
  const address = {
    full_name: str(fd, "full_name"),
    phone: str(fd, "phone"),
    line1: str(fd, "line1"),
    city: str(fd, "city"),
    pin: str(fd, "pin"),
  };
  if (address.full_name.length < 2) redirect(err("/checkout", "Enter the recipient name."));
  if (!/^[0-9+\-\s]{10,15}$/.test(address.phone)) redirect(err("/checkout", "Enter a valid phone number."));
  if (address.line1.length < 5) redirect(err("/checkout", "Enter your full address."));
  if (address.city.length < 2) redirect(err("/checkout", "Enter your city."));
  if (!/^\d{6}$/.test(address.pin)) redirect(err("/checkout", "PIN code must be 6 digits."));

  const client = await getClient();
  const db = await getDb();
  const uid = new ObjectId(user.id);
  const orderId = new ObjectId();
  let failure: string | null = null;

  const session = client.startSession();
  try {
    await session.withTransaction(async () => {
      const cartItems = await db.collection<CartItemDoc>("cart_items").find({ user_id: uid }, { session }).toArray();
      if (cartItems.length === 0) throw new CheckoutError("Your cart is empty.");
      const now = new Date();
      const items: OrderItem[] = [];
      let total = 0;
      for (const ci of cartItems) {
        // Atomic stock check + decrement: only succeeds if enough stock remains.
        const product = await db
          .collection<ProductDoc>("products")
          .findOneAndUpdate(
            { _id: ci.product_id, stock: { $gte: ci.quantity } },
            { $inc: { stock: -ci.quantity } },
            { session, returnDocument: "before" },
          );
        if (!product) {
          const p = await db.collection<ProductDoc>("products").findOne({ _id: ci.product_id }, { session });
          throw new CheckoutError(`Not enough stock for ${p?.name ?? "an item"}. Please adjust your cart.`);
        }
        const fee = ci.extended_warranty ? EXTENDED_WARRANTY_PRICE * ci.quantity : 0;
        total += product.price * ci.quantity + fee;
        items.push({
          product_id: product._id,
          name: product.name,
          quantity: ci.quantity,
          price_at_purchase: product.price,
          extended_warranty: ci.extended_warranty,
          warranty_end_date: addMonths(now, product.warranty_months + (ci.extended_warranty ? 12 : 0)),
        });
      }
      const order: OrderDoc = {
        _id: orderId,
        user_id: uid,
        items,
        total,
        status: "Paid (demo)",
        address,
        created_at: now,
      };
      await db.collection<OrderDoc>("orders").insertOne(order, { session });
      await db.collection<CartItemDoc>("cart_items").deleteMany({ user_id: uid }, { session });
    });
  } catch (e) {
    failure = e instanceof CheckoutError ? e.message : "Something went wrong placing your order. Please try again.";
    if (!(e instanceof CheckoutError)) console.error("checkout failed", e);
  } finally {
    await session.endSession();
  }
  if (failure) redirect(err("/checkout", failure));
  revalidatePath("/", "layout");
  redirect(`/orders?placed=${orderId.toString()}`);
}

/* --------------------------------- reviews --------------------------------- */

export async function submitReview(fd: FormData) {
  const productId = str(fd, "productId");
  const back = `/products/${productId}`;
  const user = await requireUser(back);
  const pid = toId(productId);
  const rating = parseInt(str(fd, "rating"), 10);
  const text = str(fd, "text").slice(0, 600);
  if (!pid) redirect("/");
  if (!(rating >= 1 && rating <= 5)) redirect(err(back, "Pick a rating from 1 to 5."));
  if (text.length < 3) redirect(err(back, "Write a short review."));
  const db = await getDb();
  const uid = new ObjectId(user.id);
  const bought = await db.collection<OrderDoc>("orders").findOne({ user_id: uid, "items.product_id": pid });
  if (!bought) redirect(err(back, "Only buyers of this appliance can review it."));
  await db.collection<ReviewDoc>("reviews").updateOne(
    { user_id: uid, product_id: pid },
    { $set: { rating, text, user_name: user.name, created_at: new Date() }, $setOnInsert: { _id: new ObjectId() } },
    { upsert: true },
  );
  revalidatePath(back);
  redirect(back);
}

/* ---------------------------------- admin ---------------------------------- */

function readProduct(fd: FormData) {
  const name = str(fd, "name");
  const type = str(fd, "type");
  const brand = str(fd, "brand");
  const capacity = str(fd, "capacity");
  const wattage = Number(str(fd, "wattage"));
  const warranty = Number(str(fd, "warranty_months"));
  const price = Number(str(fd, "price"));
  const stock = Number(str(fd, "stock"));
  const image_url = str(fd, "image_url") || "/img/placeholder.svg";
  const description = str(fd, "description");
  let problem: string | null = null;
  if (name.length < 2) problem = "Name is required.";
  else if (!(PRODUCT_TYPES as readonly string[]).includes(type)) problem = "Pick a valid type.";
  else if (!brand) problem = "Brand is required.";
  else if (!capacity) problem = "Capacity is required.";
  else if (!(wattage > 0)) problem = "Wattage must be more than 0.";
  else if (!(warranty > 0) || !Number.isInteger(warranty)) problem = "Warranty (months) must be a whole number.";
  else if (!(price > 0)) problem = "Price must be more than 0.";
  else if (!(stock >= 0) || !Number.isInteger(stock)) problem = "Stock must be 0 or more.";
  return {
    problem,
    doc: { name, type, brand, capacity, wattage, warranty_months: warranty, price, stock, image_url, description },
  };
}

export async function createProduct(fd: FormData) {
  await requireAdmin();
  const { problem, doc } = readProduct(fd);
  if (problem) redirect(err("/admin/products/new", problem));
  const db = await getDb();
  await db.collection<ProductDoc>("products").insertOne({ _id: new ObjectId(), ...doc, created_at: new Date() });
  revalidatePath("/", "layout");
  redirect("/admin/products?saved=1");
}

export async function updateProduct(fd: FormData) {
  await requireAdmin();
  const id = toId(str(fd, "id"));
  if (!id) redirect("/admin/products");
  const { problem, doc } = readProduct(fd);
  if (problem) redirect(err(`/admin/products/${id}`, problem));
  const db = await getDb();
  await db.collection<ProductDoc>("products").updateOne({ _id: id }, { $set: doc });
  revalidatePath("/", "layout");
  redirect("/admin/products?saved=1");
}

export async function currentUserName() {
  return (await getUser())?.name ?? null;
}
