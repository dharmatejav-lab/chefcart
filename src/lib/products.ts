import type { Filter } from "mongodb";
import { getDb, toId, type ProductDoc, type ReviewDoc } from "./db";

export interface Product {
  id: string;
  name: string;
  type: string;
  brand: string;
  wattage: number;
  capacity: string;
  warrantyMonths: number;
  price: number;
  imageUrl: string;
  stock: number;
  description: string;
  rating: number | null;
  reviewCount: number;
}

export interface ListQuery {
  q?: string;
  type?: string;
  brand?: string;
  min?: number;
  max?: number;
  sort?: string;
}

function toProduct(p: ProductDoc, rating?: { avg: number; count: number }): Product {
  return {
    id: p._id.toString(),
    name: p.name,
    type: p.type,
    brand: p.brand,
    wattage: p.wattage,
    capacity: p.capacity,
    warrantyMonths: p.warranty_months,
    price: p.price,
    imageUrl: p.image_url,
    stock: p.stock,
    description: p.description,
    rating: rating ? Math.round(rating.avg * 10) / 10 : null,
    reviewCount: rating?.count ?? 0,
  };
}

async function ratingMap(ids?: ProductDoc["_id"][]) {
  const db = await getDb();
  const match = ids ? { product_id: { $in: ids } } : {};
  const rows = await db
    .collection<ReviewDoc>("reviews")
    .aggregate<{ _id: ProductDoc["_id"]; avg: number; count: number }>([
      { $match: match },
      { $group: { _id: "$product_id", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ])
    .toArray();
  return new Map(rows.map((r) => [r._id.toString(), { avg: r.avg, count: r.count }]));
}

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listProducts(query: ListQuery): Promise<Product[]> {
  const db = await getDb();
  const filter: Filter<ProductDoc> = {};
  if (query.q?.trim()) {
    const re = new RegExp(escapeRegex(query.q.trim()), "i");
    filter.$or = [{ name: re }, { brand: re }, { type: re }, { description: re }];
  }
  if (query.type) filter.type = query.type;
  if (query.brand) filter.brand = query.brand;
  if (query.min != null || query.max != null) {
    filter.price = {};
    if (query.min != null) filter.price.$gte = query.min;
    if (query.max != null) filter.price.$lte = query.max;
  }
  const docs = await db.collection<ProductDoc>("products").find(filter).toArray();
  const ratings = await ratingMap();
  let list = docs.map((d) => toProduct(d, ratings.get(d._id.toString())));
  switch (query.sort) {
    case "price-asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.reviewCount - a.reviewCount);
      break;
    case "warranty":
      list.sort((a, b) => b.warrantyMonths - a.warrantyMonths);
      break;
    default:
      list = list.sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name));
  }
  return list;
}

export async function getProduct(id: string): Promise<Product | null> {
  const oid = toId(id);
  if (!oid) return null;
  const db = await getDb();
  const doc = await db.collection<ProductDoc>("products").findOne({ _id: oid });
  if (!doc) return null;
  const ratings = await ratingMap([oid]);
  return toProduct(doc, ratings.get(id));
}

export async function getProducts(ids: string[]): Promise<Product[]> {
  const oids = ids.map(toId).filter((x): x is NonNullable<typeof x> => !!x);
  if (!oids.length) return [];
  const db = await getDb();
  const docs = await db.collection<ProductDoc>("products").find({ _id: { $in: oids } }).toArray();
  const ratings = await ratingMap(oids);
  const byId = new Map(docs.map((d) => [d._id.toString(), toProduct(d, ratings.get(d._id.toString()))]));
  return ids.map((i) => byId.get(i)).filter((x): x is Product => !!x);
}

export async function listBrands(): Promise<string[]> {
  const db = await getDb();
  const brands = await db.collection<ProductDoc>("products").distinct("brand");
  return brands.sort();
}
