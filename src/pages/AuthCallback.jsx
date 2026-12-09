import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Logo } from "@/components/landing/Logo";

// Google sign-in lands here (via the Base44 domain) with ?access_token=…;
// the SDK client has already saved the token when the app loaded.
export default function AuthCallback() {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const token = localStorage.getItem("base44_access_token") || localStorage.getItem("token");
    if (!token) { setFailed(true); return; }
    let to = "/app";
    try {
      const saved = localStorage.getItem("ltn_return_to");
      if (saved && saved.startsWith("/") && !saved.startsWith("//")) to = saved;
      localStorage.removeItem("ltn_return_to");
    } catch { /* ignore */ }
    window.location.replace(to);
  }, []);
  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-[#fff4dc] via-[#eaf3ff] to-[#f1e9ff] p-4">
      <div className="text-center">
        <Logo className="mx-auto h-16 w-16" />
        {failed ? (
          <>
            <p className="mt-4 font-heading text-xl font-extrabold text-slate-800">Sign-in didn't complete</p>
            <p className="mt-1 text-sm text-slate-500">Please try again, or sign in with your email and password.</p>
            <Link to="/login" className="mt-5 inline-flex rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-bold text-white">Back to sign in</Link>
          </>
        ) : (
          <p className="mt-4 flex items-center justify-center gap-2 font-semibold text-slate-600"><Loader2 className="h-5 w-5 animate-spin text-blue-500" /> Signing you in…</p>
        )}
      </div>
    </div>
  );
}
