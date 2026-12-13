import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/auth";
import { addItem } from "@/lib/cart";

/** Landing point after a guest logs in from "Add to cart": adds one unit, then opens the cart. */
export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const user = await getUser();
  if (!user) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", `/add/${id}`);
    return NextResponse.redirect(url);
  }
  const error = await addItem(user.id, id);
  const dest = new URL(error ? "/" : "/cart", req.url);
  if (error) dest.searchParams.set("error", error);
  return NextResponse.redirect(dest);
}
