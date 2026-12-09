import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AlertTriangle, Ban, Download, FilePlus2, IndianRupee, MessageCircle, Plus, Printer, Receipt, Wallet } from "lucide-react";
import * as XLSX from "xlsx";
import { db, errMsg, listAll } from "@/api/base44Client";
import { PROGRAM_KEYS, SCHOOL } from "@/lib/config";
import { fmtDate, inr, monthLabel, nextNo, today, waLink } from "@/lib/format";
import { downloadReceipt } from "@/lib/receipt";
import {
  Avatar, DataTable, EmptyState, Field, FilterPills, GhostButton, Loading, Modal, PageHeader, PrimaryButton, ProgramBadge,
  SearchBox, SelectInput, StatCard, StatusBadge, TextInput,
} from "@/components/erp/ui";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const balanceOf = (i) => Math.max(0, Number(i.amount || 0) - Number(i.discount || 0) - Number(i.paid_amount || 0));
const tabCls = "rounded-lg font-bold data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-400 data-[state=active]:text-white";

function useFees() {
  return useQuery({
    queryKey: ["fees"],
    queryFn: async () => {
      const [invoices, payments, students] = await Promise.all([listAll("FeeInvoice"), listAll("Payment", "-paid_on"), listAll("Student", "full_name")]);
      return { invoices, payments, students };
    },
  });
}

function reminderText(name, amount, period) {
  return `Dear parent, a gentle reminder that ${name}'s fee of ${inr(amount)}${period ? ` for ${period}` : ""} is due at ${SCHOOL.name}. You can pay by UPI to ${SCHOOL.upiId} or at the school office. Thank you! 🙏`;
}

function CollectForm({ invoice, invoices, payments, onDone }) {
  const qc = useQueryClient();
  const bal = balanceOf(invoice);
  const [f, setF] = useState({ amount: bal, mode: "UPI", reference: "", paid_on: today(), note: "" });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault();
    const amount = Number(f.amount);
    if (!(amount > 0)) return toast.error("Enter an amount");
    if (amount > bal) return toast.error(`Amount is more than the balance (${inr(bal)})`);
    setBusy(true);
    try {
      const receipt_no = nextNo(`RCPT-${new Date().getFullYear()}`, payments.map((p) => p.receipt_no));
      const pay = {
        receipt_no, invoice_id: invoice.id, student_id: invoice.student_id, student_name: invoice.student_name, program: invoice.program,
        period: invoice.period, amount, mode: f.mode, reference: f.reference || undefined, paid_on: f.paid_on, note: f.note || undefined,
      };
      await db.Payment.create(pay);
      const paid = Number(invoice.paid_amount || 0) + amount;
      const net = Number(invoice.amount || 0) - Number(invoice.discount || 0);
      await db.FeeInvoice.update(invoice.id, { paid_amount: paid, status: paid >= net ? "Paid" : "Partial" });
      qc.invalidateQueries();
      toast.success(`${inr(amount)} received · ${receipt_no}`, { action: { label: "Receipt PDF", onClick: () => downloadReceipt(pay) } });
      downloadReceipt(pay);
      onDone?.(pay);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };
  void invoices;
  return (
    <form onSubmit={save} className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 p-4 text-white">
        <div>
          <p className="font-heading text-lg font-extrabold">{invoice.student_name}</p>
          <p className="text-xs text-white/80">{invoice.invoice_no} · {invoice.period} · {invoice.program}</p>
        </div>
        <div className="text-right"><p className="text-[10px] font-bold uppercase opacity-80">Balance</p><p className="font-heading text-2xl font-extrabold">{inr(bal)}</p></div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Amount (₹)" required><TextInput type="number" min="1" max={bal} value={f.amount} onChange={set("amount")} /></Field>
        <Field label="Paid on"><TextInput type="date" value={f.paid_on} max={today()} onChange={set("paid_on")} /></Field>
        <Field label="Mode"><SelectInput options={["UPI", "Cash", "Bank transfer", "Cheque"]} value={f.mode} onChange={set("mode")} /></Field>
        <Field label="UPI ref / cheque no."><TextInput value={f.reference} onChange={set("reference")} /></Field>
        <Field label="Note" className="sm:col-span-2"><TextInput value={f.note} onChange={set("note")} /></Field>
      </div>
      <div className="flex justify-end"><PrimaryButton icon={Receipt} loading={busy}>Save & print receipt</PrimaryButton></div>
    </form>
  );
}

