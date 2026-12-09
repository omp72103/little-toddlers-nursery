import { SCHOOL } from "@/lib/config";

export const inr = (n) =>
  "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

export const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export const fmtDate = (d) => {
  if (!d) return "—";
  const x = new Date(d.length === 10 ? d + "T00:00:00" : d);
  return Number.isNaN(x.getTime()) ? "—" : x.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

export const monthLabel = (date = new Date()) => date.toLocaleDateString("en-IN", { month: "short", year: "numeric" });

export function ageFrom(dob) {
  if (!dob) return "";
  const b = new Date(dob + "T00:00:00");
  const n = new Date();
  let m = (n.getFullYear() - b.getFullYear()) * 12 + (n.getMonth() - b.getMonth());
  if (n.getDate() < b.getDate()) m -= 1;
  if (m < 0) return "";
  return `${Math.floor(m / 12)}y ${m % 12}m`;
}

/** wa.me link with a prefilled message (opens WhatsApp on phone or desktop). */
export function waLink(phone, text) {
  let p = String(phone || "").replace(/\D/g, "");
  if (p.length === 10) p = "91" + p;
  return `https://wa.me/${p}?text=${encodeURIComponent(text)}`;
}

export const upiLink = (amount, note) =>
  `upi://pay?pa=${encodeURIComponent(SCHOOL.upiId)}&pn=${encodeURIComponent(SCHOOL.name)}&am=${Number(amount || 0).toFixed(2)}&cu=INR&tn=${encodeURIComponent(note || "School fees")}`;

export const initials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";

export const nextNo = (prefix, existing = []) => {
  const nums = existing.map((x) => parseInt(String(x || "").split("-").pop(), 10)).filter(Number.isFinite);
  return `${prefix}-${String((nums.length ? Math.max(...nums) : 0) + 1).padStart(4, "0")}`;
};
