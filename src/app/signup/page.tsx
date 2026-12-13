import { SubmitButton } from "@/components/SubmitButton";
import Link from "next/link";
import { signup } from "@/app/actions";

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const { error, next } = await searchParams;
  return (
    <div className="container-x py-10">
      <div className="card mx-auto grid max-w-4xl overflow-hidden md:grid-cols-2">
        <div className="hidden bg-gradient-to-br from-action to-accent p-10 text-white md:block">
          <h1 className="font-display text-3xl font-extrabold leading-tight">Cook louder. Crisp faster.</h1>
          <p className="mt-3 text-white/90">Create an account to save your cart and keep every warranty date in one place.</p>
        </div>
        <form action={signup} className="space-y-4 p-8">
          <h2 className="font-display text-2xl font-extrabold">Create account</h2>
          {error && <p className="notice-error">{error}</p>}
          <input type="hidden" name="next" value={next ?? "/"} />
          <div>
            <label className="label" htmlFor="name">
              Name
            </label>
            <input id="name" name="name" className="input" required autoComplete="name" />
          </div>
          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input id="email" name="email" type="email" className="input" required autoComplete="email" />
          </div>
          <div>
            <label className="label" htmlFor="password">
              Password (8+ characters)
            </label>
            <input id="password" name="password" type="password" minLength={8} className="input" required autoComplete="new-password" />
          </div>
          <SubmitButton className="btn-primary w-full" pendingText="Creating account…">Sign up</SubmitButton>
          <p className="text-sm text-muted">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-action-deep hover:underline">
              Log in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
