import React from "react";
import { motion } from "framer-motion";
import { Inbox, Loader2, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/** Page header — the MITK ERP "Control Center" header. */
export function PageHeader({ title, subtitle, icon: Icon, actions, eyebrow }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
    >
      <div className="flex min-w-0 items-center gap-4">
        {Icon && (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 shadow-lg shadow-blue-500/20">
            <Icon className="h-7 w-7 text-white" strokeWidth={2.3} />
          </div>
        )}
        <div className="min-w-0">
          {eyebrow && <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-blue-600 dark:text-cyan-300">{eyebrow}</p>}
          <h1 className="text-2xl font-bold text-slate-800 dark:text-blue-50 md:text-3xl">{title}</h1>
          {subtitle && <p className="mt-0.5 text-sm font-medium text-slate-500 dark:text-slate-400 md:text-base">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">{actions}</div>}
    </motion.div>
  );
}

export function SectionLabel({ children, className }) {
  return (
    <div className={cn("flex items-center gap-3 px-1", className)}>
      <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500">{children}</span>
      <div className="h-px flex-1 bg-gradient-to-r from-slate-200 to-transparent dark:from-teal-400/20" />
    </div>
  );
}

/** Card with the blue→violet gradient header bar. */
export function GradientCard({ title, icon: Icon, action, children, className, bodyClassName }) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-white/70 bg-white/70 shadow-[0_8px_30px_rgba(37,99,235,0.07)] backdrop-blur-xl dark:border-teal-400/15 dark:bg-white/[0.05] dark:shadow-[0_8px_24px_rgba(0,0,0,0.3)]", className)}>
      <div className="relative flex items-center justify-between gap-2 overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 px-5 py-4">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
        <p className="relative flex items-center gap-2 text-lg font-bold text-white">
          {Icon && (
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/25 bg-white/20">
              <Icon className="h-[18px] w-[18px] text-white" />
            </span>
          )}
          {title}
        </p>
        {action && <div className="relative">{action}</div>}
      </div>
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </div>
  );
}

export function Card({ className, children, ...props }) {
  return (
    <div className={cn("clay-card p-4 sm:p-5", className)} {...props}>
      {children}
    </div>
  );
}

const TONES = {
  blue: "from-blue-500 to-cyan-400",
  green: "from-emerald-500 to-teal-400",
  amber: "from-amber-500 to-orange-400",
  violet: "from-violet-500 to-fuchsia-400",
  red: "from-rose-500 to-red-400",
};

