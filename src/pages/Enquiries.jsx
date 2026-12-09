import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CalendarClock, Download, MessageCircle, Phone, PhoneCall, Plus, Trash2, UserPlus } from "lucide-react";
import * as XLSX from "xlsx";
import { db, errMsg, listAll } from "@/api/base44Client";
import { useAuth } from "@/lib/auth";
import { PROGRAM_KEYS, SCHOOL, programFee } from "@/lib/config";
import { ageFrom, fmtDate, nextNo, today, waLink } from "@/lib/format";
import {
  DataTable, Field, FilterPills, GhostButton, Loading, Modal, PageHeader, PrimaryButton, ProgramBadge, SearchBox,
  SelectInput, StatCard, TextArea, TextInput, EmptyState,
} from "@/components/erp/ui";

const STATUSES = ["New", "Contacted", "Visit scheduled", "Admitted", "Lost"];
const SOURCES = ["Website", "Walk-in", "Phone", "Referral", "JustDial", "Social media"];

export function EnquiryForm({ initial, onDone }) {
  const qc = useQueryClient();
  const [f, setF] = useState(() => ({ status: "New", source: "Walk-in", ...initial }));
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { id, created_date, updated_date, created_by_id, created_by, ...rec } = f; // eslint-disable-line no-unused-vars
      Object.keys(rec).forEach((k) => (rec[k] === "" || rec[k] == null) && delete rec[k]);
      if (id) await db.Enquiry.update(id, rec);
      else await db.Enquiry.create(rec);
      toast.success(id ? "Enquiry updated" : "Enquiry added");
      qc.invalidateQueries({ queryKey: ["enquiries"] });
      onDone?.();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
      <Field label="Parent / guardian" required><TextInput required value={f.parent_name || ""} onChange={set("parent_name")} /></Field>
      <Field label="Phone / WhatsApp" required><TextInput required value={f.phone || ""} onChange={set("phone")} inputMode="tel" /></Field>
      <Field label="Child's name" required><TextInput required value={f.child_name || ""} onChange={set("child_name")} /></Field>
      <Field label="Date of birth" hint={f.child_dob ? `Age ${ageFrom(f.child_dob)}` : undefined}><TextInput type="date" value={f.child_dob || ""} onChange={set("child_dob")} /></Field>
      <Field label="Program"><SelectInput placeholder="—" options={PROGRAM_KEYS} value={f.program || ""} onChange={set("program")} /></Field>
      <Field label="Source"><SelectInput options={SOURCES} value={f.source || ""} onChange={set("source")} /></Field>
      <Field label="Status"><SelectInput options={STATUSES} value={f.status || "New"} onChange={set("status")} /></Field>
      <Field label="Next follow-up"><TextInput type="date" value={f.follow_up_date || ""} onChange={set("follow_up_date")} /></Field>
      <Field label="Email" className="sm:col-span-2"><TextInput type="email" value={f.email || ""} onChange={set("email")} /></Field>
      <Field label="Parent's message" className="sm:col-span-2"><TextArea value={f.message || ""} onChange={set("message")} /></Field>
      <Field label="Office notes" className="sm:col-span-2"><TextArea value={f.notes || ""} onChange={set("notes")} placeholder="Call notes, visit date, fee discussed…" /></Field>
      <div className="flex justify-end gap-2 sm:col-span-2">
        <PrimaryButton loading={busy}>{f.id ? "Save changes" : "Add enquiry"}</PrimaryButton>
      </div>
    </form>
  );
}

