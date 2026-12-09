import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  AlertTriangle, ArrowUpRight, CalendarCheck, CalendarClock, IndianRupee, LayoutDashboard, Megaphone,
  PhoneCall, Pin, RefreshCw, UserPlus, Users, Wallet, Baby, Receipt, MessageCircle,
} from "lucide-react";
import StatCourseCard from "@/components/erp/StatCourseCard";
import { GradientCard, PageHeader, ProgramBadge, SectionLabel, StatusBadge, EmptyState } from "@/components/erp/ui";
import { listAll } from "@/api/base44Client";
import { useAuth } from "@/lib/auth";
import { PROGRAM_KEYS, SCHOOL } from "@/lib/config";
import { fmtDate, inr, today } from "@/lib/format";

const PROGRAM_COLORS = { Playgroup: "#f472b6", Nursery: "#f59e0b", LKG: "#10b981", UKG: "#0ea5e9", Daycare: "#8b5cf6" };

function useDashboard(isAdmin) {
  return useQuery({
    queryKey: ["dashboard", isAdmin],
    queryFn: async () => {
      const [students, enquiries, attendance, notices] = await Promise.all([
        listAll("Student"),
        listAll("Enquiry"),
        listAll("Attendance", "-date", { date: { $gte: new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10) } }),
        listAll("Notice"),
      ]);
      let invoices = [], payments = [];
      if (isAdmin) [invoices, payments] = await Promise.all([listAll("FeeInvoice"), listAll("Payment", "-paid_on")]);
      return { students, enquiries, attendance, notices, invoices, payments };
    },
  });
}

