import React, { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { ArrowLeft, KeyRound, Loader2, Lock, Mail, ShieldCheck, User } from "lucide-react";
import { base44, errMsg, signInWithGoogle } from "@/api/base44Client";
import { useAuth } from "@/lib/auth";
import { SCHOOL } from "@/lib/config";
import { Logo } from "@/components/landing/Logo";
import { Cloud, Star } from "@/components/landing/Art";

const inp =
  "h-12 w-full rounded-xl border border-slate-200 bg-white/90 pl-11 pr-3 text-[15px] font-semibold text-slate-800 outline-none ring-blue-400/40 transition focus:ring-2";

function Input({ icon: Icon, ...p }) {
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input {...p} className={inp} />
    </div>
  );
}

const safeReturn = (r) => (r && r.startsWith("/") && !r.startsWith("//") ? r : "/app");

export default function Login() {
  const [params] = useSearchParams();
  const returnTo = safeReturn(params.get("returnTo"));
  const { user, loading } = useAuth();
  const [mode, setMode] = useState("login"); // login | register | otp | forgot
  const [f, setF] = useState({ email: "", password: "", full_name: "", otp: "" });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (!loading && user) return <Navigate to={returnTo} replace />;

  const run = (fn) => async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const login = run(async () => {
    const res = await base44.auth.loginViaEmailPassword(f.email.trim(), f.password);
    if (res?.mfa_required) throw new Error("Two-factor sign-in is not enabled for this app.");
    window.location.href = returnTo;
  });

  const register = run(async () => {
    await base44.auth.register({ email: f.email.trim(), password: f.password, full_name: f.full_name.trim() });
    toast.success("We've emailed you a 6-digit code");
    setMode("otp");
  });

  const verify = run(async () => {
    const res = await base44.auth.verifyOtp({ email: f.email.trim(), otpCode: f.otp.trim() });
    const token = res?.access_token;
    if (!token) throw new Error("That code didn't work — try again.");
    base44.auth.setToken(token);
    window.location.href = returnTo;
  });

  const forgot = run(async () => {
    try { await base44.auth.resetPasswordRequest(f.email.trim()); } catch { /* always generic */ }
    toast.success("If that email has an account, a reset link is on its way.");
    setMode("login");
  });

  const titles = {
    login: ["Welcome back!", "Sign in to the school ERP"],
    register: ["Create your staff account", "The principal will then give you access"],
    otp: ["Check your email", `Enter the code we sent to ${f.email}`],
    forgot: ["Reset password", "We'll email you a reset link"],
  };

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-gradient-to-br from-[#fff4dc] via-[#eaf3ff] to-[#f1e9ff] p-4">
      <Cloud className="cloud-drift pointer-events-none absolute top-20 h-14 w-28" style={{ animationDuration: "60s" }} />
      <Cloud className="cloud-drift pointer-events-none absolute bottom-24 h-10 w-20 opacity-80" style={{ animationDuration: "80s", animationDelay: "-40s" }} />
      <Star className="absolute left-[12%] top-[18%] h-8 w-8 animate-wiggle" />
      <Star className="absolute bottom-[16%] right-[14%] h-6 w-6 animate-wiggle" color="#FF9ACB" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gradient-to-br from-blue-300/30 to-cyan-200/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-gradient-to-br from-pink-300/30 to-amber-200/20 blur-3xl" />

      <motion.div initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="relative w-full max-w-md">
        <div className="pointer-events-none absolute inset-x-10 -top-0.5 z-10 h-1 rounded-full bg-gradient-to-r from-blue-500 via-cyan-300 to-violet-500 shadow-[0_0_18px_rgba(34,211,238,0.9)]" />
        <div className="rounded-[30px] border border-white/80 bg-white/75 p-7 shadow-[0_24px_60px_rgba(15,23,42,0.16),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl sm:p-9">
          <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-blue-600">
            <ArrowLeft className="h-4 w-4" /> School website
          </Link>
          <div className="flex items-center gap-3">
            <Logo className="h-14 w-14" />
            <div>
              <p className="bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 bg-clip-text font-heading text-xl font-extrabold text-transparent">{SCHOOL.short}</p>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-blue-600">Nursery ERP</p>
            </div>
          </div>
          <h1 className="mt-6 font-heading text-2xl font-extrabold text-slate-800">{titles[mode][0]}</h1>
          <p className="mt-1 text-sm font-medium text-slate-500">{titles[mode][1]}</p>

          {mode === "login" && (
            <form onSubmit={login} className="mt-6 space-y-3">
              <Input icon={Mail} type="email" required placeholder="Email" value={f.email} onChange={set("email")} autoComplete="email" />
              <Input icon={Lock} type="password" required placeholder="Password" value={f.password} onChange={set("password")} autoComplete="current-password" />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-400">Joined with Google? Use the Google button below.</span>
                <button type="button" onClick={() => setMode("forgot")} className="shrink-0 text-xs font-bold text-blue-600 hover:underline">Forgot password?</button>
              </div>
              <SubmitBtn busy={busy}>Sign in</SubmitBtn>
            </form>
          )}
          {mode === "register" && (
            <form onSubmit={register} className="mt-6 space-y-3">
              <Input icon={User} required placeholder="Full name" value={f.full_name} onChange={set("full_name")} />
              <Input icon={Mail} type="email" required placeholder="Email" value={f.email} onChange={set("email")} autoComplete="email" />
              <Input icon={Lock} type="password" required minLength={8} placeholder="Password (min 8 characters)" value={f.password} onChange={set("password")} autoComplete="new-password" />
              <SubmitBtn busy={busy}>Create account</SubmitBtn>
            </form>
          )}
          {mode === "otp" && (
            <form onSubmit={verify} className="mt-6 space-y-3">
              <Input icon={KeyRound} required inputMode="numeric" placeholder="6-digit code" value={f.otp} onChange={set("otp")} />
              <SubmitBtn busy={busy}>Verify & sign in</SubmitBtn>
              <button type="button" onClick={() => base44.auth.resendOtp(f.email).then(() => toast.success("Code sent again")).catch((e) => toast.error(errMsg(e)))} className="w-full text-xs font-bold text-blue-600 hover:underline">
                Resend code
              </button>
            </form>
          )}
          {mode === "forgot" && (
            <form onSubmit={forgot} className="mt-6 space-y-3">
              <Input icon={Mail} type="email" required placeholder="Email" value={f.email} onChange={set("email")} />
              <SubmitBtn busy={busy}>Send reset link</SubmitBtn>
            </form>
          )}

          {(mode === "login" || mode === "register") && (
            <>
              <div className="my-4 flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider text-slate-400"><span className="h-px flex-1 bg-slate-200" />or<span className="h-px flex-1 bg-slate-200" /></div>
              <button type="button" onClick={() => signInWithGoogle(returnTo)} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white font-bold text-slate-700 shadow-sm transition hover:bg-slate-50">
                <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
                Continue with Google
              </button>
            </>
          )}

          <div className="mt-6 border-t border-slate-200/70 pt-5 text-center text-sm font-semibold text-slate-500">
            {mode === "login" ? (
              <>New teacher? <button onClick={() => setMode("register")} className="font-bold text-blue-600 hover:underline">Create an account</button></>
            ) : (
              <>Already registered? <button onClick={() => setMode("login")} className="font-bold text-blue-600 hover:underline">Sign in</button></>
            )}
          </div>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5" /> Only staff approved by the principal can see school records.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function SubmitBtn({ busy, children }) {
  return (
    <button disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 font-bold text-white shadow-[0_10px_24px_rgba(37,99,235,0.3)] transition hover:shadow-[0_12px_30px_rgba(6,182,212,0.45)] disabled:opacity-60">
      {busy && <Loader2 className="h-4 w-4 animate-spin" />} {children}
    </button>
  );
}
