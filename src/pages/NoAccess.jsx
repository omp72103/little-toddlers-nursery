import React from "react";
import { Link } from "react-router-dom";
import { Clock, LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Logo } from "@/components/landing/Logo";

export default function NoAccess() {
  const { user, logout } = useAuth();
  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-[#fff4dc] via-[#eaf3ff] to-[#f1e9ff] p-4">
      <div className="w-full max-w-md rounded-[30px] border border-white/80 bg-white/80 p-8 text-center shadow-[0_24px_60px_rgba(15,23,42,0.16)] backdrop-blur-2xl">
        <Logo className="mx-auto h-16 w-16" />
        <div className="mx-auto mt-5 grid h-12 w-12 place-items-center rounded-2xl bg-amber-100 text-amber-600">
          <Clock className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-heading text-2xl font-extrabold text-slate-800">Waiting for approval</h1>
        <p className="mt-2 text-sm font-medium text-slate-500">
          You're signed in as <b>{user?.email}</b>. Ask the principal to open <b>Team &amp; settings</b> in the ERP and give your account the
          <b> Teacher</b> role. Then sign in again.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Link to="/" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700">School website</Link>
          <button onClick={logout} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2.5 text-sm font-bold text-white">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
