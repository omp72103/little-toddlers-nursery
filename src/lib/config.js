// School details shown on the website, receipts and WhatsApp messages.
// Replace the placeholder values with the nursery's real details.
export const SCHOOL = {
  name: "Little Toddlers Nursery",
  short: "Little Toddlers",
  tagline: "Where little feet take their first big steps",
  address: "Near the Church, Cunchelim, Mapusa, Goa 403507",
  mapQuery: "Cunchelim Church, Mapusa, Goa",
  phone: "+91 90000 00000",
  whatsapp: "919000000000",
  email: "hello@littletoddlers.in",
  hours: "Mon – Sat · 8:30 AM – 12:30 PM",
  daycareHours: "Daycare till 5:30 PM",
  upiId: "littletoddlers@upi",
  academicYear: "2026-27",
};

export const PROGRAMS = [
  { key: "Playgroup", age: "1.5 – 2.5 yrs", fee: 2500, color: "from-pink-400 to-rose-400", bg: "bg-pink-50", emoji: "🧸",
    blurb: "Gentle first steps away from home — sensory play, songs, stories and lots of cuddles.", ratio: "1 : 8" },
  { key: "Nursery", age: "2.5 – 3.5 yrs", fee: 2800, color: "from-amber-400 to-orange-400", bg: "bg-amber-50", emoji: "🎨",
    blurb: "Colours, shapes, rhymes and early words — building confidence through play.", ratio: "1 : 10" },
  { key: "LKG", age: "3.5 – 4.5 yrs", fee: 3000, color: "from-emerald-400 to-teal-400", bg: "bg-emerald-50", emoji: "🔤",
    blurb: "Phonics, numbers, fine-motor skills and storytelling in English, Konkani & Hindi.", ratio: "1 : 12" },
  { key: "UKG", age: "4.5 – 5.5 yrs", fee: 3000, color: "from-sky-400 to-blue-500", bg: "bg-sky-50", emoji: "🚀",
    blurb: "Reading, writing and number readiness so children step into Std I with confidence.", ratio: "1 : 12" },
  { key: "Daycare", age: "1.5 – 6 yrs", fee: 4500, color: "from-violet-400 to-purple-500", bg: "bg-violet-50", emoji: "🌙",
    blurb: "Safe, homely after-school care with meals, nap time and supervised play.", ratio: "1 : 6" },
];
export const PROGRAM_KEYS = PROGRAMS.map((p) => p.key);
export const programFee = (key) => PROGRAMS.find((p) => p.key === key)?.fee || 0;

export const ROLE_LABEL = { admin: "Principal / Owner", teacher: "Teacher", user: "No access yet" };
