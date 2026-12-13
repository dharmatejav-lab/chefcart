export function inr(n: number): string {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

export function dateLabel(d: Date | string): string {
  return new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

export function warrantyLabel(months: number): string {
  if (months % 12 === 0) {
    const y = months / 12;
    return `${y} yr${y > 1 ? "s" : ""}`;
  }
  return `${months} mo`;
}

export function addMonths(date: Date, months: number): Date {
  const d = new Date(date);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return d;
}
