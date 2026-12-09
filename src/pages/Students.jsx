import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AlertTriangle, Baby, CalendarCheck, Download, HeartPulse, MessageCircle, Pencil, Phone, Plus, ShieldCheck, Trash2, Users } from "lucide-react";
import * as XLSX from "xlsx";
import { db, errMsg, listAll } from "@/api/base44Client";
import { useAuth } from "@/lib/auth";
import { PROGRAM_KEYS, programFee } from "@/lib/config";
import { ageFrom, fmtDate, inr, nextNo, today, waLink } from "@/lib/format";
import {
  Avatar, DataTable, EmptyState, Field, FilterPills, GhostButton, Loading, Modal, PageHeader, PrimaryButton, ProgramBadge,
  SearchBox, SelectInput, StatusBadge, TextArea, TextInput,
} from "@/components/erp/ui";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

function StudentForm({ initial, onDone, existingNos }) {
  const qc = useQueryClient();
  const [f, setF] = useState(() => ({
    status: "Active",
    admission_date: today(),
    program: "Nursery",
    monthly_fee: programFee("Nursery"),
    admission_no: nextNo(`LTN-${new Date().getFullYear()}`, existingNos),
    ...initial,
  }));
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { id, created_date, updated_date, created_by_id, created_by, ...rec } = f; // eslint-disable-line no-unused-vars
      rec.monthly_fee = Number(rec.monthly_fee || 0);
      Object.keys(rec).forEach((k) => (rec[k] === "" || rec[k] == null) && delete rec[k]);
      if (id) await db.Student.update(id, rec);
      else await db.Student.create(rec);
      toast.success(id ? "Student updated" : `${rec.full_name} added 🎉`);
      qc.invalidateQueries();
      onDone?.();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };
  const H = ({ children }) => <p className="pt-2 text-[11px] font-bold uppercase tracking-[0.15em] text-blue-600 sm:col-span-2 dark:text-cyan-300">{children}</p>;
  return (
    <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
      <H>Child</H>
      <Field label="Full name" required><TextInput required value={f.full_name || ""} onChange={set("full_name")} /></Field>
      <Field label="Admission no."><TextInput value={f.admission_no || ""} onChange={set("admission_no")} /></Field>
      <Field label="Date of birth" hint={f.dob ? `Age ${ageFrom(f.dob)}` : undefined}><TextInput type="date" value={f.dob || ""} onChange={set("dob")} /></Field>
      <Field label="Gender"><SelectInput placeholder="—" options={["Girl", "Boy"]} value={f.gender || ""} onChange={set("gender")} /></Field>
      <Field label="Class / program" required>
        <SelectInput options={PROGRAM_KEYS} value={f.program} onChange={(e) => setF({ ...f, program: e.target.value, monthly_fee: f.id ? f.monthly_fee : programFee(e.target.value) })} />
      </Field>
      <Field label="Monthly fee (₹)"><TextInput type="number" min="0" value={f.monthly_fee ?? ""} onChange={set("monthly_fee")} /></Field>
      <Field label="Admission date"><TextInput type="date" value={f.admission_date || ""} onChange={set("admission_date")} /></Field>
      <Field label="Status"><SelectInput options={["Active", "Left", "Graduated"]} value={f.status} onChange={set("status")} /></Field>

      <H>Parents</H>
      <Field label="Father's name"><TextInput value={f.father_name || ""} onChange={set("father_name")} /></Field>
      <Field label="Mother's name"><TextInput value={f.mother_name || ""} onChange={set("mother_name")} /></Field>
      <Field label="Phone" required><TextInput required inputMode="tel" value={f.phone || ""} onChange={set("phone")} /></Field>
      <Field label="WhatsApp number" hint="Used for notices and fee reminders"><TextInput inputMode="tel" value={f.whatsapp || ""} onChange={set("whatsapp")} placeholder="Same as phone" /></Field>
      <Field label="Email"><TextInput type="email" value={f.email || ""} onChange={set("email")} /></Field>
      <Field label="Address"><TextInput value={f.address || ""} onChange={set("address")} /></Field>

      <H>Safety & health</H>
      <Field label="Authorised to pick up" className="sm:col-span-2" hint="Names and relation, e.g. Mother, Father, Grandmother (Asha)"><TextInput value={f.authorised_pickups || ""} onChange={set("authorised_pickups")} /></Field>
      <Field label="Emergency contact"><TextInput value={f.emergency_contact || ""} onChange={set("emergency_contact")} /></Field>
      <Field label="Blood group"><SelectInput placeholder="—" options={["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]} value={f.blood_group || ""} onChange={set("blood_group")} /></Field>
      <Field label="Allergies" className="sm:col-span-2"><TextInput value={f.allergies || ""} onChange={set("allergies")} placeholder="e.g. peanuts, milk" /></Field>
      <Field label="Medical notes" className="sm:col-span-2"><TextArea value={f.medical_notes || ""} onChange={set("medical_notes")} /></Field>
      <div className="flex justify-end sm:col-span-2">
        <PrimaryButton loading={busy}>{f.id ? "Save changes" : "Add student"}</PrimaryButton>
      </div>
    </form>
  );
}

function Profile({ s, onEdit, onClose }) {
  const { isAdmin } = useAuth();
  const { data: att = [] } = useQuery({ queryKey: ["att-student", s.id], queryFn: () => listAll("Attendance", "-date", { student_id: s.id }) });
  const { data: inv = [] } = useQuery({ queryKey: ["inv-student", s.id], enabled: isAdmin, queryFn: () => listAll("FeeInvoice", "-created_date", { student_id: s.id }) });
  const present = att.filter((a) => a.status === "Present" || a.status === "Late").length;
  const pct = att.length ? Math.round((present / att.length) * 100) : null;
  const due = inv.filter((i) => i.status !== "Cancelled").reduce((t, i) => t + Number(i.amount || 0) - Number(i.discount || 0) - Number(i.paid_amount || 0), 0);
  const Row = ({ l, v }) => (
    <div className="flex justify-between gap-4 border-b border-slate-100 py-2 text-sm last:border-0 dark:border-blue-400/10">
      <span className="text-slate-500">{l}</span><span className="text-right font-semibold">{v || "—"}</span>
    </div>
  );
  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 p-5 text-white">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
        <div className="flex items-center gap-4">
          <Avatar name={s.full_name} className="h-16 w-16 rounded-2xl text-xl ring-4 ring-white/30" />
          <div className="min-w-0">
            <p className="font-heading text-2xl font-extrabold">{s.full_name}</p>
            <p className="text-sm text-white/80">{s.admission_no} · {s.program} · {s.dob ? ageFrom(s.dob) : "age —"}</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-white/15 p-2"><p className="text-[10px] font-bold uppercase opacity-80">Attendance</p><p className="text-lg font-extrabold">{pct == null ? "—" : `${pct}%`}</p></div>
          <div className="rounded-xl bg-white/15 p-2"><p className="text-[10px] font-bold uppercase opacity-80">Monthly fee</p><p className="text-lg font-extrabold">{inr(s.monthly_fee)}</p></div>
          <div className="rounded-xl bg-white/15 p-2"><p className="text-[10px] font-bold uppercase opacity-80">Fees due</p><p className="text-lg font-extrabold">{isAdmin ? inr(due) : "—"}</p></div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <a href={`tel:${s.phone}`} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-blue-50 px-3 text-sm font-bold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"><Phone className="h-4 w-4" /> Call</a>
        <a href={waLink(s.whatsapp || s.phone, `Hello, this is ${"Little Toddlers Nursery"} regarding ${s.full_name}.`)} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-50 px-3 text-sm font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
        <button onClick={() => { onClose(); onEdit(s); }} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-violet-50 px-3 text-sm font-bold text-violet-700 dark:bg-violet-500/10 dark:text-violet-300"><Pencil className="h-4 w-4" /> Edit</button>
      </div>
      {(s.allergies || s.medical_notes) && (
        <div className="flex gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-200">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <div><p className="font-bold">Health alert</p><p>{[s.allergies && `Allergies: ${s.allergies}`, s.medical_notes].filter(Boolean).join(" · ")}</p></div>
        </div>
      )}
      <div className="clay-card p-4">
        <p className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-400"><Users className="h-4 w-4" /> Family</p>
        <Row l="Father" v={s.father_name} /><Row l="Mother" v={s.mother_name} /><Row l="Phone" v={s.phone} /><Row l="WhatsApp" v={s.whatsapp} /><Row l="Email" v={s.email} /><Row l="Address" v={s.address} />
      </div>
      <div className="clay-card p-4">
        <p className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-400"><ShieldCheck className="h-4 w-4" /> Safety</p>
        <Row l="Authorised pickup" v={s.authorised_pickups} /><Row l="Emergency contact" v={s.emergency_contact} />
      </div>
      <div className="clay-card p-4">
        <p className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-400"><HeartPulse className="h-4 w-4" /> Health & admission</p>
        <Row l="Blood group" v={s.blood_group} /><Row l="Date of birth" v={fmtDate(s.dob)} /><Row l="Admitted on" v={fmtDate(s.admission_date)} /><Row l="Status" v={<StatusBadge status={s.status} />} />
      </div>
      <div className="clay-card p-4">
        <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-400"><CalendarCheck className="h-4 w-4" /> Recent attendance</p>
        {att.length === 0 ? <p className="text-sm text-slate-500">No attendance marked yet.</p> : (
          <div className="flex flex-wrap gap-1.5">
            {att.slice(0, 20).map((a) => (
              <span key={a.id} title={`${fmtDate(a.date)} · ${a.status}`} className={`grid h-8 w-8 place-items-center rounded-lg text-[10px] font-extrabold ${a.status === "Present" ? "bg-emerald-100 text-emerald-700" : a.status === "Absent" ? "bg-rose-100 text-rose-700" : a.status === "Late" ? "bg-amber-100 text-amber-700" : "bg-sky-100 text-sky-700"}`}>
                {new Date(a.date + "T00:00:00").getDate()}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Students() {
  const qc = useQueryClient();
  const { isAdmin } = useAuth();
  const { data = [], isLoading } = useQuery({ queryKey: ["students"], queryFn: () => listAll("Student", "full_name") });
  const [program, setProgram] = useState("All");
  const [status, setStatus] = useState("Active");
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState(null);
  const [view, setView] = useState(null);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return data.filter((x) =>
      (program === "All" || x.program === program) &&
      (status === "All" || x.status === status) &&
      (!s || [x.full_name, x.admission_no, x.father_name, x.mother_name, x.phone].some((v) => String(v || "").toLowerCase().includes(s)))
    );
  }, [data, program, status, q]);

  const remove = async (s) => {
    if (!confirm(`Delete ${s.full_name}'s record? You can restore it from the Base44 dashboard.`)) return;
    try { await db.Student.delete(s.id); qc.invalidateQueries({ queryKey: ["students"] }); } catch (e) { toast.error(errMsg(e)); }
  };

  const exportXlsx = () => {
    const ws = XLSX.utils.json_to_sheet(rows.map((s) => ({
      "Adm. no": s.admission_no, Name: s.full_name, Class: s.program, DOB: s.dob, Gender: s.gender, Father: s.father_name, Mother: s.mother_name,
      Phone: s.phone, WhatsApp: s.whatsapp, Address: s.address, Allergies: s.allergies, "Blood group": s.blood_group, "Monthly fee": s.monthly_fee, Status: s.status,
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Students");
    XLSX.writeFile(wb, `students-${today()}.xlsx`);
  };

  const columns = [
    { key: "name", label: "Child", render: (s) => (
      <div className="flex items-center gap-3">
        <Avatar name={s.full_name} />
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 font-bold">{s.full_name} {s.allergies && <AlertTriangle className="h-3.5 w-3.5 text-rose-500" title={`Allergy: ${s.allergies}`} />}</p>
          <p className="text-xs text-slate-500">{s.admission_no || "—"} · {s.dob ? ageFrom(s.dob) : "age —"}</p>
        </div>
      </div>
    ) },
    { key: "program", label: "Class", render: (s) => <ProgramBadge program={s.program} /> },
    { key: "parent", label: "Parents", render: (s) => (
      <div><p className="font-semibold">{s.mother_name || s.father_name || "—"}</p><p className="text-xs text-slate-500">{s.phone}</p></div>
    ) },
    { key: "fee", label: "Monthly fee", hideOnMobile: true, render: (s) => <span className="font-semibold">{inr(s.monthly_fee)}</span> },
    { key: "status", label: "Status", render: (s) => <StatusBadge status={s.status} /> },
    { key: "act", label: "", className: "text-right", render: (s) => (
      <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
        <a href={waLink(s.whatsapp || s.phone, `Hello, this is Little Toddlers Nursery regarding ${s.full_name}.`)} target="_blank" rel="noreferrer" title="WhatsApp parent" className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-500/10"><MessageCircle className="h-4 w-4" /></a>
        <button onClick={() => setEdit(s)} title="Edit" className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-500/10"><Pencil className="h-4 w-4" /></button>
        {isAdmin && <button onClick={() => remove(s)} title="Delete" className="grid h-8 w-8 place-items-center rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-500/10"><Trash2 className="h-4 w-4" /></button>}
      </div>
    ) },
  ];

  const activeCount = data.filter((s) => s.status === "Active").length;

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader icon={Baby} eyebrow="Children" title="Students" subtitle={`${activeCount} children enrolled across ${new Set(data.filter((s) => s.status === "Active").map((s) => s.program)).size} classes`}
        actions={<>
          <GhostButton icon={Download} onClick={exportXlsx}>Excel</GhostButton>
          <PrimaryButton icon={Plus} onClick={() => setEdit({})}>Add student</PrimaryButton>
        </>} />
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <FilterPills value={program} onChange={setProgram} options={["All", ...PROGRAM_KEYS].map((p) => ({ value: p, label: p === "All" ? `All (${data.filter((s) => status === "All" || s.status === status).length})` : `${p} (${data.filter((s) => s.program === p && (status === "All" || s.status === status)).length})` }))} />
          <SelectInput options={["Active", "Left", "Graduated", "All"]} value={status} onChange={(e) => setStatus(e.target.value)} className="h-9 w-36 text-xs" />
        </div>
        <SearchBox value={q} onChange={setQ} placeholder="Search name, adm. no, parent…" className="lg:w-72" />
      </div>
      {isLoading ? <Loading /> : (
        <DataTable columns={columns} rows={rows} onRowClick={setView}
          empty={<EmptyState title="No students found" hint="Add a child, or admit one straight from an enquiry." icon={Baby} action={<PrimaryButton icon={Plus} onClick={() => setEdit({})}>Add student</PrimaryButton>} />} />
      )}

      <Modal open={!!edit} onOpenChange={(o) => !o && setEdit(null)} title={edit?.id ? `Edit · ${edit.full_name}` : "Add a student"} wide>
        {edit && <StudentForm initial={edit} existingNos={data.map((s) => s.admission_no)} onDone={() => setEdit(null)} />}
      </Modal>
      <Sheet open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader><SheetTitle className="font-heading">Student profile</SheetTitle></SheetHeader>
          <div className="mt-4">{view && <Profile s={view} onEdit={setEdit} onClose={() => setView(null)} />}</div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
