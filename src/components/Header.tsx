import Link from "next/link";
import { getUser } from "@/lib/auth";
import { cartCount } from "@/lib/cart";
import { logout } from "@/app/actions";
import { CompareLink } from "./Compare";

export async function Header() {
  const user = await getUser();
  const count = user ? await cartCount(user.id) : 0;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream/90 backdrop-blur">
      <div className="container-x flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
        <Link href="/" className="font-display text-xl font-extrabold tracking-tight">
          Chef<span className="text-action">Cart</span>
        </Link>
        <form action="/" className="order-3 flex w-full gap-2 md:order-none md:ml-4 md:w-auto md:flex-1 md:max-w-md">
          <input name="q" placeholder="Search air fryers, brands…" className="input" aria-label="Search" />
          <button className="btn-primary" type="submit">
            Search
          </button>
        </form>
        <nav className="ml-auto flex flex-wrap items-center gap-2 text-sm font-medium">
          <CompareLink />
          <Link href="/cart" className="btn-ghost">
            Cart{count > 0 && <span className="rounded-full bg-action px-2 text-xs text-white">{count}</span>}
          </Link>
          {user ? (
            <>
              <Link href="/orders" className="hidden px-2 hover:text-action sm:block">
                Warranty Vault
              </Link>
              {user.role === "admin" && (
                <Link href="/admin" className="hidden px-2 text-accent-deep hover:underline sm:block">
                  Admin
                </Link>
              )}
              <form action={logout}>
                <button className="btn-ghost whitespace-nowrap" title={user.email}>
                  Log out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="px-2 hover:text-action">
                Log in
              </Link>
              <Link href="/signup" className="btn-primary">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
