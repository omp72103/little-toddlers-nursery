import { db, listAll } from "@/api/base44Client";
import { programFee } from "@/lib/config";
import { monthLabel, today } from "@/lib/format";

// Sample data so the principal can explore every screen before entering real children.
// Every sample student's admission number starts with DEMO- so it can be removed cleanly.
const KIDS = [
  ["Aarav Naik", "Boy", "Playgroup", "2024-06-05", "Rohan", "Sneha", "Cunchelim, Mapusa", "Dust"],
  ["Myra Fernandes", "Girl", "Nursery", "2023-01-17", "Joel", "Maria", "Karaswada, Mapusa", ""],
  ["Kiaan Gaonkar", "Boy", "LKG", "2022-02-18", "Prakash", "Asha", "Guirim, Bardez", ""],
  ["Anaya D'Souza", "Girl", "UKG", "2021-10-13", "Anthony", "Priya", "Khorlim, Mapusa", "Peanuts"],
  ["Vihaan Parab", "Boy", "Playgroup", "2024-03-18", "Vishal", "Neha", "Angod, Mapusa", ""],
  ["Sara Rodrigues", "Girl", "Nursery", "2023-02-18", "Mario", "Lavina", "Khorlim, Mapusa", "Milk"],
  ["Reyansh Shetye", "Boy", "LKG", "2022-09-14", "Sanjay", "Pooja", "Karaswada, Mapusa", ""],
  ["Ira Kamat", "Girl", "UKG", "2021-04-26", "Nilesh", "Sneha", "Duler, Mapusa", ""],
  ["Ethan Pereira", "Boy", "Playgroup", "2024-12-15", "Joel", "Sheryl", "Karaswada, Mapusa", ""],
  ["Aadhya Mandrekar", "Girl", "Nursery", "2023-03-16", "Rohan", "Priya", "Angod, Mapusa", ""],
  ["Ryan Colaco", "Boy", "LKG", "2022-12-12", "Anthony", "Lavina", "Cunchelim, Mapusa", "Peanuts"],
  ["Kyra Harmalkar", "Girl", "UKG", "2021-12-22", "Prakash", "Neha", "Angod, Mapusa", ""],
  ["Arjun Chodankar", "Boy", "Daycare", "2023-12-13", "Vishal", "Priya", "Duler, Mapusa", ""],
  ["Zoe Menezes", "Girl", "Nursery", "2023-02-16", "Mario", "Sheryl", "Guirim, Bardez", ""],
  ["Shaurya Salgaonkar", "Boy", "LKG", "2022-07-28", "Sanjay", "Maria", "Karaswada, Mapusa", ""],
  ["Navya Morajkar", "Girl", "UKG", "2021-07-28", "Anthony", "Asha", "Guirim, Bardez", ""],
  ["Liam Dias", "Boy", "Playgroup", "2024-03-03", "Joel", "Asha", "Khorlim, Mapusa", ""],
  ["Saanvi Volvoikar", "Girl", "Daycare", "2022-10-06", "Nilesh", "Pooja", "Karaswada, Mapusa", "Dust"],
];

const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const pastSchoolDays = (n) => {
  const out = [];
  const d = new Date();
  while (out.length < n) {
    if (d.getDay() !== 0) out.push(iso(d));
    d.setDate(d.getDate() - 1);
  }
  return out;
};

