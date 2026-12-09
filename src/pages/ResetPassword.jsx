import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, Lock } from "lucide-react";
import { base44, errMsg } from "@/api/base44Client";
import { Logo } from "@/components/landing/Logo";

// The password-reset email links to the Base44 domain, which forwards here with ?token=…
export default function ResetPassword() {
  const token = new URLSearchParams(window.location.search).get("token");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (pw.length < 8) return toast.error("Use at least 8 characters");
    if (pw !== pw2) return toast.error("Passwords don't match");
    setBusy(true);
    try {
      await base44.auth.resetPassword({ resetToken: token, newPassword: pw });
      toast.success("Password changed — sign in with your new password");
      setTimeout(() => { window.location.href = "/login"; }, 900);
    } catch (err) {
      toast.error(errMsg(err));
      setBusy(false);
    }
  };
  const inp = "h-12 w-full rounded-xl border border-slate-200 bg-white/90 pl-11 pr-3 text-[15px] font-semibold text-slate-800 outline-none ring-blue-400/40 focus:ring-2";
  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-[#fff4dc] via-[#eaf3ff] to-[#f1e9ff] p-4">
      <div className="w-full max-w-md rounded-[30px] border border-white/80 bg-white/80 p-8 shadow-[0_24px_60px_rgba(15,23,42,0.16)] backdrop-blur-2xl">
        <Logo className="h-14 w-14" />
        <h1 className="mt-5 font-heading text-2xl font-extrabold text-slate-800">Set a new password</h1>
        {!token ? (
          <>
            <p className="mt-2 text-sm text-slate-500">This reset link is incomplete or has expired. Request a new one from the sign-in page.</p>
            <Link to="/login" className="mt-5 inline-flex rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-bold text-white">Back to sign in</Link>
          </>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-3">
            {[[pw, setPw, "New password"], [pw2, setPw2, "Confirm new password"]].map(([v, set, ph]) => (
              <div key={ph} className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input type="password" required autoComplete="new-password" placeholder={ph} value={v} onChange={(e) => set(e.target.value)} className={inp} />
              </div>
            ))}
            <button disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 font-bold text-white shadow-[0_10px_24px_rgba(37,99,235,0.3)] disabled:opacity-60">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} Save password
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
