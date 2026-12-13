import { MongoClient, ObjectId, type Db } from "mongodb";

declare global {
  var _chefcartMongo: Promise<MongoClient> | undefined;
}

function connect(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  if (!globalThis._chefcartMongo) {
    globalThis._chefcartMongo = new MongoClient(uri, { maxPoolSize: 10, serverSelectionTimeoutMS: 8000, retryWrites: true }).connect();
  }
  return globalThis._chefcartMongo;
}

export async function getClient() {
  return connect();
}

export async function getDb(): Promise<Db> {
  return (await connect()).db(process.env.MONGODB_DB || "chefcart");
}

export function toId(value: string): ObjectId | null {
  return ObjectId.isValid(value) ? new ObjectId(value) : null;
}

export type Role = "shopper" | "admin";

export interface UserDoc {
  _id: ObjectId;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
  created_at: Date;
}

export interface ProductDoc {
  _id: ObjectId;
  name: string;
  type: string;
  brand: string;
  wattage: number;
  capacity: string;
  warranty_months: number;
  price: number;
  image_url: string;
  stock: number;
  description: string;
  created_at: Date;
}

export interface CartItemDoc {
  _id: ObjectId;
  user_id: ObjectId;
  product_id: ObjectId;
  quantity: number;
  extended_warranty: boolean;
}

export interface OrderItem {
  product_id: ObjectId;
  name: string;
  quantity: number;
  price_at_purchase: number;
  extended_warranty: boolean;
  warranty_end_date: Date;
}

export interface Address {
  full_name: string;
  phone: string;
  line1: string;
  city: string;
  pin: string;
}

export interface OrderDoc {
  _id: ObjectId;
  user_id: ObjectId;
  items: OrderItem[];
  total: number;
  status: string;
  address: Address;
  created_at: Date;
}

export interface ReviewDoc {
  _id: ObjectId;
  user_id: ObjectId;
  user_name: string;
  product_id: ObjectId;
  rating: number;
  text: string;
  created_at: Date;
}

export const PRODUCT_TYPES = [
  "Air Fryers",
  "Mixers & Grinders",
  "Kettles",
  "Toasters",
  "Microwaves",
  "Coffee Makers",
] as const;

export const EXTENDED_WARRANTY_PRICE = 299;