export async function loadDemoData(onStep = () => {}) {
  onStep("Adding children…");
  const year = new Date().getFullYear();
  const studentRecs = KIDS.map(([name, gender, program, dob, father, mother, address, allergies], i) => {
    const last = name.split(" ").slice(1).join(" ");
    const phone = `98${String(23456781 + i * 7919).slice(0, 8)}`;
    return {
      admission_no: `DEMO-${String(i + 1).padStart(3, "0")}`, full_name: name, gender, program, dob, status: "Active",
      admission_date: `${year}-06-0${(i % 9) + 1}`, father_name: `${father} ${last}`, mother_name: `${mother} ${last}`,
      phone, whatsapp: phone, address, allergies: allergies || undefined, authorised_pickups: `Mother, Father`,
      blood_group: ["O+", "B+", "A+", "AB+"][i % 4], emergency_contact: phone, monthly_fee: programFee(program),
    };
  });
  await db.Student.bulkCreate(studentRecs);
  const students = (await listAll("Student")).filter((s) => String(s.admission_no).startsWith("DEMO-"));

  onStep("Marking attendance…");
  const days = pastSchoolDays(6).slice(1); // leave today unmarked so it can be tried
  const att = [];
  days.forEach((date, di) => {
    students.forEach((s, si) => {
      const r = (si * 7 + di * 13) % 17;
      att.push({ date, program: s.program, student_id: s.id, student_name: s.full_name, status: r === 0 ? "Absent" : r === 5 ? "Late" : r === 11 && di % 2 ? "Leave" : "Present" });
    });
  });
  for (let i = 0; i < att.length; i += 100) await db.Attendance.bulkCreate(att.slice(i, i + 100));

  onStep("Creating fee invoices and receipts…");
  const now = new Date();
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const thisP = monthLabel(now);
  const prevP = monthLabel(prev);
  let n = 1;
  const invs = [];
  students.forEach((s, i) => {
    const amt = Number(s.monthly_fee);
    invs.push({ invoice_no: `INV-${year}-D${String(n++).padStart(3, "0")}`, student_id: s.id, student_name: s.full_name, program: s.program, phone: s.phone, period: prevP, description: "Monthly tuition fee", amount: amt, discount: 0, paid_amount: i % 6 === 0 ? 0 : amt, due_date: iso(new Date(prev.getFullYear(), prev.getMonth(), 10)), status: i % 6 === 0 ? "Due" : "Paid" });
    const paidNow = i % 3 === 0 ? amt : i % 4 === 0 ? Math.round(amt / 2) : 0;
    invs.push({ invoice_no: `INV-${year}-D${String(n++).padStart(3, "0")}`, student_id: s.id, student_name: s.full_name, program: s.program, phone: s.phone, period: thisP, description: "Monthly tuition fee", amount: amt, discount: 0, paid_amount: paidNow, due_date: iso(new Date(now.getFullYear(), now.getMonth(), 10)), status: paidNow >= amt ? "Paid" : paidNow > 0 ? "Partial" : "Due" });
  });
  await db.FeeInvoice.bulkCreate(invs);
  const savedInv = (await listAll("FeeInvoice")).filter((i) => String(i.invoice_no).includes("-D"));
  let r = 1;
  const pays = savedInv.filter((i) => Number(i.paid_amount) > 0).map((i, k) => ({
    receipt_no: `RCPT-${year}-D${String(r++).padStart(3, "0")}`, invoice_id: i.id, student_id: i.student_id, student_name: i.student_name,
    program: i.program, period: i.period, amount: Number(i.paid_amount), mode: ["UPI", "Cash", "UPI", "Bank transfer"][k % 4],
    reference: k % 4 === 0 ? `UPI${4021 + k}` : undefined,
    paid_on: i.period === thisP ? pastSchoolDays(4)[k % 4] : iso(new Date(prev.getFullYear(), prev.getMonth(), 5 + (k % 15))),
  }));
  if (pays.length) await db.Payment.bulkCreate(pays);

  onStep("Adding enquiries and notices…");
  const fu = pastSchoolDays(3);
  await db.Enquiry.bulkCreate([
    { parent_name: "Sonia Pai", phone: "9822011223", child_name: "Advik Pai", child_dob: "2024-02-10", program: "Playgroup", source: "Website", status: "New", message: "Is there a seat in the morning batch?", notes: "[sample]" },
    { parent_name: "Clinton Fernandes", phone: "9822033445", child_name: "Mia Fernandes", child_dob: "2023-05-21", program: "Nursery", source: "JustDial", status: "Contacted", follow_up_date: fu[0], notes: "[sample] Wants to visit on Saturday" },
    { parent_name: "Rupali Naik", phone: "9822055667", child_name: "Ishaan Naik", child_dob: "2022-08-30", program: "LKG", source: "Referral", status: "Visit scheduled", follow_up_date: fu[2], notes: "[sample] Referred by Kamat family" },
    { parent_name: "Fatima Shaikh", phone: "9822077889", child_name: "Ayaan Shaikh", child_dob: "2021-11-02", program: "UKG", source: "Walk-in", status: "New", notes: "[sample]" },
    { parent_name: "Pedro Lobo", phone: "9822099001", child_name: "Ella Lobo", child_dob: "2023-09-14", program: "Daycare", source: "Phone", status: "Lost", notes: "[sample] Moved to Panjim" },
  ]);
  await db.Notice.bulkCreate([
    { title: "Christmas celebration 🎄", body: "Our little ones will perform carols and a nativity play. Parents are welcome! Children may come dressed in red or white. (sample)", category: "Event", audience: "All parents", event_date: `${year}-12-23`, is_public: true, pinned: true },
    { title: "Christmas & New Year holidays", body: "School will remain closed from 24 Dec to 1 Jan. Classes resume on 2 Jan. (sample)", category: "Holiday", audience: "All parents", event_date: `${year}-12-24`, is_public: true },
    { title: "Fee reminder", body: `Kindly clear the ${thisP} fees by the 10th. You can pay by UPI or at the office. (sample)`, category: "Fees", audience: "All parents", is_public: false },
  ]);
  onStep("Done");
  return students.length;
}

export async function clearDemoData(onStep = () => {}) {
  onStep("Finding sample records…");
  const students = (await listAll("Student")).filter((s) => String(s.admission_no || "").startsWith("DEMO-"));
  const ids = students.map((s) => s.id);
  if (ids.length) {
    onStep("Removing attendance, fees and receipts…");
    await db.Attendance.deleteMany({ student_id: { $in: ids } });
    await db.Payment.deleteMany({ student_id: { $in: ids } });
    await db.FeeInvoice.deleteMany({ student_id: { $in: ids } });
    await db.Student.deleteMany({ id: { $in: ids } });
  }
  onStep("Removing sample enquiries and notices…");
  const enq = (await listAll("Enquiry")).filter((e) => String(e.notes || "").startsWith("[sample]"));
  for (const e of enq) await db.Enquiry.delete(e.id);
  const notices = (await listAll("Notice")).filter((n) => String(n.body || "").endsWith("(sample)"));
  for (const n of notices) await db.Notice.delete(n.id);
  return ids.length;
}
