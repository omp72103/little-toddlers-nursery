import React, { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Bell, ChevronLeft, ExternalLink, Globe, LayoutDashboard, LogOut, Megaphone, Moon, PhoneCall,
  Search, Settings, Sun, User, Users, Wallet, CalendarCheck, UserCog, X,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/hooks/use-theme";
import { SCHOOL } from "@/lib/config";
import { fmtDate } from "@/lib/format";
import { listAll } from "@/api/base44Client";
import { Logo } from "@/components/landing/Logo";

export const NAV = [
  { label: "Overview", items: [{ title: "Dashboard", url: "/app", icon: LayoutDashboard }] },
  {
    label: "Admissions & children",
    items: [
      { title: "Enquiries", url: "/app/enquiries", icon: PhoneCall },
      { title: "Students", url: "/app/students", icon: Users },
      { title: "Attendance", url: "/app/attendance", icon: CalendarCheck },
    ],
  },
  {
    label: "Office",
    items: [
      { title: "Fees & receipts", url: "/app/fees", icon: Wallet, adminOnly: true },
      { title: "Notices & WhatsApp", url: "/app/notices", icon: Megaphone },
      { title: "Team & settings", url: "/app/team", icon: UserCog, adminOnly: true },
    ],
  },
];

export const navFor = (isAdmin) =>
  NAV.map((g) => ({ ...g, items: g.items.filter((i) => isAdmin || !i.adminOnly) })).filter((g) => g.items.length);

const pageTitle = (path) => NAV.flatMap((g) => g.items).find((i) => i.url === path)?.title || "Dashboard";

export const APP_BG_CLASS =
  "bg-gradient-to-br from-slate-50 via-blue-50/70 to-cyan-50/60 dark:from-[#0a1120] dark:via-[#0d1a30] dark:to-[#0b1a33] transition-colors duration-300";

function AmbientBlobs() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-40 right-0 h-[520px] w-[520px] rounded-full bg-gradient-to-br from-blue-200/25 to-cyan-200/20 blur-3xl dark:from-blue-500/18 dark:to-cyan-500/16" />
      <div className="absolute -left-32 bottom-0 h-[440px] w-[440px] rounded-full bg-gradient-to-br from-violet-200/20 to-blue-200/15 blur-3xl dark:from-violet-500/16 dark:to-blue-500/14" />
      <div className="absolute -right-20 top-1/2 h-[380px] w-[380px] rounded-full bg-gradient-to-br from-amber-200/12 to-orange-200/10 blur-3xl dark:from-amber-500/10 dark:to-orange-500/8" />
    </div>
  );
}

const FLYOUT_CLASS =
  "z-50 rounded-xl border px-3 py-2 text-[13px] font-bold shadow-xl border-border bg-popover text-popover-foreground backdrop-blur-xl";

function CollapseToggle() {
  const { state, toggleSidebar, isMobile } = useSidebar();
  const collapsed = state === "collapsed";
  if (isMobile) {
    return (
      <button onClick={toggleSidebar} aria-label="Close menu" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/80 bg-white/70 text-slate-500 shadow-sm hover:bg-white hover:text-blue-600 dark:border-cyan-400/20 dark:bg-blue-500/10 dark:text-blue-200/70">
        <X className="h-5 w-5" />
      </button>
    );
  }
  return (
    <button onClick={toggleSidebar} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/80 bg-white/70 text-slate-500 shadow-sm hover:bg-white hover:text-blue-600 dark:border-cyan-400/20 dark:bg-blue-500/10 dark:text-blue-200/70">
      <motion.span animate={{ rotate: collapsed ? 180 : 0 }} transition={{ type: "spring", stiffness: 260, damping: 20 }} className="flex items-center justify-center">
        <ChevronLeft className="h-3.5 w-3.5" />
      </motion.span>
    </button>
  );
}

