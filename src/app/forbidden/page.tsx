import Link from "next/link";

export default function Forbidden() {
  return (
    <div className="container-x py-20 text-center">
      <p className="font-mono text-sm text-error">403</p>
      <h1 className="font-display text-3xl font-extrabold">Admins only</h1>
      <p className="mt-2 text-muted">Your account does not have permission to open that page. The server refused the request.</p>
      <Link href="/" className="btn-primary mt-6">
        Back to the store
      </Link>
    </div>
  );
}
