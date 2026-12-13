"use client";

import { useState } from "react";

/** Fills the city and PIN fields of the surrounding form from the browser's location. */
export function LocationFill() {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  function fill() {
    if (!navigator.geolocation) {
      setMsg("Location is not supported in this browser.");
      return;
    }
    setBusy(true);
    setMsg("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=14&addressdetails=1`,
          );
          const data = await res.json();
          const a = data.address ?? {};
          const city = a.city || a.town || a.village || a.state_district || "";
          const pin = (a.postcode || "").replace(/\s/g, "");
          const set = (name: string, value: string) => {
            const el = document.querySelector<HTMLInputElement>(`input[name="${name}"]`);
            if (el && value) {
              const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
              setter?.call(el, value);
              el.dispatchEvent(new Event("input", { bubbles: true }));
            }
          };
          set("city", city);
          set("pin", pin);
          setMsg(city || pin ? `Filled ${[city, pin].filter(Boolean).join(" · ")}. Please check it.` : "Could not work out your city. Please type it.");
        } catch {
          setMsg("Could not look up your location. Please type your city and PIN.");
        } finally {
          setBusy(false);
        }
      },
      () => {
        setMsg("Location permission denied. Please type your city and PIN.");
        setBusy(false);
      },
      { timeout: 10000 },
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" onClick={fill} disabled={busy} className="btn-violet">
        {busy ? "Locating…" : "📍 Use my location"}
      </button>
      {msg && <span className="text-xs text-muted">{msg}</span>}
    </div>
  );
}
