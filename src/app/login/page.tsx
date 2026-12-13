import { SubmitButton } from "@/components/SubmitButton";
import Link from "next/link";
import { login } from "@/app/actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string; msg?: string }> }) {
  const { error, next, msg } = await searchParams;
  return (
    <div className="container-x py-10">
      <div className="card mx-auto grid max-w-4xl overflow-hidden md:grid-cols-2">
        <div className="hidden bg-gradient-to-br from-action to-accent p-10 text-white md:block">
          <h1 className="font-display text-3xl font-extrabold leading-tight">Welcome back to ChefCart</h1>
          <p className="mt-3 text-white/90">Your cart, orders and Warranty Vault are waiting.</p>
        </div>
        <form action={login} className="space-y-4 p-8">
          <h2 className="font-display text-2xl font-extrabold">Log in</h2>
          {msg && <p className="notice-ok">{msg}</p>}
          {error && <p className="notice-error">{error}</p>}
          <input type="hidden" name="next" value={next ?? "/"} />
          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input id="email" name="email" type="email" className="input" required autoComplete="email" />
          </div>
          <div>
            <label className="label" htmlFor="password">
              Password
            </label>
            <input id="password" name="password" type="password" className="input" required autoComplete="current-password" />
          </div>
          <SubmitButton className="btn-primary w-full" pendingText="Logging in…">Log in</SubmitButton>
          <p className="text-sm text-muted">
            New here?{" "}
            <Link href={`/signup?next=${encodeURIComponent(next ?? "/")}`} className="font-semibold text-action-deep hover:underline">
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
