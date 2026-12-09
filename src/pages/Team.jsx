import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Building2, Database, Loader2, Mail, Shield, Sparkles, Trash2, UserCog, UserPlus } from "lucide-react";
import { base44, db, errMsg } from "@/api/base44Client";
import { useAuth } from "@/lib/auth";
import { PROGRAMS, ROLE_LABEL, SCHOOL } from "@/lib/config";
import { fmtDate, inr } from "@/lib/format";
import { clearDemoData, loadDemoData } from "@/lib/demo";
import { Avatar, Field, GradientCard, Loading, PageHeader, PrimaryButton, SelectInput, StatusBadge, TextInput } from "@/components/erp/ui";

export default function Team() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const { data: users = [], isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const r = await db.User.list();
      return Array.isArray(r) ? r : r.items || [];
    },
  });
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [demoStep, setDemoStep] = useState("");

  const setRole = async (u, role) => {
    if (u.id === user.id) return toast.error("You can't change your own role.");
    try {
      await db.User.update(u.id, { role });
      qc.invalidateQueries({ queryKey: ["users"] });
      toast.success(`${u.full_name || u.email} is now ${ROLE_LABEL[role]}`);
    } catch (e) { toast.error(errMsg(e)); }
  };

  const invite = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await base44.users.inviteUser(email.trim(), "user");
      toast.success(`Invitation sent to ${email}. Set their role to Teacher once they join.`);
      setEmail("");
      qc.invalidateQueries({ queryKey: ["users"] });
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  const demo = async (fn, label) => {
    if (!confirm(label)) return;
    try {
      const n = await fn(setDemoStep);
      qc.invalidateQueries();
      toast.success(fn === loadDemoData ? `Sample school loaded — ${n} children` : `Removed ${n} sample children and their records`);
    } catch (e) { toast.error(errMsg(e)); } finally { setDemoStep(""); }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader icon={UserCog} eyebrow="Admin" title="Team & settings" subtitle="Who can use the ERP, school details and sample data." />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <GradientCard title="Staff accounts" icon={Shield} bodyClassName="p-0">
          {isLoading ? <Loading /> : (
            <ul className="divide-y divide-slate-100 dark:divide-blue-400/10">
              {users.map((u) => (
                <li key={u.id} className="flex flex-col gap-3 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <span className="flex min-w-0 items-center gap-3">
                    <Avatar name={u.full_name || u.email} />
                    <span className="min-w-0">
                      <span className="block truncate font-bold">{u.full_name || "—"} {u.id === user.id && <span className="text-xs font-semibold text-slate-400">(you)</span>}</span>
                      <span className="block truncate text-xs text-slate-500">{u.email} · joined {fmtDate(u.created_date)}</span>
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    <StatusBadge status={u.role}>{ROLE_LABEL[u.role] || u.role}</StatusBadge>
                    {u.id !== user.id && (
                      <SelectInput className="h-9 w-36 text-xs" value={u.role} onChange={(e) => setRole(u, e.target.value)}
                        options={[{ value: "teacher", label: "Teacher" }, { value: "admin", label: "Principal / Owner" }, { value: "user", label: "No access" }]} />
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="border-t border-slate-100 bg-slate-50/60 p-5 dark:border-blue-400/10 dark:bg-white/[0.02]">
            <form onSubmit={invite} className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <Field label="Invite a teacher by email" className="flex-1"><TextInput type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="teacher@gmail.com" /></Field>
              <PrimaryButton icon={UserPlus} loading={busy}>Invite</PrimaryButton>
            </form>
            <p className="mt-2 text-xs text-slate-500">
              Teachers can also sign up themselves on the login page. New accounts get <b>No access</b> until you set them to <b>Teacher</b> here.
              Teachers see enquiries, students, attendance and notices; only the Principal sees fees and this page.
            </p>
          </div>
        </GradientCard>

        <div className="space-y-6">
          <GradientCard title="School details" icon={Building2}>
            <dl className="space-y-2 text-sm">
              {[["Name", SCHOOL.name], ["Address", SCHOOL.address], ["Phone", SCHOOL.phone], ["WhatsApp", `+${SCHOOL.whatsapp}`], ["UPI ID", SCHOOL.upiId], ["Hours", SCHOOL.hours], ["Academic year", SCHOOL.academicYear]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4"><dt className="text-slate-500">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
              ))}
            </dl>
            <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">These are placeholders. Update them in <code>src/lib/config.js</code> and they change on the website, receipts and WhatsApp messages.</p>
          </GradientCard>
          <GradientCard title="Fee plan (default monthly)" icon={Sparkles}>
            <ul className="space-y-1.5 text-sm">
              {PROGRAMS.map((p) => <li key={p.key} className="flex justify-between"><span>{p.emoji} {p.key} <span className="text-xs text-slate-400">({p.age})</span></span><b>{inr(p.fee)}</b></li>)}
            </ul>
            <p className="mt-3 text-xs text-slate-500">Each child's own fee can be changed on their student record.</p>
          </GradientCard>
        </div>
      </div>

      <GradientCard title="Sample data" icon={Database}>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <p className="max-w-2xl text-sm text-slate-600 dark:text-blue-100/80">
            Load a sample school (18 children, a week of attendance, two months of fees and receipts, enquiries and notices) to try every screen or demo the ERP.
            Sample records are tagged and can be removed in one click without touching real data.
          </p>
          <div className="flex shrink-0 gap-2">
            <button disabled={!!demoStep} onClick={() => demo(loadDemoData, "Load the sample school data?")} className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-4 text-sm font-bold text-white shadow-md disabled:opacity-60">
              {demoStep ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Load sample data
            </button>
            <button disabled={!!demoStep} onClick={() => demo(clearDemoData, "Remove all sample records?")} className="inline-flex h-10 items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 text-sm font-bold text-rose-600 disabled:opacity-60 dark:border-rose-400/20 dark:bg-rose-500/10">
              <Trash2 className="h-4 w-4" /> Remove sample data
            </button>
          </div>
        </div>
        {demoStep && <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-violet-600"><Loader2 className="h-4 w-4 animate-spin" /> {demoStep}</p>}
      </GradientCard>

      <p className="flex items-center gap-2 text-xs text-slate-400"><Mail className="h-3.5 w-3.5" /> Signed in as {user?.email}</p>
    </div>
  );
}