function InvoiceForm({ students, invoices, onDone }) {
  const qc = useQueryClient();
  const [f, setF] = useState({ student_id: "", period: monthLabel(), description: "Monthly tuition fee", amount: "", discount: 0, due_date: today() });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const active = students.filter((s) => s.status === "Active");
  const save = async (e) => {
    e.preventDefault();
    const s = students.find((x) => x.id === f.student_id);
    if (!s) return toast.error("Choose a student");
    setBusy(true);
    try {
      await db.FeeInvoice.create({
        invoice_no: nextNo(`INV-${new Date().getFullYear()}`, invoices.map((i) => i.invoice_no)),
        student_id: s.id, student_name: s.full_name, program: s.program, phone: s.whatsapp || s.phone,
        period: f.period, description: f.description, amount: Number(f.amount || 0), discount: Number(f.discount || 0), paid_amount: 0,
        due_date: f.due_date, status: "Due",
      });
      qc.invalidateQueries({ queryKey: ["fees"] });
      toast.success("Invoice created");
      onDone?.();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
      <Field label="Student" required className="sm:col-span-2">
        <SelectInput placeholder="Choose…" value={f.student_id} onChange={(e) => {
          const s = students.find((x) => x.id === e.target.value);
          setF({ ...f, student_id: e.target.value, amount: f.amount || s?.monthly_fee || "" });
        }} options={active.map((s) => ({ value: s.id, label: `${s.full_name} · ${s.program}` }))} />
      </Field>
      <Field label="Fee period"><TextInput value={f.period} onChange={set("period")} placeholder="Dec 2026 / Term 1 / Admission" /></Field>
      <Field label="Description"><TextInput value={f.description} onChange={set("description")} /></Field>
      <Field label="Amount (₹)" required><TextInput required type="number" min="1" value={f.amount} onChange={set("amount")} /></Field>
      <Field label="Discount (₹)"><TextInput type="number" min="0" value={f.discount} onChange={set("discount")} /></Field>
      <Field label="Due date"><TextInput type="date" value={f.due_date} onChange={set("due_date")} /></Field>
      <div className="flex items-end justify-end"><PrimaryButton loading={busy}>Create invoice</PrimaryButton></div>
    </form>
  );
}

function GenerateForm({ students, invoices, onDone }) {
  const qc = useQueryClient();
  const now = new Date();
  const [period, setPeriod] = useState(monthLabel(now));
  const [due, setDue] = useState(`${today().slice(0, 7)}-10`);
  const [programs, setPrograms] = useState(PROGRAM_KEYS);
  const [busy, setBusy] = useState(false);
  const targets = students.filter((s) => s.status === "Active" && programs.includes(s.program) && Number(s.monthly_fee) > 0);
  const already = new Set(invoices.filter((i) => i.period === period && i.status !== "Cancelled").map((i) => i.student_id));
  const fresh = targets.filter((s) => !already.has(s.id));
  const total = fresh.reduce((t, s) => t + Number(s.monthly_fee || 0), 0);
  const go = async () => {
    if (!fresh.length) return toast.info("Everyone already has an invoice for " + period);
    setBusy(true);
    try {
      const nos = invoices.map((i) => i.invoice_no);
      const recs = fresh.map((s) => {
        const no = nextNo(`INV-${new Date().getFullYear()}`, nos);
        nos.push(no);
        return {
          invoice_no: no, student_id: s.id, student_name: s.full_name, program: s.program, phone: s.whatsapp || s.phone,
          period, description: "Monthly tuition fee", amount: Number(s.monthly_fee), discount: 0, paid_amount: 0, due_date: due, status: "Due",
        };
      });
      for (let i = 0; i < recs.length; i += 100) await db.FeeInvoice.bulkCreate(recs.slice(i, i + 100));
      qc.invalidateQueries();
      toast.success(`${recs.length} invoices created for ${period}`);
      onDone?.();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Fee period"><TextInput value={period} onChange={(e) => setPeriod(e.target.value)} /></Field>
        <Field label="Due date"><TextInput type="date" value={due} onChange={(e) => setDue(e.target.value)} /></Field>
      </div>
      <Field label="Classes">
        <div className="flex flex-wrap gap-2">
          {PROGRAM_KEYS.map((p) => (
            <label key={p} className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold ${programs.includes(p) ? "border-transparent bg-gradient-to-r from-blue-600 to-cyan-400 text-white" : "border-slate-200 bg-white text-slate-600 dark:border-blue-400/15 dark:bg-white/5"}`}>
              <input type="checkbox" className="hidden" checked={programs.includes(p)} onChange={() => setPrograms(programs.includes(p) ? programs.filter((x) => x !== p) : [...programs, p])} />
              {p}
            </label>
          ))}
        </div>
      </Field>
      <div className="rounded-2xl bg-blue-50/70 p-4 text-sm dark:bg-blue-500/10">
        <p><b>{fresh.length}</b> invoices will be created · total <b>{inr(total)}</b></p>
        {targets.length - fresh.length > 0 && <p className="text-xs text-slate-500">{targets.length - fresh.length} children already have an invoice for {period} and are skipped.</p>}
        <p className="mt-1 text-xs text-slate-500">Each child is billed their own monthly fee from their student record.</p>
      </div>
      <div className="flex justify-end"><PrimaryButton icon={FilePlus2} loading={busy} onClick={go}>Generate invoices</PrimaryButton></div>
    </div>
  );
}

export default function Fees() {
  const qc = useQueryClient();
  const { data, isLoading } = useFees();
  const { invoices = [], payments = [], students = [] } = data || {};
  const [filter, setFilter] = useState("Pending");
  const [q, setQ] = useState("");
  const [collect, setCollect] = useState(null);
  const [newInv, setNewInv] = useState(false);
  const [gen, setGen] = useState(false);

  const live = invoices.filter((i) => i.status !== "Cancelled");
  const billed = live.reduce((t, i) => t + Number(i.amount || 0) - Number(i.discount || 0), 0);
  const outstanding = live.reduce((t, i) => t + balanceOf(i), 0);
  const month = today().slice(0, 7);
  const monthCollected = payments.filter((p) => (p.paid_on || "").startsWith(month)).reduce((t, p) => t + Number(p.amount || 0), 0);
  const overdue = live.filter((i) => balanceOf(i) > 0 && i.due_date && i.due_date < today());

  const invRows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return invoices.filter((i) =>
      (filter === "All" || (filter === "Pending" ? ["Due", "Partial"].includes(i.status) : filter === "Overdue" ? balanceOf(i) > 0 && i.due_date < today() && i.status !== "Cancelled" : i.status === filter)) &&
      (!s || [i.student_name, i.invoice_no, i.period].some((v) => String(v || "").toLowerCase().includes(s)))
    );
  }, [invoices, filter, q]);

  const dues = useMemo(() => {
    const m = {};
    live.filter((i) => balanceOf(i) > 0).forEach((i) => {
      m[i.student_id] = m[i.student_id] || { id: i.student_id, name: i.student_name, program: i.program, phone: i.phone, amount: 0, periods: [] };
      m[i.student_id].amount += balanceOf(i);
      m[i.student_id].periods.push(i.period);
    });
    return Object.values(m).sort((a, b) => b.amount - a.amount);
  }, [live]);

  const cancel = async (i) => {
    if (Number(i.paid_amount) > 0) return toast.error("This invoice has payments — it can't be cancelled.");
    if (!confirm(`Cancel invoice ${i.invoice_no}?`)) return;
    try { await db.FeeInvoice.update(i.id, { status: "Cancelled" }); qc.invalidateQueries({ queryKey: ["fees"] }); } catch (e) { toast.error(errMsg(e)); }
  };

  const exportXlsx = () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(invoices.map((i) => ({ Invoice: i.invoice_no, Student: i.student_name, Class: i.program, Period: i.period, Amount: i.amount, Discount: i.discount, Paid: i.paid_amount, Balance: balanceOf(i), Due: i.due_date, Status: i.status }))), "Invoices");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(payments.map((p) => ({ Receipt: p.receipt_no, Date: p.paid_on, Student: p.student_name, Class: p.program, Period: p.period, Amount: p.amount, Mode: p.mode, Reference: p.reference }))), "Receipts");
    XLSX.writeFile(wb, `fees-${today()}.xlsx`);
  };

  const invCols = [
    { key: "s", label: "Student", render: (i) => (
      <div className="flex items-center gap-3"><Avatar name={i.student_name} /><div><p className="font-bold">{i.student_name}</p><p className="text-xs text-slate-500">{i.invoice_no} · {i.period}</p></div></div>
    ) },
    { key: "p", label: "Class", hideOnMobile: true, render: (i) => <ProgramBadge program={i.program} /> },
    { key: "a", label: "Amount", render: (i) => <span className="font-semibold">{inr(Number(i.amount) - Number(i.discount || 0))}</span> },
    { key: "b", label: "Balance", render: (i) => <span className={`font-bold ${balanceOf(i) > 0 && i.status !== "Cancelled" ? "text-rose-600" : "text-emerald-600"}`}>{i.status === "Cancelled" ? "—" : inr(balanceOf(i))}</span> },
    { key: "d", label: "Due", hideOnMobile: true, render: (i) => <span className={`text-xs font-bold ${balanceOf(i) > 0 && i.due_date < today() && i.status !== "Cancelled" ? "text-rose-600" : "text-slate-500"}`}>{fmtDate(i.due_date)}</span> },
    { key: "st", label: "Status", render: (i) => <StatusBadge status={i.status} /> },
    { key: "x", label: "", className: "text-right", render: (i) => (
      <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
        {balanceOf(i) > 0 && i.status !== "Cancelled" && (
          <>
            <button onClick={() => setCollect(i)} className="inline-flex h-8 items-center gap-1 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-400 px-2.5 text-xs font-bold text-white shadow-sm"><IndianRupee className="h-3.5 w-3.5" /> Collect</button>
            <a href={waLink(i.phone, reminderText(i.student_name, balanceOf(i), i.period))} target="_blank" rel="noreferrer" title="WhatsApp reminder" className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-500/10"><MessageCircle className="h-4 w-4" /></a>
            <button onClick={() => cancel(i)} title="Cancel invoice" className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-white/5"><Ban className="h-4 w-4" /></button>
          </>
        )}
      </div>
    ) },
  ];

  const payCols = [
    { key: "r", label: "Receipt", render: (p) => <div><p className="font-bold">{p.receipt_no}</p><p className="text-xs text-slate-500">{fmtDate(p.paid_on)}</p></div> },
    { key: "s", label: "Student", render: (p) => <div><p className="font-semibold">{p.student_name}</p><p className="text-xs text-slate-500">{p.period}</p></div> },
    { key: "m", label: "Mode", render: (p) => <span className="text-xs font-bold text-slate-600 dark:text-blue-200">{p.mode}{p.reference ? ` · ${p.reference}` : ""}</span> },
    { key: "a", label: "Amount", render: (p) => <span className="font-bold text-emerald-600">{inr(p.amount)}</span> },
    { key: "x", label: "", className: "text-right", render: (p) => (
      <button onClick={() => downloadReceipt(p)} className="inline-flex h-8 items-center gap-1 rounded-lg bg-blue-50 px-2.5 text-xs font-bold text-blue-700 hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-300"><Printer className="h-3.5 w-3.5" /> PDF</button>
    ) },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader icon={Wallet} eyebrow="Office" title="Fees & receipts" subtitle="Monthly invoices, UPI / cash collection, printable receipts and WhatsApp reminders."
        actions={<>
          <GhostButton icon={Download} onClick={exportXlsx}>Excel</GhostButton>
          <GhostButton icon={Plus} onClick={() => setNewInv(true)}>One invoice</GhostButton>
          <PrimaryButton icon={FilePlus2} onClick={() => setGen(true)}>Generate monthly fees</PrimaryButton>
        </>} />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Collected this month" value={inr(monthCollected)} icon={IndianRupee} tone="green" />
        <StatCard label="Outstanding" value={inr(outstanding)} icon={AlertTriangle} tone="red" hint={`${dues.length} families`} />
        <StatCard label="Overdue invoices" value={overdue.length} icon={Ban} tone="amber" />
        <StatCard label="Collection rate" value={`${billed ? Math.round(((billed - outstanding) / billed) * 100) : 0}%`} icon={Wallet} tone="blue" hint={`${inr(billed)} billed`} />
      </div>

      {isLoading ? <Loading /> : (
        <Tabs defaultValue="invoices">
          <TabsList className="mb-4 rounded-xl bg-white/70 p-1 shadow-sm dark:bg-white/5">
            <TabsTrigger value="invoices" className={tabCls}>Invoices</TabsTrigger>
            <TabsTrigger value="dues" className={tabCls}>Dues ({dues.length})</TabsTrigger>
            <TabsTrigger value="receipts" className={tabCls}>Receipts</TabsTrigger>
          </TabsList>
          <TabsContent value="invoices">
            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <FilterPills value={filter} onChange={setFilter} options={["Pending", "Overdue", "Paid", "Cancelled", "All"]} />
              <SearchBox value={q} onChange={setQ} placeholder="Search student, invoice, month…" className="md:w-72" />
            </div>
            <DataTable columns={invCols} rows={invRows} empty={<EmptyState title="No invoices" hint="Use “Generate monthly fees” to bill every child in one click." icon={FilePlus2} />} />
          </TabsContent>
          <TabsContent value="dues">
            {dues.length === 0 ? <EmptyState title="No dues 🎉" hint="Every family is fully paid up." icon={Wallet} /> : (
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {dues.map((d) => (
                  <div key={d.id} className="clay-card flex items-center gap-3 p-4">
                    <Avatar name={d.name} className="h-11 w-11" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold">{d.name}</p>
                      <p className="truncate text-xs text-slate-500">{d.program} · {d.periods.join(", ")}</p>
                      <p className="font-heading text-lg font-extrabold text-rose-600">{inr(d.amount)}</p>
                    </div>
                    <a href={waLink(d.phone, reminderText(d.name, d.amount, d.periods.join(", ")))} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#25D366] px-3 text-xs font-bold text-white shadow-sm">
                      <MessageCircle className="h-4 w-4" /> Remind
                    </a>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
          <TabsContent value="receipts">
            <DataTable columns={payCols} rows={payments} empty={<EmptyState title="No receipts yet" icon={Receipt} />} />
          </TabsContent>
        </Tabs>
      )}

      <Modal open={!!collect} onOpenChange={(o) => !o && setCollect(null)} title="Collect fee">
        {collect && <CollectForm invoice={collect} invoices={invoices} payments={payments} onDone={() => setCollect(null)} />}
      </Modal>
      <Modal open={newInv} onOpenChange={setNewInv} title="New invoice" description="For admission fees, annual charges, uniforms, trips…">
        {newInv && <InvoiceForm students={students} invoices={invoices} onDone={() => setNewInv(false)} />}
      </Modal>
      <Modal open={gen} onOpenChange={setGen} title="Generate monthly fees" description="Creates one invoice per child for the period, using each child's monthly fee.">
        {gen && <GenerateForm students={students} invoices={invoices} onDone={() => setGen(false)} />}
      </Modal>
    </div>
  );
}
