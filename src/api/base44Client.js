import { createClient, getAccessToken } from "@base44/sdk";

export const APP_ID = import.meta.env.VITE_BASE44_APP_ID || "6b18e25ed56f5a4efa864c47";

// serverUrl "" keeps every request same-origin (/api/...): Base44 hosting serves it
// directly and Vercel / the Vite dev server proxy it to the Base44 app.
export const base44 = createClient({
  appId: APP_ID,
  serverUrl: "",
  appBaseUrl: "",
  token: typeof window !== "undefined" ? getAccessToken() : undefined,
  requiresAuth: false,
});

export const db = base44.entities;

// Base44 only sends people back to the app's own domain after Google sign-in,
// so sign-in returns to this Base44 page, which forwards to /auth/callback here.
export const BASE44_SITE = "https://little-toddlers-nursery-fa864c47.base44.app";

export function signInWithGoogle(returnTo = "/app") {
  try { localStorage.setItem("ltn_return_to", returnTo); } catch { /* ignore */ }
  const from = `${BASE44_SITE}/go-vercel`;
  window.location.href = `/api/apps/auth/login?app_id=${APP_ID}&from_url=${encodeURIComponent(from)}`;
}

/** Every record of an entity (pages through the API so lists are never cut short). */
export async function listAll(entity, sort = "-created_date", query = null) {
  const items = [];
  let cursor;
  for (let i = 0; i < 40; i++) {
    const opts = { sort, limit: 200, ...(cursor ? { cursor } : {}) };
    const page = query ? await db[entity].filter(query, opts) : await db[entity].list(opts);
    if (Array.isArray(page)) return page; // older SDK shape
    items.push(...(page.items || []));
    if (!page.has_more || !page.next_cursor) break;
    cursor = page.next_cursor;
  }
  return items;
}

export function errMsg(e) {
  return e?.response?.data?.message || e?.response?.data?.detail || e?.data?.message || e?.message || "Something went wrong";
}
