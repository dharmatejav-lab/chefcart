"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

const KEY = "chefcart-compare";
const MAX = 3;
const EMPTY: string[] = [];
let cache: { raw: string; value: string[] } = { raw: "[]", value: EMPTY };

function read(): string[] {
  if (typeof window === "undefined") return EMPTY;
  const raw = window.localStorage.getItem(KEY) ?? "[]";
  if (raw !== cache.raw) {
    try {
      cache = { raw, value: JSON.parse(raw) as string[] };
    } catch {
      cache = { raw: "[]", value: EMPTY };
    }
  }
  return cache.value;
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener("chefcart-compare", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("chefcart-compare", cb);
  };
}

function write(ids: string[]) {
  window.localStorage.setItem(KEY, JSON.stringify(ids));
  window.dispatchEvent(new Event("chefcart-compare"));
}

export function useCompare() {
  const ids = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    ids,
    has: (id: string) => ids.includes(id),
    toggle: (id: string) => {
      if (ids.includes(id)) write(ids.filter((x) => x !== id));
      else if (ids.length < MAX) write([...ids, id]);
    },
    clear: () => write([]),
    full: ids.length >= MAX,
  };
}

export function CompareToggle({ id }: { id: string }) {
  const c = useCompare();
  const on = c.has(id);
  const disabled = !on && c.full;
  return (
    <label
      className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
        on ? "bg-accent text-white" : "bg-accent-tint text-accent-deep"
      } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
      title={disabled ? "You can compare up to 3 appliances" : "Add to compare"}
    >
      <input type="checkbox" className="h-3.5 w-3.5 accent-white" checked={on} disabled={disabled} onChange={() => c.toggle(id)} />
      Compare
    </label>
  );
}

export function CompareLink() {
  const c = useCompare();
  return (
    <Link href={c.ids.length ? `/compare?ids=${c.ids.join(",")}` : "/compare"} className="btn-violet">
      Compare{c.ids.length > 0 && <span className="rounded-full bg-accent px-2 text-xs text-white">{c.ids.length}</span>}
    </Link>
  );
}

export function CompareBar() {
  const c = useCompare();
  const pathname = usePathname();
  if (c.ids.length === 0 || pathname === "/compare") return null;
  return (
    <div className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
      <div className="flex items-center gap-3 rounded-full bg-ink px-5 py-3 text-sm text-white shadow-xl">
        <span className="font-mono text-xs">{c.ids.length}/3 selected</span>
        <Link href={`/compare?ids=${c.ids.join(",")}`} className="rounded-full bg-accent px-4 py-1.5 font-semibold">
          Compare now
        </Link>
        <button onClick={c.clear} className="text-white/70 hover:text-white">
          Clear
        </button>
      </div>
    </div>
  );
}
