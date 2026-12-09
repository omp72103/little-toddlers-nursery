import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowRight, CalendarHeart, CheckCircle2, Clock, Heart, Loader2, MapPin, Menu, MessageCircle,
  Music, Phone, ShieldCheck, Smile, Sparkles, Apple, Palette, Users, X, LogIn, Mail,
} from "lucide-react";
import { db } from "@/api/base44Client";
import { PROGRAMS, PROGRAM_KEYS, SCHOOL } from "@/lib/config";
import { fmtDate, waLink } from "@/lib/format";
import { Wordmark } from "@/components/landing/Logo";
import { Cloud, GalleryTile, HeroScene, Star, Wave } from "@/components/landing/Art";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] } }),
};

function SectionTitle({ kicker, title, sub, light }) {
  return (
    <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }} variants={fadeUp} className="mx-auto mb-12 max-w-2xl text-center">
      <span className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-extrabold uppercase tracking-wider ${light ? "bg-white/20 text-white" : "bg-[#fff0d6] text-[#e0852b]"}`}>
        <Sparkles className="h-4 w-4" /> {kicker}
      </span>
      <h2 className={`mt-4 text-4xl font-extrabold leading-tight sm:text-5xl ${light ? "!text-white" : ""}`}>{title}</h2>
      {sub && <p className={`mt-3 text-lg ${light ? "text-white/85" : "text-[#6b5a7d]"}`}>{sub}</p>}
    </motion.div>
  );
}

const NAV_LINKS = [
  ["Programs", "#programs"],
  ["Why us", "#why"],
  ["A day here", "#day"],
  ["Gallery", "#gallery"],
  ["Contact", "#contact"],
];

function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    on();
    window.addEventListener("scroll", on);
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "py-2" : "py-4"}`}>
      <div className={`mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-full px-4 py-2 transition-all duration-300 sm:px-6 ${scrolled ? "mx-3 border-2 border-white bg-white/85 shadow-[0_12px_30px_-10px_rgba(76,40,120,0.25)] backdrop-blur-xl sm:mx-6 lg:mx-auto" : ""}`}>
        <a href="#top"><Wordmark /></a>
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map(([l, h]) => (
            <a key={h} href={h} className="rounded-full px-4 py-2 font-kid text-lg font-bold text-[#4b3a5e] transition hover:bg-[#fff0d6] hover:text-[#e0852b]">{l}</a>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Link to="/login" className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-kid text-base font-bold text-[#6b5a7d] hover:bg-white">
            <LogIn className="h-4 w-4" /> Staff login
          </Link>
          <a href="#enquire" className="btn-kid bg-gradient-to-r from-[#ff6b8b] to-[#ff8f6b] !px-5 !py-2.5 !text-base">Book a visit</a>
        </div>
        <button onClick={() => setOpen(!open)} className="grid h-11 w-11 place-items-center rounded-full bg-white text-[#2e1f47] shadow lg:hidden" aria-label="Menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="kid-card mx-3 mt-2 p-4 lg:hidden">
          {NAV_LINKS.map(([l, h]) => (
            <a key={h} href={h} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 font-kid text-xl font-bold text-[#2e1f47] hover:bg-[#fff0d6]">{l}</a>
          ))}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Link to="/login" className="btn-kid bg-[#9b6bff] !text-base">Staff login</Link>
            <a href="#enquire" onClick={() => setOpen(false)} className="btn-kid bg-[#ff6b8b] !text-base">Book a visit</a>
          </div>
        </motion.div>
      )}
    </header>
  );
}