function GlassSidebar({ groups, user, onLogout }) {
  const location = useLocation();
  const { isMobile, setOpenMobile } = useSidebar();
  const close = () => isMobile && setOpenMobile(false);
  return (
    <Sidebar
      variant="floating"
      collapsible="offcanvas"
      className="p-3 transition-[width] duration-300 ease-in-out [&_[data-sidebar=sidebar]]:rounded-[30px] [&_[data-sidebar=sidebar]]:border [&_[data-sidebar=sidebar]]:border-white/80 [&_[data-sidebar=sidebar]]:bg-white/70 [&_[data-sidebar=sidebar]]:shadow-[0_24px_60px_rgba(15,23,42,0.18),inset_0_1px_0_rgba(255,255,255,0.95)] [&_[data-sidebar=sidebar]]:backdrop-blur-2xl dark:[&_[data-sidebar=sidebar]]:border-blue-400/10 dark:[&_[data-sidebar=sidebar]]:bg-[#0c1526]/85 dark:[&_[data-sidebar=sidebar]]:shadow-[0_24px_70px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(96,165,250,0.12),0_0_40px_rgba(37,99,235,0.12)]"
    >
      <div className="pointer-events-none absolute inset-x-8 top-3 z-30 h-1 rounded-full bg-gradient-to-r from-blue-500 via-cyan-300 to-violet-500 shadow-[0_0_18px_rgba(34,211,238,0.95),0_0_32px_rgba(59,130,246,0.55)]" />
      <SidebarHeader className="border-b border-slate-200/60 px-5 pb-4 pt-6 dark:border-blue-400/10">
        <div className="flex items-center gap-3">
          <Logo className="h-11 w-11 shrink-0" />
          <div className="min-w-0 flex-1">
            <h2 className="truncate bg-gradient-to-r from-blue-500 via-sky-400 to-cyan-400 bg-clip-text font-heading text-[15px] font-extrabold tracking-tight text-transparent">{SCHOOL.short}</h2>
            <p className="text-xs font-bold tracking-wide text-blue-600 dark:text-cyan-300">Nursery ERP</p>
          </div>
          <CollapseToggle />
        </div>
        <p className="mt-5 bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text font-heading text-base font-extrabold tracking-wide text-transparent">
          {(user?.role === "admin" ? "Principal" : "Teacher").toUpperCase()} PORTAL
        </p>
      </SidebarHeader>
      <SidebarContent className="gap-0 px-3 py-3">
        {groups.map((group) => (
          <SidebarGroup key={group.label} className="px-0 py-2">
            <SidebarGroupLabel className="h-7 px-2 font-heading text-[12px] font-bold uppercase tracking-[0.08em] text-slate-600 dark:text-cyan-300/70">{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {group.items.map((item) => {
                  const active = location.pathname === item.url;
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={{ children: item.title, className: FLYOUT_CLASS, sideOffset: 10 }}
                        className={`relative h-10 rounded-xl border px-3 text-[14px] font-bold transition-all ${active ? "border-white/70 bg-gradient-to-r from-blue-600/95 to-cyan-400/90 text-white shadow-[0_8px_24px_rgba(6,182,212,0.38),inset_0_1px_0_rgba(255,255,255,0.5)] hover:text-white dark:border-cyan-300/30" : "border-transparent text-slate-700 hover:border-white/80 hover:bg-white/65 hover:text-slate-900 hover:shadow-[0_8px_18px_rgba(15,23,42,0.08)] dark:text-blue-100/85 dark:hover:border-cyan-400/25 dark:hover:bg-blue-500/10 dark:hover:text-white"}`}
                      >
                        <Link to={item.url} onClick={close}>
                          <item.icon className="h-[18px] w-[18px] shrink-0" />
                          <span className="truncate">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="gap-2 border-t border-slate-200/60 bg-white/35 p-4 dark:border-blue-400/10 dark:bg-[#0a1220]/50">
        <a href="/" target="_blank" rel="noreferrer" className="flex h-10 items-center justify-center gap-2 rounded-xl border border-white/90 bg-white/65 text-sm font-bold text-slate-800 shadow-[0_8px_18px_rgba(15,23,42,0.08)] dark:border-blue-400/15 dark:bg-blue-500/10 dark:text-blue-50">
          <Globe className="h-4 w-4" /> School website <ExternalLink className="h-3 w-3 opacity-60" />
        </a>
        <button onClick={onLogout} className="flex h-10 items-center justify-center gap-2 rounded-xl border border-white/90 bg-white/65 text-sm font-bold text-slate-800 shadow-[0_8px_18px_rgba(15,23,42,0.08)] hover:bg-white dark:border-blue-400/15 dark:bg-blue-500/10 dark:text-blue-50">
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}

function GlassTopbar({ title, groups, user, onLogout }) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { isMobile } = useSidebar();
  const [open, setOpen] = useState(false);
  const items = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const { data: notices = [] } = useQuery({
    queryKey: ["notices", "bell"],
    queryFn: async () => (await listAll("Notice", "-created_date")).slice(0, 6),
  });

  return (
    <header className="sticky top-2 z-30 mx-2 mt-2 rounded-[20px] border border-white/80 bg-white/65 px-3 py-2.5 shadow-[0_18px_40px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl transition-colors duration-300 dark:border-blue-400/10 dark:bg-[#0c1526]/80 dark:shadow-[0_18px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(96,165,250,0.1)] sm:top-3 sm:mx-3 sm:mt-3 sm:rounded-[24px] sm:px-4 sm:py-3 lg:mx-6 lg:px-5">
      <div className="flex items-center gap-2 sm:gap-3">
        <SidebarTrigger className="h-10 w-10 shrink-0 rounded-xl border border-slate-200/70 bg-white/70 text-slate-700 shadow-sm dark:border-blue-400/15 dark:bg-blue-500/10 dark:text-blue-100 sm:h-9 sm:w-9" />
        <h1 className="min-w-0 flex-1 truncate font-heading text-sm font-extrabold sm:text-base">
          {!isMobile && <span className="bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 bg-clip-text text-transparent dark:from-blue-400 dark:via-sky-400 dark:to-cyan-400">{SCHOOL.short}</span>}
          <span className={isMobile ? "text-slate-800 dark:text-blue-50" : "font-body font-semibold text-slate-600 dark:text-blue-200/70"}>{isMobile ? "" : " — "}{title}</span>
        </h1>

        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button className="mx-auto hidden h-9 max-w-sm flex-1 items-center gap-2 rounded-full bg-slate-200/70 px-3 text-sm text-slate-500 transition-colors hover:bg-slate-200 dark:bg-blue-500/10 dark:text-blue-200/70 md:flex">
              <Search className="h-4 w-4 shrink-0" /> <span className="truncate">Search pages…</span>
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-72 p-0">
            <Command>
              <CommandInput placeholder="Jump to a page…" />
              <CommandList>
                <CommandEmpty>No matching page.</CommandEmpty>
                <CommandGroup>
                  {items.map((i) => (
                    <CommandItem key={i.url} onSelect={() => { setOpen(false); navigate(i.url); }} className="cursor-pointer">
                      <i.icon className="mr-2 h-4 w-4" /> {i.title}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
          <Popover>
            <PopoverTrigger asChild>
              <button className="relative grid h-10 w-10 place-items-center rounded-full text-slate-700 transition-all hover:bg-slate-200/70 dark:text-blue-100 dark:hover:bg-blue-500/15 sm:h-8 sm:w-8" aria-label="Notifications">
                <Bell className="h-4 w-4" />
                {notices.length > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64">
              <p className="mb-1 text-sm font-semibold">Latest notices</p>
              {notices.length === 0 ? (
                <p className="text-xs text-slate-500">You're all caught up.</p>
              ) : (
                <ul className="max-h-72 space-y-1 overflow-auto">
                  {notices.map((n) => (
                    <li key={n.id}>
                      <button onClick={() => navigate("/app/notices")} className="w-full rounded-lg px-2 py-1.5 text-left hover:bg-slate-50 dark:hover:bg-blue-500/10">
                        <p className="line-clamp-1 text-xs font-semibold">{n.title}</p>
                        <p className="text-[11px] text-slate-500">{fmtDate(n.event_date || n.created_date)}</p>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild>
              <button className="grid h-10 w-10 place-items-center rounded-full text-slate-700 transition-all hover:bg-slate-200/70 dark:text-blue-100 dark:hover:bg-blue-500/15 sm:h-8 sm:w-8" aria-label="Settings">
                <Settings className="h-4 w-4" />
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-56">
              <p className="mb-2 text-sm font-semibold">Settings</p>
              <button onClick={toggleTheme} className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50 dark:border-blue-400/15 dark:hover:bg-blue-500/10">
                <span className="flex items-center gap-2">
                  {theme === "dark" ? <Moon className="h-4 w-4 text-cyan-300" /> : <Sun className="h-4 w-4 text-amber-500" />}
                  {theme === "dark" ? "Dark mode" : "Light mode"}
                </span>
                <span className={`relative h-5 w-9 rounded-full transition-colors ${theme === "dark" ? "bg-gradient-to-r from-blue-500 to-cyan-400" : "bg-slate-300"}`}>
                  <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${theme === "dark" ? "left-4" : "left-0.5"}`} />
                </span>
              </button>
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild>
              <button className="grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-white transition-all hover:opacity-80 sm:h-8 sm:w-8" aria-label="Profile">
                <User className="h-4 w-4" />
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-60">
              <p className="truncate text-sm font-semibold">{user?.full_name || user?.email}</p>
              <p className="mb-3 truncate text-xs text-slate-500">{user?.email} · {user?.roleLabel}</p>
              <button onClick={onLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40">
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </header>
  );
}

function MobileTabBar({ groups }) {
  const location = useLocation();
  const items = groups.flatMap((g) => g.items).slice(0, 5);
  return (
    <nav className="no-print fixed inset-x-2 bottom-2 z-40 flex justify-around rounded-[22px] border border-white/80 bg-white/80 px-1 py-1.5 shadow-[0_12px_30px_rgba(15,23,42,0.18)] backdrop-blur-2xl dark:border-blue-400/10 dark:bg-[#0c1526]/90 md:hidden">
      {items.map((i) => {
        const active = location.pathname === i.url;
        return (
          <Link key={i.url} to={i.url} className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5 text-[10px] font-bold ${active ? "bg-gradient-to-r from-blue-600 to-cyan-400 text-white" : "text-slate-500 dark:text-blue-200/70"}`}>
            <i.icon className="h-5 w-5" />
            <span className="w-full truncate text-center">{i.title.split(" ")[0]}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export default function AppLayout({ children }) {
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();
  useTheme(); // applies the saved theme class
  const groups = navFor(isAdmin);
  return (
    <SidebarProvider defaultOpen>
      <div className={`relative flex min-h-screen w-full text-slate-950 dark:text-blue-50 ${APP_BG_CLASS}`}>
        <AmbientBlobs />
        <GlassSidebar groups={groups} user={user} onLogout={logout} />
        <main className="flex min-w-0 flex-1 flex-col">
          <GlassTopbar title={pageTitle(location.pathname)} groups={groups} user={user} onLogout={logout} />
          <div className="app-main-scroll relative flex-1 overflow-auto p-3 pb-28 md:pb-6 lg:p-6">{children}</div>
          <MobileTabBar groups={groups} />
        </main>
      </div>
    </SidebarProvider>
  );
}