const QUICK = [
  { title: "Add an enquiry", desc: "Log a walk-in or phone call", url: "/app/enquiries", icon: PhoneCall, grad: "from-violet-600 to-purple-400" },
  { title: "Admit a child", desc: "Create a student record", url: "/app/students", icon: UserPlus, grad: "from-sky-600 to-blue-400" },
  { title: "Take attendance", desc: "Mark today's register in seconds", url: "/app/attendance", icon: CalendarCheck, grad: "from-emerald-600 to-teal-400" },
  { title: "Collect fees", desc: "UPI / cash with instant receipt", url: "/app/fees", icon: Wallet, grad: "from-amber-600 to-orange-400", admin: true },
  { title: "Send a notice", desc: "WhatsApp parents in one tap", url: "/app/notices", icon: MessageCircle, grad: "from-rose-600 to-pink-400" },
  { title: "Fee dues", desc: "See who still has to pay", url: "/app/fees", icon: AlertTriangle, grad: "from-red-600 to-rose-400", admin: true },
];

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const { data, isFetching, refetch, dataUpdatedAt, isLoading } = useDashboard(isAdmin);
  const d = data || { students: [], enquiries: [], attendance: [], notices: [], invoices: [], payments: [] };

  const active = d.students.filter((s) => s.status === "Active");
  const byProgram = PROGRAM_KEYS.map((p) => ({ name: p, value: active.filter((s) => s.program === p).length }));
  const openEnq = d.enquiries.filter((e) => !["Admitted", "Lost"].includes(e.status));
  const followUps = openEnq.filter((e) => e.follow_up_date && e.follow_up_date <= today());
  const newEnq = d.enquiries.filter((e) => e.status === "New");
  const todayAtt = d.attendance.filter((a) => a.date === today());
  const presentToday = todayAtt.filter((a) => a.status === "Present" || a.status === "Late").length;
  const attPct = todayAtt.length ? Math.round((presentToday / todayAtt.length) * 100) : 0;

  const month = today().slice(0, 7);
  const monthPayments = d.payments.filter((p) => (p.paid_on || "").startsWith(month));
  const collectedMonth = monthPayments.reduce((s, p) => s + Number(p.amount || 0), 0);
  const collectedToday = d.payments.filter((p) => p.paid_on === today()).reduce((s, p) => s + Number(p.amount || 0), 0);
  const liveInv = d.invoices.filter((i) => i.status !== "Cancelled");
  const billed = liveInv.reduce((s, i) => s + Number(i.amount || 0) - Number(i.discount || 0), 0);
  const paid = liveInv.reduce((s, i) => s + Number(i.paid_amount || 0), 0);
  const outstanding = Math.max(0, billed - paid);
  const collectedPct = billed ? Math.round((paid / billed) * 100) : 0;
  const dueCount = liveInv.filter((i) => i.status === "Due" || i.status === "Partial").length;

  // attendance trend (last 7 school days with data)
  const days = [...new Set(d.attendance.map((a) => a.date))].sort().slice(-7);
  const trend = days.map((day) => {
    const rows = d.attendance.filter((a) => a.date === day);
    const p = rows.filter((a) => a.status === "Present" || a.status === "Late").length;
    return { name: new Date(day + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric" }), pct: rows.length ? Math.round((p / rows.length) * 100) : 0 };
  });

  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="mx-auto max-w-7xl space-y-8 rounded-3xl bg-gradient-to-br from-white via-white to-blue-50/60 p-5 shadow-sm ring-1 ring-slate-100/80 dark:from-[#0c1526]/70 dark:via-[#0c1526]/60 dark:to-[#0b1a33]/60 dark:ring-teal-400/10 md:p-7">
      <PageHeader
        icon={LayoutDashboard}
        eyebrow={`${greet}, ${(user?.full_name || "").split(" ")[0] || "there"}`}
        title={isAdmin ? "Principal's Control Center" : "Classroom Control Center"}
        subtitle={`${SCHOOL.name} · ${user?.roleLabel} · AY ${SCHOOL.academicYear}`}
        actions={
          <>
            {dataUpdatedAt > 0 && <span className="hidden text-xs font-medium text-slate-400 sm:inline">Updated {new Date(dataUpdatedAt).toLocaleTimeString("en-IN")}</span>}
            <button onClick={() => refetch()} className="inline-flex items-center rounded-xl border border-blue-100 bg-white/80 px-3 py-2 text-sm font-bold text-blue-700 shadow-sm backdrop-blur-xl hover:bg-blue-50 dark:border-blue-400/20 dark:bg-blue-500/10 dark:text-blue-300">
              <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} /> Refresh
            </button>
          </>
        }
      />

      {!isLoading && d.students.length === 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-sm font-semibold text-amber-800 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-200">
          No children added yet. {isAdmin ? <>Add your first student, or load sample data from <Link to="/app/team" className="underline">Team &amp; settings</Link> to explore.</> : "Ask the principal to add students."}
        </div>
      )}

      <div>
        <SectionLabel>School overview</SectionLabel>
        <div className="-mx-1 mt-3 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3 xl:grid-cols-4">
          <StatCourseCard index={0} accent="blue" icon={Baby} title="Children enrolled" value={active.length}
            progressPct={100} breakdown={[{ label: "classes", value: byProgram.filter((b) => b.value).length }]}
            footerIcon={Users} footerText="View students" link="/app/students" />
          <StatCourseCard index={1} accent="green" icon={CalendarCheck} title="Present today" value={presentToday}
            progressPct={attPct} breakdown={[{ label: "marked", value: todayAtt.length }]}
            footerIcon={CalendarCheck} footerText={todayAtt.length ? `${attPct}% attendance` : "Not marked yet"} link="/app/attendance" />
          <StatCourseCard index={2} accent="violet" icon={PhoneCall} title="Open enquiries" value={openEnq.length}
            progressPct={openEnq.length ? Math.round(((openEnq.length - followUps.length) / openEnq.length) * 100) : 100}
            breakdown={[{ label: "new", value: newEnq.length }, { label: "follow-ups", value: followUps.length }]}
            footerIcon={CalendarClock} footerText={`${followUps.length} follow-ups due`} link="/app/enquiries" />
          {isAdmin && (
            <StatCourseCard index={3} accent="orange" icon={IndianRupee} title="Collected this month" value={inr(collectedMonth)}
              progressPct={collectedPct} breakdown={[{ label: "receipts", value: monthPayments.length }]}
              footerIcon={AlertTriangle} footerText={`${inr(outstanding)} due`} link="/app/fees" />
          )}
        </div>
      </div>

      <div>
        <SectionLabel>Quick actions</SectionLabel>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK.filter((a) => isAdmin || !a.admin).map((a, i) => (
            <motion.div key={a.title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }} whileHover={{ y: -4 }}>
              <Link to={a.url} className="group flex items-center gap-4 rounded-2xl border border-white/70 bg-white/70 p-4 shadow-[0_8px_30px_rgba(37,99,235,0.07)] backdrop-blur-xl transition-shadow hover:shadow-[0_14px_36px_rgba(37,99,235,0.14)] dark:border-teal-400/15 dark:bg-white/[0.05]">
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${a.grad} text-white shadow-md`}>
                  <a.icon className="h-6 w-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-slate-800 dark:text-blue-50">{a.title}</span>
                  <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{a.desc}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      <div>
        <SectionLabel>Activity & insights</SectionLabel>
        <div className="mt-3 grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {isAdmin && (
              <GradientCard title="Fee collection" icon={Wallet} action={<Link to="/app/fees" className="rounded-lg bg-white/20 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/30">Collect fee</Link>}>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[["Collected today", inr(collectedToday), "text-emerald-600"], ["Billed (all time)", inr(billed), "text-slate-800 dark:text-blue-50"], ["Outstanding", inr(outstanding), "text-rose-600"]].map(([l, v, c]) => (
                    <div key={l} className="rounded-xl bg-slate-50/80 p-3 dark:bg-blue-500/5">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{l}</p>
                      <p className={`font-heading text-xl font-extrabold ${c}`}>{v}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-blue-500/10">
                  <motion.div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" initial={{ width: 0 }} animate={{ width: `${collectedPct}%` }} transition={{ duration: 0.9 }} />
                </div>
                <div className="mt-2 flex justify-between text-xs font-medium text-slate-500">
                  <span>{collectedPct}% of billed fees collected</span>
                  <span>{dueCount} invoices pending</span>
                </div>
                <p className="mb-2 mt-5 text-xs font-bold uppercase tracking-wide text-slate-400">Recent receipts</p>
                {d.payments.length === 0 ? (
                  <p className="text-sm text-slate-500">No payments recorded yet.</p>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-blue-400/10">
                    {d.payments.slice(0, 5).map((p) => (
                      <li key={p.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                        <span className="flex min-w-0 items-center gap-2">
                          <Receipt className="h-4 w-4 shrink-0 text-emerald-500" />
                          <span className="truncate font-semibold">{p.student_name}</span>
                          <span className="hidden text-xs text-slate-400 sm:inline">{p.receipt_no} · {p.mode}</span>
                        </span>
                        <span className="shrink-0 font-bold">{inr(p.amount)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </GradientCard>
            )}

            <GradientCard title="Attendance trend" icon={CalendarCheck} action={<Link to="/app/attendance" className="rounded-lg bg-white/20 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/30">Mark today</Link>}>
              {trend.length === 0 ? (
                <EmptyState title="No attendance yet" hint="Mark today's register to see the trend." icon={CalendarCheck} />
              ) : (
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={trend} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                      <defs>
                        <linearGradient id="attg" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0" stopColor="#22d3ee" />
                          <stop offset="1" stopColor="#2563eb" />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
                      <YAxis domain={[0, 100]} tickLine={false} axisLine={false} fontSize={12} unit="%" />
                      <Tooltip cursor={{ fill: "rgba(37,99,235,0.06)" }} formatter={(v) => [`${v}%`, "Present"]} contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 8px 24px rgba(15,23,42,.12)" }} />
                      <Bar dataKey="pct" fill="url(#attg)" radius={[8, 8, 0, 0]} maxBarSize={44} isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </GradientCard>
          </div>

          <div className="space-y-6">
            <GradientCard title="Children by class" icon={Baby} bodyClassName="p-4">
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byProgram} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                    <XAxis type="number" hide allowDecimals={false} />
                    <YAxis type="category" dataKey="name" width={72} tickLine={false} axisLine={false} fontSize={12} />
                    <Tooltip cursor={{ fill: "rgba(37,99,235,0.06)" }} contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 8px 24px rgba(15,23,42,.12)" }} />
                    <Bar dataKey="value" name="Children" radius={[0, 8, 8, 0]} maxBarSize={22}>
                      {byProgram.map((b) => <Cell key={b.name} fill={PROGRAM_COLORS[b.name]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GradientCard>

            <GradientCard title="Follow-ups due" icon={PhoneCall} bodyClassName="p-3" action={<Link to="/app/enquiries" className="rounded-lg bg-white/20 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/30">All</Link>}>
              {(followUps.length ? followUps : newEnq).length === 0 ? (
                <p className="p-2 text-sm text-slate-500">No calls due — nice work!</p>
              ) : (
                <ul className="space-y-2">
                  {(followUps.length ? followUps : newEnq).slice(0, 5).map((e) => (
                    <li key={e.id} className="flex items-center justify-between gap-2 rounded-xl bg-blue-50/50 p-3 dark:bg-blue-500/10">
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">{e.child_name} <span className="font-normal text-slate-500">({e.parent_name})</span></span>
                        <span className="text-xs text-slate-500">{e.phone} · {e.follow_up_date ? `due ${fmtDate(e.follow_up_date)}` : "new"}</span>
                      </span>
                      {e.program ? <ProgramBadge program={e.program} /> : <StatusBadge status={e.status} />}
                    </li>
                  ))}
                </ul>
              )}
            </GradientCard>

            <GradientCard title="Notice board" icon={Megaphone} bodyClassName="p-3" action={<Link to="/app/notices" className="rounded-lg bg-white/20 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/30">All</Link>}>
              {d.notices.length === 0 ? (
                <p className="p-2 text-sm text-slate-500">No notices yet.</p>
              ) : (
                <ul className="space-y-2">
                  {[...d.notices].sort((a, b) => Number(b.pinned) - Number(a.pinned)).slice(0, 4).map((n) => (
                    <li key={n.id} className="rounded-xl bg-blue-50/50 p-3 dark:bg-blue-500/10">
                      <p className="flex items-center gap-1 text-sm font-semibold">{n.pinned && <Pin className="h-3.5 w-3.5 text-amber-500" />}{n.title}</p>
                      <p className="text-xs text-slate-500">{n.category} · {fmtDate(n.event_date || n.created_date)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </GradientCard>
          </div>
        </div>
      </div>
    </div>
  );
}