export default function Enquiries() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { data = [], isLoading } = useQuery({ queryKey: ["enquiries"], queryFn: () => listAll("Enquiry") });
  const [status, setStatus] = useState("Open");
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState(null);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return data.filter((e) => {
      if (status === "Open" && ["Admitted", "Lost"].includes(e.status)) return false;
      if (status === "Due" && !(e.follow_up_date && e.follow_up_date <= today() && !["Admitted", "Lost"].includes(e.status))) return false;
      if (!["Open", "Due", "All"].includes(status) && e.status !== status) return false;
      return !s || [e.child_name, e.parent_name, e.phone, e.email].some((x) => String(x || "").toLowerCase().includes(s));
    });
  }, [data, status, q]);

  const counts = useMemo(() => ({
    open: data.filter((e) => !["Admitted", "Lost"].includes(e.status)).length,
    due: data.filter((e) => e.follow_up_date && e.follow_up_date <= today() && !["Admitted", "Lost"].includes(e.status)).length,
    admitted: data.filter((e) => e.status === "Admitted").length,
  }), [data]);
  const conv = data.length ? Math.round((counts.admitted / data.length) * 100) : 0;

  const setStatusOf = async (e, s) => {
    try {
      await db.Enquiry.update(e.id, { status: s });
      qc.invalidateQueries({ queryKey: ["enquiries"] });
    } catch (err) { toast.error(errMsg(err)); }
  };

  const admit = async (e) => {
    if (!confirm(`Admit ${e.child_name} and create a student record?`)) return;
    try {
      const all = await listAll("Student");
      const program = e.program || "Nursery";
      await db.Student.create({
        admission_no: nextNo(`LTN-${new Date().getFullYear()}`, all.map((s) => s.admission_no)),
        full_name: e.child_name, dob: e.child_dob, program, status: "Active", admission_date: today(),
        phone: e.phone, whatsapp: e.phone, email: e.email, father_name: e.parent_name, monthly_fee: programFee(program),
        authorised_pickups: e.parent_name, enquiry_id: e.id,
      });
      await db.Enquiry.update(e.id, { status: "Admitted" });
      qc.invalidateQueries();
      toast.success(`${e.child_name} admitted 🎉`, { action: { label: "Open students", onClick: () => navigate("/app/students") } });
    } catch (err) { toast.error(errMsg(err)); }
  };

  const remove = async (e) => {
    if (!confirm("Delete this enquiry?")) return;
    try { await db.Enquiry.delete(e.id); qc.invalidateQueries({ queryKey: ["enquiries"] }); } catch (err) { toast.error(errMsg(err)); }
  };

  const exportXlsx = () => {
    const ws = XLSX.utils.json_to_sheet(rows.map((e) => ({
      Date: fmtDate(e.created_date), Child: e.child_name, DOB: e.child_dob, Program: e.program, Parent: e.parent_name, Phone: e.phone,
      Email: e.email, Source: e.source, Status: e.status, "Follow-up": e.follow_up_date, Notes: e.notes,
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Enquiries");
    XLSX.writeFile(wb, `enquiries-${today()}.xlsx`);
  };

  const columns = [
    { key: "child", label: "Child", render: (e) => (
      <div>
        <p className="font-bold">{e.child_name}</p>
        <p className="text-xs text-slate-500">{e.child_dob ? `Age ${ageFrom(e.child_dob)}` : "—"} · {fmtDate(e.created_date)}</p>
      </div>
    ) },
    { key: "program", label: "Program", render: (e) => (e.program ? <ProgramBadge program={e.program} /> : "—") },
    { key: "parent", label: "Parent", render: (e) => (
      <div>
        <p className="font-semibold">{e.parent_name}</p>
        <p className="text-xs text-slate-500">{e.phone}</p>
      </div>
    ) },
    { key: "source", label: "Source", hideOnMobile: true, render: (e) => <span className="text-xs font-semibold text-slate-500">{e.source || "—"}</span> },
    { key: "status", label: "Status", render: (e) => (
      <select value={e.status || "New"} onClick={(ev) => ev.stopPropagation()} onChange={(ev) => setStatusOf(e, ev.target.value)} className="rounded-full border-0 bg-transparent p-0 text-xs font-bold focus:ring-0">
        {STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
    ) },
    { key: "follow", label: "Follow-up", render: (e) => (
      e.follow_up_date ? <span className={`text-xs font-bold ${e.follow_up_date <= today() && !["Admitted", "Lost"].includes(e.status) ? "text-rose-600" : "text-slate-500"}`}>{fmtDate(e.follow_up_date)}</span> : <span className="text-xs text-slate-400">—</span>
    ) },
    { key: "act", label: "", className: "text-right", render: (e) => (
      <div className="flex justify-end gap-1" onClick={(ev) => ev.stopPropagation()}>
        <a href={`tel:${e.phone}`} title="Call" className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-500/10"><Phone className="h-4 w-4" /></a>
        <a href={waLink(e.phone, `Hello ${e.parent_name}, thank you for your enquiry about ${e.child_name} at ${SCHOOL.name}. When would be a good time to visit the school?`)} target="_blank" rel="noreferrer" title="WhatsApp" className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-500/10"><MessageCircle className="h-4 w-4" /></a>
        {e.status !== "Admitted" && <button onClick={() => admit(e)} title="Admit" className="grid h-8 w-8 place-items-center rounded-lg bg-violet-50 text-violet-600 hover:bg-violet-100 dark:bg-violet-500/10"><UserPlus className="h-4 w-4" /></button>}
        {isAdmin && <button onClick={() => remove(e)} title="Delete" className="grid h-8 w-8 place-items-center rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-500/10"><Trash2 className="h-4 w-4" /></button>}
      </div>
    ) },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader icon={PhoneCall} eyebrow="Admissions" title="Enquiries" subtitle="Every website form, walk-in and phone call in one place."
        actions={<>
          <GhostButton icon={Download} onClick={exportXlsx}>Excel</GhostButton>
          <PrimaryButton icon={Plus} onClick={() => setEdit({})}>New enquiry</PrimaryButton>
        </>} />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Open" value={counts.open} icon={PhoneCall} tone="violet" />
        <StatCard label="Follow-ups due" value={counts.due} icon={CalendarClock} tone="red" />
        <StatCard label="Admitted" value={counts.admitted} icon={UserPlus} tone="green" />
        <StatCard label="Conversion" value={`${conv}%`} hint={`${data.length} total enquiries`} tone="blue" icon={Plus} />
      </div>

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <FilterPills value={status} onChange={setStatus} options={[{ value: "Open", label: `Open (${counts.open})` }, { value: "Due", label: `Due (${counts.due})` }, ...STATUSES, "All"]} />
        <SearchBox value={q} onChange={setQ} placeholder="Search child, parent, phone…" className="md:w-72" />
      </div>

      {isLoading ? <Loading /> : (
        <DataTable columns={columns} rows={rows} onRowClick={(e) => setEdit(e)}
          empty={<EmptyState title="No enquiries here" hint="Website enquiries appear automatically. Add walk-ins and phone calls with “New enquiry”." icon={PhoneCall} />} />
      )}

      <Modal open={!!edit} onOpenChange={(o) => !o && setEdit(null)} title={edit?.id ? `Enquiry · ${edit.child_name}` : "New enquiry"} wide>
        {edit && <EnquiryForm initial={edit} onDone={() => setEdit(null)} />}
      </Modal>
    </div>
  );
}
