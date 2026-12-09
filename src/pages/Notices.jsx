import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Copy, Globe, Megaphone, MessageCircle, Pencil, Pin, Plus, Send, Share2, Trash2 } from "lucide-react";
import { db, errMsg, listAll } from "@/api/base44Client";
import { useAuth } from "@/lib/auth";
import { SCHOOL } from "@/lib/config";
import { fmtDate, waLink } from "@/lib/format";
import { EmptyState, Field, FilterPills, Loading, Modal, PageHeader, PrimaryButton, SelectInput, StatusBadge, TextArea, TextInput } from "@/components/erp/ui";
import { Switch } from "@/components/ui/switch";

const CATS = ["General", "Holiday", "Event", "Fees", "Health"];
const AUDIENCES = ["All parents", "Playgroup", "Nursery", "LKG", "UKG", "Daycare", "Staff"];
const ICON = { Holiday: "🏖️", Event: "🎉", Fees: "💰", Health: "🩺", General: "📢" };

const messageOf = (n) =>
  `${ICON[n.category] || "📢"} *${n.title}*\n${n.event_date ? `🗓️ ${fmtDate(n.event_date)}\n` : ""}\n${n.body || ""}\n\n— ${SCHOOL.name}`;

function NoticeForm({ initial, onDone }) {
  const qc = useQueryClient();
  const [f, setF] = useState(() => ({ category: "General", audience: "All parents", is_public: false, pinned: false, ...initial }));
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { id, created_date, updated_date, created_by_id, created_by, ...rec } = f; // eslint-disable-line no-unused-vars
      Object.keys(rec).forEach((k) => rec[k] === "" && delete rec[k]);
      const saved = id ? await db.Notice.update(id, rec) : await db.Notice.create(rec);
      qc.invalidateQueries({ queryKey: ["notices"] });
      toast.success(id ? "Notice updated" : "Notice posted");
      onDone?.(saved && saved.id ? saved : { ...rec, id });
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
      <Field label="Title" required className="sm:col-span-2"><TextInput required value={f.title || ""} onChange={set("title")} placeholder="e.g. Christmas holidays" /></Field>
      <Field label="Category"><SelectInput options={CATS} value={f.category} onChange={set("category")} /></Field>
      <Field label="For"><SelectInput options={AUDIENCES} value={f.audience} onChange={set("audience")} /></Field>
      <Field label="Date (optional)"><TextInput type="date" value={f.event_date || ""} onChange={set("event_date")} /></Field>
      <div className="flex flex-col justify-end gap-2 pb-1">
        <label className="flex items-center justify-between gap-3 text-sm font-semibold"><span className="flex items-center gap-1.5"><Globe className="h-4 w-4 text-blue-500" /> Show on website</span><Switch checked={!!f.is_public} onCheckedChange={(v) => setF({ ...f, is_public: v })} /></label>
        <label className="flex items-center justify-between gap-3 text-sm font-semibold"><span className="flex items-center gap-1.5"><Pin className="h-4 w-4 text-amber-500" /> Pin to top</span><Switch checked={!!f.pinned} onCheckedChange={(v) => setF({ ...f, pinned: v })} /></label>
      </div>
      <Field label="Message" className="sm:col-span-2"><TextArea rows={5} value={f.body || ""} onChange={set("body")} placeholder="What parents need to know…" /></Field>
      <div className="flex justify-end sm:col-span-2"><PrimaryButton loading={busy}>{f.id ? "Save" : "Post notice"}</PrimaryButton></div>
    </form>
  );
}