function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 120]);
  return (
    <section id="top" ref={ref} className="relative overflow-hidden bg-gradient-to-b from-[#fff4dc] via-[#ffe9e0] to-[#ffeef6] pt-32 sm:pt-36">
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-50" />
      <Cloud className="cloud-drift pointer-events-none absolute top-28 h-14 w-28 opacity-90" style={{ animationDuration: "55s" }} />
      <Cloud className="cloud-drift pointer-events-none absolute top-52 h-10 w-20 opacity-70" style={{ animationDuration: "75s", animationDelay: "-30s" }} />
      <Cloud className="cloud-drift pointer-events-none absolute top-16 h-12 w-24 opacity-80" style={{ animationDuration: "65s", animationDelay: "-50s" }} />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.05fr_1fr]">
        <motion.div initial="hidden" animate="show" className="text-center lg:text-left">
          <motion.span custom={0} variants={fadeUp} className="inline-flex items-center gap-2 rounded-full border-2 border-white bg-white/80 px-4 py-2 text-sm font-extrabold text-[#e0852b] shadow-sm">
            <CalendarHeart className="h-4 w-4" /> Admissions open · {SCHOOL.academicYear}
          </motion.span>
          <motion.h1 custom={1} variants={fadeUp} className="mt-5 text-[44px] font-extrabold leading-[1.02] sm:text-6xl lg:text-7xl">
            Where <span className="text-rainbow">little feet</span> take their first <span className="relative inline-block pb-2">big steps<svg viewBox="0 0 200 20" className="absolute -bottom-3 left-0 h-4 w-full sm:-bottom-4" preserveAspectRatio="none" aria-hidden><path d="M2 14C50 2 150 2 198 14" stroke="#FFB547" strokeWidth="6" fill="none" strokeLinecap="round" /></svg></span>
          </motion.h1>
          <motion.p custom={2} variants={fadeUp} className="mx-auto mt-6 max-w-xl text-lg font-semibold text-[#6b5a7d] sm:text-xl lg:mx-0">
            A warm, play-based nursery near the Church in Cunchelim, Mapusa — Playgroup, Nursery, LKG, UKG and Daycare for children aged 1½ to 6.
          </motion.p>
          <motion.div custom={3} variants={fadeUp} className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start sm:justify-center">
            <a href="#enquire" className="btn-kid bg-gradient-to-r from-[#ff6b8b] to-[#ff8f6b] text-xl">Enquire for admission <ArrowRight className="h-5 w-5" /></a>
            <a href={waLink(SCHOOL.whatsapp, `Hello ${SCHOOL.name}, I'd like to know about admissions.`)} target="_blank" rel="noreferrer" className="btn-kid bg-[#25D366] text-xl">
              <MessageCircle className="h-5 w-5" /> WhatsApp us
            </a>
          </motion.div>
          <motion.div custom={4} variants={fadeUp} className="mt-8 flex flex-wrap justify-center gap-2.5 lg:justify-start">
            {[
              [ShieldCheck, "Safe & caring", "#5BD3A0"],
              [Palette, "Play-way learning", "#4AA8FF"],
              [Heart, "Small, loving classes", "#FF6B8B"],
            ].map(([I, t, c]) => (
              <span key={t} className="inline-flex items-center gap-2 rounded-full border-2 border-white bg-white/70 px-4 py-2 text-sm font-extrabold text-[#4b3a5e] shadow-sm">
                <I className="h-4 w-4" style={{ color: c }} /> {t}
              </span>
            ))}
          </motion.div>
        </motion.div>
        <motion.div style={{ y }}>
          <HeroScene />
        </motion.div>
      </div>
      <Wave fill="#ffffff" className="relative mt-6" />
    </section>
  );
}