export function StatCard({ label, value, hint, icon: Icon, tone = "blue" }) {
  return (
    <div className="clay-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-blue-200/70">{label}</p>
          <p className="mt-1 truncate font-heading text-2xl font-extrabold">{value}</p>
          {hint && <p className="mt-0.5 text-xs text-slate-500 dark:text-blue-200/60">{hint}</p>}
        </div>
        {Icon && (
          <div className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white shadow-md", TONES[tone])}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}

const STATUS = {
  new: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  contacted: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  "visit scheduled": "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  admitted: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  lost: "bg-slate-200 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300",
  active: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  left: "bg-slate-200 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300",
  graduated: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  due: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  partial: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  paid: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  cancelled: "bg-slate-200 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300",
  present: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  absent: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  late: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  leave: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  admin: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  teacher: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  user: "bg-slate-200 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300",
  holiday: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  event: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  fees: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  general: "bg-slate-200 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300",
  health: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
};

export function StatusBadge({ status, children }) {
  const key = String(status || "").toLowerCase();
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold", STATUS[key] || STATUS.general)}>
      {children || status || "—"}
    </span>
  );
}

const PROGRAM_TONE = {
  Playgroup: "bg-pink-100 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300",
  Nursery: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  LKG: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  UKG: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  Daycare: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
};
export function ProgramBadge({ program }) {
  return <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold", PROGRAM_TONE[program] || PROGRAM_TONE.Nursery)}>{program || "—"}</span>;
}

export function EmptyState({ title = "Nothing here yet", hint, icon: Icon = Inbox, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/40 px-6 py-12 text-center dark:border-blue-400/15 dark:bg-white/[0.03]">
      <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-blue-500/15 to-cyan-400/15 text-blue-600 dark:text-cyan-300">
        <Icon className="h-6 w-6" />
      </div>
      <p className="font-heading font-bold text-slate-700 dark:text-blue-50">{title}</p>
      {hint && <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-blue-200/60">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Loading({ label = "Loading…" }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-sm font-semibold text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin text-blue-500" /> {label}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder = "Search…", className }) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-xl border border-slate-200 bg-white/80 pl-9 pr-8 text-sm font-medium outline-none ring-blue-400/40 transition focus:ring-2 dark:border-blue-400/15 dark:bg-white/[0.05]"
      />
      {value && (
        <button onClick={() => onChange("")} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600" aria-label="Clear">
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

/** Pill tabs used as filters (All · Playgroup · Nursery …). */
export function FilterPills({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const v = typeof o === "string" ? o : o.value;
        const label = typeof o === "string" ? o : o.label;
        const active = value === v;
        return (
          <button
            key={v}
            onClick={() => onChange(v)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-bold transition-all",
              active
                ? "border-transparent bg-gradient-to-r from-blue-600 to-cyan-400 text-white shadow-[0_6px_16px_rgba(6,182,212,0.3)]"
                : "border-slate-200 bg-white/70 text-slate-600 hover:bg-white dark:border-blue-400/15 dark:bg-white/[0.04] dark:text-blue-100"
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

// ---------- Forms ----------
const inputCls =
  "h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium outline-none ring-blue-400/40 transition focus:ring-2 dark:border-blue-400/15 dark:bg-[#0c1526]";

export function Field({ label, required, children, hint, className }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 block text-xs font-bold text-slate-600 dark:text-blue-200/80">
        {label} {required && <span className="text-rose-500">*</span>}
      </span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-slate-400">{hint}</span>}
    </label>
  );
}

export function TextInput(props) {
  return <input {...props} className={cn(inputCls, props.className)} />;
}

export function TextArea(props) {
  return <textarea rows={3} {...props} className={cn(inputCls, "h-auto py-2", props.className)} />;
}

export function SelectInput({ options, placeholder, ...props }) {
  return (
    <select {...props} className={cn(inputCls, "pr-8", props.className)}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => {
        const v = typeof o === "string" ? o : o.value;
        const l = typeof o === "string" ? o : o.label;
        return <option key={v} value={v}>{l}</option>;
      })}
    </select>
  );
}

export function PrimaryButton({ className, children, loading, icon: Icon, ...props }) {
  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 text-sm font-bold text-white shadow-[0_8px_20px_rgba(37,99,235,0.28)] transition-all hover:shadow-[0_10px_26px_rgba(6,182,212,0.4)] disabled:cursor-not-allowed disabled:opacity-60",
        className
      )}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon ? <Icon className="h-4 w-4" /> : null}
      {children}
    </button>
  );
}

export function GhostButton({ className, children, icon: Icon, ...props }) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-blue-100 bg-white/80 px-3 text-sm font-bold text-blue-700 shadow-sm backdrop-blur-xl transition hover:bg-blue-50 disabled:opacity-60 dark:border-blue-400/20 dark:bg-blue-500/10 dark:text-blue-300",
        className
      )}
    >
      {Icon && <Icon className="h-4 w-4" />}
      {children}
    </button>
  );
}

export function Modal({ open, onOpenChange, title, description, children, wide }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("max-h-[92vh] overflow-y-auto rounded-2xl", wide ? "sm:max-w-3xl" : "sm:max-w-lg")}>
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

/** Responsive table: real table on desktop, cards on phones. */
export function DataTable({ columns, rows, rowKey = "id", onRowClick, empty }) {
  if (!rows.length) return empty || <EmptyState />;
  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl border border-white/70 bg-white/70 shadow-[0_8px_30px_rgba(37,99,235,0.06)] backdrop-blur-xl dark:border-teal-400/15 dark:bg-white/[0.04] md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-blue-400/10 dark:bg-blue-500/5 dark:text-blue-200/60">
                {columns.map((c) => (
                  <th key={c.key} className={cn("px-4 py-3", c.className)}>{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r[rowKey]}
                  onClick={onRowClick ? () => onRowClick(r) : undefined}
                  className={cn("border-b border-slate-100/80 last:border-0 dark:border-blue-400/5", onRowClick && "cursor-pointer hover:bg-blue-50/50 dark:hover:bg-blue-500/5")}
                >
                  {columns.map((c) => (
                    <td key={c.key} className={cn("px-4 py-3 align-middle", c.className)}>{c.render ? c.render(r) : r[c.key] ?? "—"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="space-y-2 md:hidden">
        {rows.map((r) => (
          <div key={r[rowKey]} onClick={onRowClick ? () => onRowClick(r) : undefined} className="clay-card space-y-1.5 p-4">
            {columns.filter((c) => !c.hideOnMobile).map((c) => (
              <div key={c.key} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-400">{c.label}</span>
                <span className="min-w-0 text-right font-medium">{c.render ? c.render(r) : r[c.key] ?? "—"}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

export function Avatar({ name, className }) {
  const palette = ["from-pink-400 to-rose-500", "from-amber-400 to-orange-500", "from-emerald-400 to-teal-500", "from-sky-400 to-blue-500", "from-violet-400 to-purple-500"];
  const idx = [...String(name || "")].reduce((s, c) => s + c.charCodeAt(0), 0) % palette.length;
  const ini = String(name || "?").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-xs font-extrabold text-white shadow-sm", palette[idx], className)}>
      {ini || "?"}
    </span>
  );
}