function SendPanel({ notice, students }) {
  const msg = messageOf(notice);
  const recipients = students.filter((s) => s.status === "Active" && (notice.audience === "All parents" || s.program === notice.audience) && (s.whatsapp || s.phone));
  const [sent, setSent] = useState({});
  return (
    <div className="space-y-4">
      <pre className="max-h-52 overflow-auto whitespace-pre-wrap rounded-2xl bg-[#e7fbe9] p-4 font-body text-sm text-slate-800">{msg}</pre>
      <div className="grid gap-2 sm:grid-cols-2">
        <button onClick={() => { navigator.clipboard.writeText(msg); toast.success("Copied — paste it in your WhatsApp group or broadcast list"); }} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white font-bold text-slate-700 dark:border-blue-400/15 dark:bg-white/5 dark:text-blue-100">
          <Copy className="h-4 w-4" /> Copy message
        </button>
        <a href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#25D366] font-bold text-white">
          <Share2 className="h-4 w-4" /> Share to a WhatsApp group
        </a>
      </div>
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">Or send to each parent ({recipients.length})</p>
        {recipients.length === 0 ? <p className="text-sm text-slate-500">No parent numbers for this audience.</p> : (
          <div className="flex max-h-56 flex-wrap gap-2 overflow-auto">
            {recipients.map((s) => (
              <a key={s.id} href={waLink(s.whatsapp || s.phone, msg)} target="_blank" rel="noreferrer" onClick={() => setSent({ ...sent, [s.id]: true })}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${sent[s.id] ? "bg-slate-100 text-slate-400 line-through dark:bg-white/5" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300"}`}>
                <MessageCircle className="h-3.5 w-3.5" /> {s.full_name}
              </a>
            ))}
          </div>
        )}
        <p className="mt-2 text-[11px] text-slate-400">Tip: a WhatsApp Broadcast List with all parents' numbers sends one message to everyone at once.</p>
      </div>
    </div>
  );
}

export default function Notices() {
  const qc = useQueryClient();
  const { isAdmin } = useAuth();
  const { data = [], isLoading } = useQuery({ queryKey: ["notices"], queryFn: () => listAll("Notice") });
  const { data: students = [] } = useQuery({ queryKey: ["students"], queryFn: () => listAll("Student", "full_name") });
  const [cat, setCat] = useState("All");
  const [edit, setEdit] = useState(null);
  const [send, setSend] = useState(null);
  const rows = useMemo(() => [...data].filter((n) => cat === "All" || n.category === cat).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned)), [data, cat]);

  const remove = async (n) => {
    if (!confirm("Delete this notice?")) return;
    try { await db.Notice.delete(n.id); qc.invalidateQueries({ queryKey: ["notices"] }); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader icon={Megaphone} eyebrow="Parents" title="Notices & WhatsApp" subtitle="Post a notice once — send it to parents on WhatsApp and show it on the website."
        actions={<PrimaryButton icon={Plus} onClick={() => setEdit({})}>New notice</PrimaryButton>} />
      <div className="mb-4"><FilterPills value={cat} onChange={setCat} options={["All", ...CATS]} /></div>
      {isLoading ? <Loading /> : rows.length === 0 ? (
        <EmptyState title="No notices yet" hint="Holidays, events, fee reminders and health alerts — post them here." icon={Megaphone} action={<PrimaryButton icon={Plus} onClick={() => setEdit({})}>New notice</PrimaryButton>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((n) => (
            <div key={n.id} className="clay-card relative flex flex-col overflow-hidden p-0">
              <div className="h-1.5 bg-gradient-to-r from-blue-500 via-cyan-400 to-violet-500" />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                      <StatusBadge status={n.category}>{ICON[n.category]} {n.category}</StatusBadge>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-white/5 dark:text-blue-200">{n.audience}</span>
                      {n.is_public && <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-600 dark:bg-blue-500/10"><Globe className="h-3 w-3" /> Website</span>}
                      {n.pinned && <Pin className="h-4 w-4 text-amber-500" />}
                    </div>
                    <h3 className="font-heading text-lg font-extrabold">{n.title}</h3>
                    <p className="text-xs font-semibold text-slate-400">{n.event_date ? `On ${fmtDate(n.event_date)} · ` : ""}posted {fmtDate(n.created_date)}</p>
                  </div>
                </div>
                <p className="mt-2 line-clamp-4 flex-1 whitespace-pre-line text-sm text-slate-600 dark:text-blue-100/80">{n.body}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button onClick={() => setSend(n)} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#25D366] px-3 text-sm font-bold text-white shadow-sm"><Send className="h-4 w-4" /> Send on WhatsApp</button>
                  <button onClick={() => setEdit(n)} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-blue-50 px-3 text-sm font-bold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"><Pencil className="h-4 w-4" /> Edit</button>
                  {isAdmin && <button onClick={() => remove(n)} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-rose-50 px-3 text-sm font-bold text-rose-600 dark:bg-rose-500/10"><Trash2 className="h-4 w-4" /></button>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <Modal open={!!edit} onOpenChange={(o) => !o && setEdit(null)} title={edit?.id ? "Edit notice" : "New notice"} wide>
        {edit && <NoticeForm initial={edit} onDone={(saved) => { setEdit(null); if (!edit.id && saved) setSend(saved); }} />}
      </Modal>
      <Modal open={!!send} onOpenChange={(o) => !o && setSend(null)} title="Send to parents" description={send ? `${send.title} · ${send.audience}` : ""} wide>
        {send && <SendPanel notice={send} students={students} />}
      </Modal>
    </div>
  );
}
