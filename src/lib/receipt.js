import { jsPDF } from "jspdf";
import { SCHOOL } from "@/lib/config";
import { fmtDate } from "@/lib/format";

const rupees = (n) => "Rs. " + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

function words(n) {
  n = Math.round(Number(n || 0));
  if (n === 0) return "Zero";
  const a = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const two = (x) => (x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? " " + a[x % 10] : ""));
  const three = (x) => (x >= 100 ? a[Math.floor(x / 100)] + " Hundred" + (x % 100 ? " " + two(x % 100) : "") : two(x));
  let out = "";
  const cr = Math.floor(n / 1e7); n %= 1e7;
  const l = Math.floor(n / 1e5); n %= 1e5;
  const t = Math.floor(n / 1e3); n %= 1e3;
  if (cr) out += three(cr) + " Crore ";
  if (l) out += two(l) + " Lakh ";
  if (t) out += two(t) + " Thousand ";
  if (n) out += three(n);
  return out.trim();
}

/** A5 fee receipt. */
export function downloadReceipt(p) {
  const doc = new jsPDF({ unit: "mm", format: "a5" });
  const W = doc.internal.pageSize.getWidth();
  // header band
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, W, 30, "F");
  doc.setFillColor(255, 181, 71);
  doc.circle(16, 15, 8, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text(SCHOOL.name, 28, 13);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text(SCHOOL.address, 28, 19);
  doc.text(`${SCHOOL.phone}  ·  ${SCHOOL.email}`, 28, 24);

  doc.setTextColor(30, 41, 59);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("FEE RECEIPT", W / 2, 42, { align: "center" });

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  const rows = [
    ["Receipt no.", p.receipt_no || "—"],
    ["Date", fmtDate(p.paid_on)],
    ["Student", p.student_name],
    ["Class", p.program || "—"],
    ["Fee period", p.period || "—"],
    ["Payment mode", `${p.mode || "—"}${p.reference ? ` (${p.reference})` : ""}`],
  ];
  let y = 52;
  rows.forEach(([k, v]) => {
    doc.setTextColor(100, 116, 139);
    doc.text(k, 14, y);
    doc.setTextColor(30, 41, 59);
    doc.setFont("helvetica", "bold");
    doc.text(String(v), 52, y);
    doc.setFont("helvetica", "normal");
    y += 7;
  });

  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(236, 253, 245);
  doc.roundedRect(12, y + 2, W - 24, 20, 3, 3, "FD");
  doc.setTextColor(4, 120, 87);
  doc.setFontSize(10);
  doc.text("Amount received", 18, y + 10);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(rupees(p.amount), W - 18, y + 15, { align: "right" });
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  doc.text(`Rupees ${words(p.amount)} only`, 18, y + 17);

  y += 34;
  if (p.note) {
    doc.setTextColor(100, 116, 139);
    doc.setFont("helvetica", "normal");
    doc.text(`Note: ${p.note}`, 14, y);
    y += 8;
  }
  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("This is a computer-generated receipt.", 14, 190);
  doc.text("Authorised signatory", W - 14, 190, { align: "right" });
  doc.setDrawColor(148, 163, 184);
  doc.line(W - 58, 184, W - 14, 184);
  doc.save(`${p.receipt_no || "receipt"}-${String(p.student_name || "").replace(/\s+/g, "_")}.pdf`);
}
