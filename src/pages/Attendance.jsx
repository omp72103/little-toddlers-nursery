import React, { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CalendarCheck, CheckCheck, ChevronLeft, ChevronRight, Download, MessageCircle, Save } from "lucide-react";
import * as XLSX from "xlsx";
import { db, errMsg, listAll } from "@/api/base44Client";
import { PROGRAM_KEYS, SCHOOL } from "@/lib/config";
import { fmtDate, today, waLink } from "@/lib/format";
import { Avatar, EmptyState, FilterPills, GhostButton, GradientCard, Loading, PageHeader, PrimaryButton, ProgramBadge, StatCard } from "@/components/erp/ui";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const OPTS = [
  { v: "Present", s: "P", on: "bg-emerald-500 text-white shadow-[0_6px_14px_rgba(16,185,129,0.35)]" },
  { v: "Absent", s: "A", on: "bg-rose-500 text-white shadow-[0_6px_14px_rgba(244,63,94,0.35)]" },
  { v: "Late", s: "L", on: "bg-amber-500 text-white shadow-[0_6px_14px_rgba(245,158,11,0.35)]" },
  { v: "Leave", s: "Lv", on: "bg-sky-500 text-white shadow-[0_6px_14px_rgba(14,165,233,0.35)]" },
];

const shift = (d, n) => {
  const x = new Date(d + "T00:00:00");
  x.setDate(x.getDate() + n);
  return new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

function Register({ students }) {
  const qc = useQueryClient();
  const [date, setDate] = useState(today());
  const [program, setProgram] = useState(PROGRAM_KEYS[0]);
  const [marks, setMarks] = useState({});
  const [busy, setBusy] = useState(false);
  const { data: existing = [], isLoading } = useQuery({ queryKey: ["attendance", date], queryFn: () => listAll("Attendance", "student_name", { date }) });

  const kids = useMemo(() => students.filter((s) => s.status === "Active" && s.program === program), [students, program]);
  const existingByStudent = useMemo(() => Object.fromEntries(existing.map((a) => [a.student_id, a])), [existing]);

  useEffect(() => {
    setMarks(Object.fromEntries(existing.map((a) => [a.student_id, a.status])));
  }, [existing]);

  const counts = OPTS.map((o) => kids.filter((k) => marks[k.id] === o.v).length);
  const unmarked = kids.filter((k) => !marks[k.id]).length;
  const savedForClass = kids.length > 0 && kids.every((k) => existingByStudent[k.id]);

  const save = async () => {
    const toCreate = [];
    const toUpdate = [];
    kids.forEach((k) => {
      const st = marks[k.id];
      if (!st) return;
      const ex = existingByStudent[k.id];
      if (ex) { if (ex.status !== st) toUpdate.push({ id: ex.id, status: st }); }
      else toCreate.push({ date, program: k.program, student_id: k.id, student_name: k.full_name, status: st });
    });
    if (!toCreate.length && !toUpdate.length) return toast.info("Nothing new to save");
    setBusy(true);
    try {
      if (toCreate.length) await db.Attendance.bulkCreate(toCreate);
      if (toUpdate.length) await db.Attendance.bulkUpdate(toUpdate);
      toast.success(`Attendance saved for ${program} · ${fmtDate(date)}`);
      qc.invalidateQueries({ queryKey: ["attendance"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const absent = kids.filter((k) => marks[k.id] === "Absent");

  return (
    <div className="space-y-5">
      <div className="clay-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <button onClick={() => setDate(shift(date, -1))} className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 dark:border-blue-400/15 dark:bg-white/5"><ChevronLeft className="h-4 w-4" /></button>
          <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold dark:border-blue-400/15 dark:bg-[#0c1526]" />
          <button onClick={() => setDate(shift(date, 1))} disabled={date >= today()} className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 dark:border-blue-400/15 dark:bg-white/5"><ChevronRight className="h-4 w-4" /></button>
          <span className="ml-1 hidden text-sm font-semibold text-slate-500 sm:inline">{new Date(date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "long" })}</span>
        </div>
        <FilterPills value={program} onChange={setProgram} options={PROGRAM_KEYS.map((p) => ({ value: p, label: `${p} (${students.filter((s) => s.status === "Active" && s.program === p).length})` }))} />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {OPTS.map((o, i) => <StatCard key={o.v} label={o.v} value={counts[i]} tone={["green", "red", "amber", "blue"][i]} />)}
        <StatCard label="Not marked" value={unmarked} tone="violet" />
      </div>

      <GradientCard
        title={`${program} · ${fmtDate(date)}`}
        icon={CalendarCheck}
        bodyClassName="p-3 sm:p-4"
        action={
          <div className="flex gap-2">
            <button onClick={() => setMarks({ ...marks, ...Object.fromEntries(kids.map((k) => [k.id, "Present"])) })} className="inline-flex items-center gap-1 rounded-lg bg-white/20 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/30">
              <CheckCheck className="h-3.5 w-3.5" /> All present
            </button>
          </div>
        }
      >
        {isLoading ? <Loading /> : kids.length === 0 ? (
          <EmptyState title={`No children in ${program}`} hint="Add students to this class first." />
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-blue-400/10">
            {kids.map((k) => (
              <li key={k.id} className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                <span className="flex min-w-0 items-center gap-3">
                  <Avatar name={k.full_name} />
                  <span className="min-w-0">
                    <span className="block truncate font-bold">{k.full_name}</span>
                    <span className="text-xs text-slate-500">{k.admission_no}{k.allergies ? ` · ⚠ ${k.allergies}` : ""}</span>
                  </span>
                </span>
                <span className="flex gap-1.5">
                  {OPTS.map((o) => (
                    <button
                      key={o.v}
                      onClick={() => setMarks({ ...marks, [k.id]: o.v })}
                      className={`h-10 min-w-[48px] rounded-xl px-2 text-sm font-extrabold transition-all ${marks[k.id] === o.v ? o.on : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-white/5 dark:text-blue-200/70"}`}
                      title={o.v}
                    >
                      {o.s}
                    </button>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        )}
        {kids.length > 0 && (
          <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-blue-400/10">
            <p className="text-xs font-semibold text-slate-500">{savedForClass ? "✓ Saved — changes will update the register." : "Tap P / A / L / Lv for each child, then save."}</p>
            <PrimaryButton icon={Save} loading={busy} onClick={save}>Save attendance</PrimaryButton>
          </div>
        )}
      </GradientCard>

      {absent.length > 0 && (
        <div className="clay-card p-4">
          <p className="mb-3 text-sm font-bold">Let absent children's parents know</p>
          <div className="flex flex-wrap gap-2">
            {absent.map((k) => (
              <a key={k.id} target="_blank" rel="noreferrer"
                href={waLink(k.whatsapp || k.phone, `Hello, ${k.full_name} was marked absent today (${fmtDate(date)}) at ${SCHOOL.name}. We hope all is well — please let us know if they're unwell. 🙏`)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300">
                <MessageCircle className="h-4 w-4" /> {k.full_name}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MonthlyReport({ students }) {
  const [month, setMonth] = useState(today().slice(0, 7));
  const [program, setProgram] = useState("All");
  const { data = [], isLoading } = useQuery({
    queryKey: ["attendance", "month", month],
    queryFn: () => listAll("Attendance", "date", { date: { $gte: `${month}-01`, $lte: `${month}-31` } }),
  });
  const days = [...new Set(data.map((a) => a.date))].sort();
  const kids = students.filter((s) => s.status === "Active" && (program === "All" || s.program === program));
  const rows = kids.map((k) => {
    const mine = data.filter((a) => a.student_id === k.id);
    const p = mine.filter((a) => a.status === "Present" || a.status === "Late").length;
    return { k, p, a: mine.filter((a) => a.status === "Absent").length, lv: mine.filter((a) => a.status === "Leave").length, pct: mine.length ? Math.round((p / mine.length) * 100) : null };
  });
  const exportXlsx = () => {
    const ws = XLSX.utils.json_to_sheet(rows.map((r) => ({
      Name: r.k.full_name, Class: r.k.program,
      ...Object.fromEntries(days.map((d) => [d.slice(8), (data.find((a) => a.student_id === r.k.id && a.date === d)?.status || "")[0] || ""])),
      Present: r.p, Absent: r.a, Leave: r.lv, "%": r.pct ?? "",
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, month);
    XLSX.writeFile(wb, `attendance-${month}.xlsx`);
  };
  return (
    <div className="space-y-4">
      <div className="clay-card flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold dark:border-blue-400/15 dark:bg-[#0c1526]" />
          <GhostButton icon={Download} onClick={exportXlsx}>Excel register</GhostButton>
        </div>
        <FilterPills value={program} onChange={setProgram} options={["All", ...PROGRAM_KEYS]} />
      </div>
      {isLoading ? <Loading /> : (
        <div className="overflow-x-auto rounded-2xl border border-white/70 bg-white/70 shadow-sm backdrop-blur-xl dark:border-teal-400/15 dark:bg-white/[0.04]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-blue-400/10 dark:bg-blue-500/5">
                <th className="px-4 py-3">Child</th><th className="px-3 py-3">Class</th><th className="px-3 py-3 text-center">Present</th><th className="px-3 py-3 text-center">Absent</th><th className="px-3 py-3 text-center">Leave</th><th className="px-4 py-3">Attendance</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.k.id} className="border-b border-slate-100/80 last:border-0 dark:border-blue-400/5">
                  <td className="px-4 py-2.5 font-semibold">{r.k.full_name}</td>
                  <td className="px-3 py-2.5"><ProgramBadge program={r.k.program} /></td>
                  <td className="px-3 py-2.5 text-center font-bold text-emerald-600">{r.p}</td>
                  <td className="px-3 py-2.5 text-center font-bold text-rose-600">{r.a}</td>
                  <td className="px-3 py-2.5 text-center font-bold text-sky-600">{r.lv}</td>
                  <td className="px-4 py-2.5">
                    {r.pct == null ? <span className="text-xs text-slate-400">—</span> : (
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10"><div className={`h-full rounded-full ${r.pct >= 75 ? "bg-gradient-to-r from-emerald-500 to-teal-400" : "bg-gradient-to-r from-rose-500 to-orange-400"}`} style={{ width: `${r.pct}%` }} /></div>
                        <span className="text-xs font-bold">{r.pct}%</span>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="p-6 text-center text-sm text-slate-500">No children to show.</p>}
          <p className="border-t border-slate-100 px-4 py-2 text-xs text-slate-400 dark:border-blue-400/10">{days.length} school days recorded in {month}</p>
        </div>
      )}
    </div>
  );
}

export default function Attendance() {
  const { data: students = [], isLoading } = useQuery({ queryKey: ["students"], queryFn: () => listAll("Student", "full_name") });
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader icon={CalendarCheck} eyebrow="Daily register" title="Attendance" subtitle="Mark a class in under a minute, then message absent children's parents." />
      {isLoading ? <Loading /> : (
        <Tabs defaultValue="mark">
          <TabsList className="mb-4 rounded-xl bg-white/70 p-1 shadow-sm dark:bg-white/5">
            <TabsTrigger value="mark" className="rounded-lg font-bold data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-400 data-[state=active]:text-white">Mark attendance</TabsTrigger>
            <TabsTrigger value="report" className="rounded-lg font-bold data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-400 data-[state=active]:text-white">Monthly report</TabsTrigger>
          </TabsList>
          <TabsContent value="mark"><Register students={students} /></TabsContent>
          <TabsContent value="report"><MonthlyReport students={students} /></TabsContent>
        </Tabs>
      )}
    </div>
  );
}