function Highlights() {
  const items = [
    ["1½ – 6", "years age group", "#FF6B8B"],
    ["5", "programs incl. daycare", "#FFB547"],
    ["3", "languages: English, Konkani, Hindi", "#5BD3A0"],
    ["Mon–Sat", "school days", "#4AA8FF"],
  ];
  return (
    <section className="relative bg-white px-5 pb-10 sm:px-8">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 lg:grid-cols-4">
        {items.map(([n, l, c], i) => (
          <motion.div key={l} custom={i} initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="kid-card relative overflow-hidden p-5 text-center">
            <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-20" style={{ background: c }} />
            <p className="font-kid text-4xl font-extrabold" style={{ color: c }}>{n}</p>
            <p className="mt-1 text-sm font-bold text-[#6b5a7d]">{l}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Programs() {
  return (
    <section id="programs" className="relative scroll-mt-24 bg-white px-5 py-20 sm:px-8">
      <Star className="absolute left-[6%] top-16 h-8 w-8 animate-wiggle" />
      <Star className="absolute right-[8%] top-40 h-6 w-6 animate-wiggle" color="#FF9ACB" />
      <SectionTitle kicker="Our programs" title="A happy class for every little age" sub="Small groups, gentle routines and a curriculum built around play, stories and discovery." />
      <div className="mx-auto grid max-w-7xl gap-6 sm:grid-cols-2 lg:grid-cols-5">
        {PROGRAMS.map((p, i) => (
          <motion.div
            key={p.key}
            custom={i}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={fadeUp}
            whileHover={{ y: -10, rotate: i % 2 ? 1.5 : -1.5 }}
            className="kid-card group flex flex-col overflow-hidden"
          >
            <div className={`relative grid h-36 place-items-center bg-gradient-to-br ${p.color}`}>
              <div className="bg-dots absolute inset-0 opacity-30" />
              <span className="relative text-6xl transition-transform duration-500 group-hover:scale-125 group-hover:rotate-6">{p.emoji}</span>
              <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold text-[#2e1f47]">{p.age}</span>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h3 className="text-2xl font-extrabold">{p.key}</h3>
              <p className="mt-2 flex-1 text-[15px] font-semibold leading-relaxed text-[#6b5a7d]">{p.blurb}</p>
              <div className="mt-4 flex items-center justify-between text-xs font-extrabold text-[#9a8aab]">
                <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> Ratio {p.ratio}</span>
              </div>
              <a href={`#enquire`} onClick={() => window.dispatchEvent(new CustomEvent("ltn:program", { detail: p.key }))} className={`mt-4 inline-flex items-center justify-center gap-1 rounded-full bg-gradient-to-r ${p.color} px-4 py-2.5 font-kid text-base font-bold text-white shadow-md transition hover:shadow-lg`}>
                Enquire <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function WhyUs() {
  const items = [
    [ShieldCheck, "Safe & secure", "Child-safe rooms, supervised play and pick-up only by people you authorise.", "#5BD3A0"],
    [Palette, "Learning through play", "Montessori-inspired corners for art, blocks, sand, sensory and pretend play.", "#4AA8FF"],
    [Heart, "Loving teachers", "Patient, trained teachers who know every child by name — and by smile.", "#FF6B8B"],
    [Apple, "Healthy routine", "Snack time, hand-washing habits, rest and outdoor play every single day.", "#FFB547"],
    [MessageCircle, "Updates on WhatsApp", "Notices, fee reminders and class news sent straight to your phone.", "#25D366"],
    [Music, "Goan festivals & fun", "Christmas, Ganesh Chaturthi, Sao Joao, Annual Day — we celebrate them all.", "#9B6BFF"],
  ];
  return (
    <section id="why" className="relative scroll-mt-24 overflow-hidden bg-gradient-to-br from-[#7c5cff] via-[#9b6bff] to-[#ff7eb3] px-5 py-24 sm:px-8">
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-20" />
      <div className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-yellow-200/20 blur-2xl" />
      <SectionTitle light kicker="Why parents choose us" title="A second home, full of giggles" sub="Everything we do is designed around your child feeling safe, seen and happy." />
      <div className="relative mx-auto grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([I, t, d, c], i) => (
          <motion.div key={t} custom={i} initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} whileHover={{ y: -6 }} className="rounded-[28px] border-2 border-white/40 bg-white/95 p-6 shadow-[0_20px_40px_-16px_rgba(40,10,80,0.5)]">
            <span className="grid h-14 w-14 place-items-center rounded-2xl text-white shadow-md" style={{ background: c }}>
              <I className="h-7 w-7" />
            </span>
            <h3 className="mt-4 text-2xl font-extrabold">{t}</h3>
            <p className="mt-1.5 font-semibold leading-relaxed text-[#6b5a7d]">{d}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function DayTimeline() {
  const steps = [
    ["8:30", "Hello & free play", "Warm welcomes, hugs and toys to settle in.", "🌞", "#FFB547"],
    ["9:00", "Circle time", "Prayer, songs, weather and our day's plan.", "🎵", "#FF6B8B"],
    ["9:30", "Learning corners", "Phonics, numbers, puzzles and building.", "🧩", "#4AA8FF"],
    ["10:15", "Snack break", "Healthy tiffin and clean-hands habits.", "🍎", "#5BD3A0"],
    ["10:45", "Outdoor play", "Running, sand pit, slides and games.", "🛝", "#9B6BFF"],
    ["11:30", "Art & music", "Colours, craft, rhymes and dance.", "🎨", "#FF8F6B"],
    ["12:15", "Story & goodbye", "A story, a song and home time.", "📚", "#25B0C7"],
  ];
  return (
    <section id="day" className="relative scroll-mt-24 bg-[#fffaf0] px-5 py-24 sm:px-8">
      <SectionTitle kicker="A day at Little Toddlers" title="Fun, rhythm and lots of learning" sub={`School hours ${SCHOOL.hours}. ${SCHOOL.daycareHours}.`} />
      <div className="relative mx-auto max-w-4xl">
        <div className="absolute bottom-4 left-7 top-4 w-1.5 rounded-full bg-gradient-to-b from-[#FFB547] via-[#FF6B8B] to-[#9B6BFF] sm:left-1/2 sm:-translate-x-1/2" />
        {steps.map(([time, t, d, e, c], i) => (
          <motion.div
            key={t}
            initial={{ opacity: 0, x: i % 2 ? 40 : -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className={`relative mb-6 flex items-center gap-5 pl-0 sm:w-1/2 ${i % 2 ? "sm:ml-auto sm:pl-12" : "sm:flex-row-reverse sm:pr-12 sm:text-right"}`}
          >
            <span className={`relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-full border-4 border-white text-2xl shadow-lg sm:absolute ${i % 2 ? "sm:-left-7" : "sm:-right-7"}`} style={{ background: c }}>{e}</span>
            <div className="kid-card flex-1 p-5">
              <span className="font-kid text-sm font-extrabold uppercase tracking-wider" style={{ color: c }}>{time} AM</span>
              <h3 className="text-2xl font-extrabold">{t}</h3>
              <p className="font-semibold text-[#6b5a7d]">{d}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Gallery() {
  const tiles = [
    ["Art & craft", "🖍️", "#ffd6e0", "#ffb3c6", -2],
    ["Music & dance", "🥁", "#d6ecff", "#a8d4ff", 2],
    ["Festival days", "🪔", "#fff0c2", "#ffd56b", -1],
    ["Outdoor play", "⚽", "#d4f7e5", "#8fe3b8", 1.5],
    ["Story time", "📖", "#eadcff", "#c9adff", -1.5],
    ["Annual day", "🎭", "#ffe1d1", "#ffb38f", 2],
  ];
  return (
    <section id="gallery" className="relative scroll-mt-24 bg-white px-5 py-24 sm:px-8">
      <SectionTitle kicker="Little moments" title="Peek into our happy classrooms" sub="Every day brings something new to make, sing, build or explore." />
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-5 lg:grid-cols-3">
        {tiles.map(([t, e, f, to, r], i) => (
          <motion.div key={t} custom={i} initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
            <GalleryTile title={t} emoji={e} from={f} to={to} rotate={r} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Events() {
  const { data = [] } = useQuery({
    queryKey: ["public-notices"],
    queryFn: async () => {
      const page = await db.Notice.filter({ is_public: true }, { sort: "-created_date", limit: 6 });
      return Array.isArray(page) ? page : page.items || [];
    },
  });
  const fallback = [
    { id: "a", title: "Admissions open for " + SCHOOL.academicYear, body: "Book a visit to see our classrooms and meet the teachers.", category: "General" },
    { id: "b", title: "Christmas celebration", body: "Carols, a nativity play and a visit from Santa for our little ones.", category: "Event" },
    { id: "c", title: "Annual Day", body: "Our children take the stage — dances, songs and lots of smiles.", category: "Event" },
  ];
  const list = data.length ? data : fallback;
  const colors = ["#FF6B8B", "#4AA8FF", "#5BD3A0", "#FFB547", "#9B6BFF", "#FF8F6B"];
  return (
    <section className="relative bg-gradient-to-b from-white to-[#eef8ff] px-5 py-20 sm:px-8">
      <SectionTitle kicker="News & events" title="What's happening at school" />
      <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
        {list.slice(0, 3).map((n, i) => (
          <motion.div key={n.id} custom={i} initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="kid-card relative overflow-hidden p-6">
            <div className="absolute inset-x-0 top-0 h-2" style={{ background: colors[i % colors.length] }} />
            <span className="inline-block rounded-full px-3 py-1 text-xs font-extrabold text-white" style={{ background: colors[i % colors.length] }}>{n.category || "News"}</span>
            <h3 className="mt-3 text-2xl font-extrabold leading-tight">{n.title}</h3>
            {n.event_date && <p className="mt-1 text-sm font-bold text-[#9a8aab]">{fmtDate(n.event_date)}</p>}
            <p className="mt-2 line-clamp-4 font-semibold text-[#6b5a7d]">{n.body}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function EnquiryForm() {
  const empty = { parent_name: "", phone: "", email: "", child_name: "", child_dob: "", program: "", message: "" };
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const on = (e) => setF((x) => ({ ...x, program: e.detail }));
    window.addEventListener("ltn:program", on);
    return () => window.removeEventListener("ltn:program", on);
  }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!/^[+\d\s-]{10,15}$/.test(f.phone.trim())) return toast.error("Please enter a valid phone number");
    setBusy(true);
    try {
      const rec = { ...f, source: "Website", status: "New" };
      Object.keys(rec).forEach((k) => rec[k] === "" && delete rec[k]);
      await db.Enquiry.create(rec);
      setDone(true);
      setF(empty);
    } catch {
      toast.error("Couldn't send right now — please call or WhatsApp us instead.");
    } finally {
      setBusy(false);
    }
  };

  const inp = "h-12 w-full rounded-2xl border-2 border-[#f0e4ff] bg-[#fdfaff] px-4 font-bold text-[#2e1f47] outline-none transition placeholder:font-semibold placeholder:text-[#b9a9cc] focus:border-[#ff8fa8] focus:bg-white";
  return (
    <section id="enquire" className="relative scroll-mt-20 overflow-hidden bg-gradient-to-br from-[#ffe08a] via-[#ffc07a] to-[#ff9a8b] px-5 py-24 sm:px-8">
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-30" />
      <Cloud className="absolute -left-6 top-10 h-20 w-40 opacity-80" />
      <Cloud className="absolute -right-8 bottom-16 h-16 w-32 opacity-70" />
      <div className="relative mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[1fr_1.15fr]">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="text-center lg:pt-6 lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-1.5 text-sm font-extrabold uppercase tracking-wider text-[#e0852b]"><Smile className="h-4 w-4" /> Admissions {SCHOOL.academicYear}</span>
          <h2 className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl">Come say hello! 👋</h2>
          <p className="mt-3 text-lg font-bold text-[#5b4570]">Fill in a few details and we'll call you to plan a visit. It takes less than a minute.</p>
          <ol className="mt-8 space-y-4 text-left">
            {[
              ["Send an enquiry", "Tell us about your little one."],
              ["Visit the school", "Meet the teachers, see the classrooms."],
              ["Complete admission", "Simple forms and you're all set!"],
            ].map(([t, d], i) => (
              <li key={t} className="flex items-start gap-4 rounded-3xl bg-white/60 p-4 backdrop-blur">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white font-kid text-xl font-extrabold text-[#ff6b8b] shadow">{i + 1}</span>
                <span>
                  <span className="block font-kid text-xl font-extrabold text-[#2e1f47]">{t}</span>
                  <span className="font-semibold text-[#5b4570]">{d}</span>
                </span>
              </li>
            ))}
          </ol>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.95, y: 30 }} whileInView={{ opacity: 1, scale: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="kid-card relative p-6 sm:p-8">
          {done ? (
            <div className="py-10 text-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#5BD3A0] text-white shadow-lg">
                <CheckCircle2 className="h-10 w-10" />
              </motion.div>
              <h3 className="mt-5 text-3xl font-extrabold">Thank you!</h3>
              <p className="mt-2 font-semibold text-[#6b5a7d]">We've received your enquiry and will call you soon.</p>
              <button onClick={() => setDone(false)} className="btn-kid mt-6 bg-[#9b6bff] !text-base">Send another</button>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
              <h3 className="text-3xl font-extrabold sm:col-span-2">Admission enquiry</h3>
              <input required value={f.parent_name} onChange={set("parent_name")} placeholder="Parent's name *" className={inp} />
              <input required value={f.phone} onChange={set("phone")} inputMode="tel" placeholder="Phone / WhatsApp *" className={inp} />
              <input required value={f.child_name} onChange={set("child_name")} placeholder="Child's name *" className={inp} />
              <label className="relative">
                <span className="pointer-events-none absolute -top-2 left-4 bg-white px-1 text-[11px] font-extrabold text-[#9a8aab]">Child's date of birth</span>
                <input type="date" value={f.child_dob} onChange={set("child_dob")} className={inp} />
              </label>
              <select value={f.program} onChange={set("program")} className={`${inp} sm:col-span-2`}>
                <option value="">Which program? (optional)</option>
                {PROGRAM_KEYS.map((p) => <option key={p}>{p}</option>)}
              </select>
              <input type="email" value={f.email} onChange={set("email")} placeholder="Email (optional)" className={`${inp} sm:col-span-2`} />
              <textarea value={f.message} onChange={set("message")} rows={3} placeholder="Anything you'd like us to know?" className={`${inp} h-auto py-3 sm:col-span-2`} />
              <button disabled={busy} className="btn-kid bg-gradient-to-r from-[#ff6b8b] to-[#ff8f6b] text-xl disabled:opacity-60 sm:col-span-2">
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />} Send enquiry
              </button>
              <p className="text-center text-xs font-bold text-[#9a8aab] sm:col-span-2">We'll only use your number to contact you about admission.</p>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
}

function Contact() {
  const cards = [
    [MapPin, "Visit us", SCHOOL.address, "#FF6B8B"],
    [Phone, "Call us", SCHOOL.phone, "#4AA8FF"],
    [Clock, "School hours", `${SCHOOL.hours} · ${SCHOOL.daycareHours}`, "#5BD3A0"],
    [Mail, "Email", SCHOOL.email, "#9B6BFF"],
  ];
  return (
    <section id="contact" className="relative scroll-mt-24 bg-white px-5 py-24 sm:px-8">
      <SectionTitle kicker="Find us" title="Right near the Church in Cunchelim" />
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_1.3fr]">
        <div className="grid gap-4">
          {cards.map(([I, t, d, c], i) => (
            <motion.div key={t} custom={i} initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="kid-card flex items-center gap-4 p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white" style={{ background: c }}><I className="h-6 w-6" /></span>
              <span className="min-w-0">
                <span className="block font-kid text-lg font-extrabold">{t}</span>
                <span className="block break-words font-semibold text-[#6b5a7d]">{d}</span>
              </span>
            </motion.div>
          ))}
          <a href={waLink(SCHOOL.whatsapp, `Hello ${SCHOOL.name}!`)} target="_blank" rel="noreferrer" className="btn-kid bg-[#25D366]"><MessageCircle className="h-5 w-5" /> Chat on WhatsApp</a>
        </div>
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="kid-card min-h-[360px] overflow-hidden">
          <iframe title="Map" className="h-full min-h-[360px] w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${encodeURIComponent(SCHOOL.mapQuery)}&output=embed`} />
        </motion.div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative bg-[#2e1f47] text-white">
      <Wave fill="#2e1f47" className="absolute -top-[59px] sm:-top-[89px]" />
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:px-8 md:grid-cols-3">
        <div>
          <Wordmark dark />
          <p className="mt-4 max-w-xs font-semibold text-white/70">{SCHOOL.tagline}. Playgroup to UKG and Daycare in Cunchelim, Mapusa, Goa.</p>
        </div>
        <div>
          <p className="font-kid text-xl font-extrabold text-amber-200">Quick links</p>
          <ul className="mt-3 space-y-1.5 font-semibold text-white/75">
            {NAV_LINKS.map(([l, h]) => <li key={h}><a href={h} className="hover:text-white">{l}</a></li>)}
            <li><a href="#enquire" className="hover:text-white">Admission enquiry</a></li>
          </ul>
        </div>
        <div>
          <p className="font-kid text-xl font-extrabold text-amber-200">For staff</p>
          <p className="mt-3 font-semibold text-white/75">Teachers and the office manage admissions, fees, attendance and notices from the school ERP.</p>
          <Link to="/login" className="btn-kid mt-4 bg-gradient-to-r from-[#4AA8FF] to-[#9B6BFF] !text-base"><LogIn className="h-4 w-4" /> Staff login</Link>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-sm font-semibold text-white/50">© {new Date().getFullYear()} {SCHOOL.name}. Made with <Heart className="inline h-3.5 w-3.5 fill-rose-400 text-rose-400" /> in Goa.</div>
    </footer>
  );
}

export default function Landing() {
  useEffect(() => {
    document.documentElement.classList.remove("dark");
    document.documentElement.style.scrollBehavior = "smooth";
    return () => { document.documentElement.style.scrollBehavior = ""; };
  }, []);
  return (
    <div className="landing overflow-x-hidden bg-white">
      <Navbar />
      <Hero />
      <Highlights />
      <Programs />
      <WhyUs />
      <DayTimeline />
      <Gallery />
      <Events />
      <EnquiryForm />
      <Contact />
      <Footer />
      <motion.a
        href={waLink(SCHOOL.whatsapp, `Hello ${SCHOOL.name}, I'd like to know about admissions.`)}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1.5, type: "spring" }}
        whileHover={{ scale: 1.1 }}
        className="fixed bottom-5 right-5 z-50 grid h-16 w-16 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_rgba(37,211,102,0.5)]"
      >
        <MessageCircle className="h-8 w-8" />
        <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-30" />
      </motion.a>
    </div>
  );
}
