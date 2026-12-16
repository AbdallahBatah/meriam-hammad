import ExcelJS from "exceljs";
import { currentUser, can } from "@/lib/auth";
import { q } from "@/lib/db";

const DEF: Record<string, { area: string; sql: string; cols: [string, string, number][]; filters: Record<string, string> }> = {
  bookings: {
    area: "bookings", sql: "SELECT * FROM bookings",
    filters: { status: "status", pay: "payment_status", program: "program_id" },
    cols: [["ref", "Ref", 12], ["created_at", "Received", 20], ["program_title", "Programme", 32], ["session_label", "Date", 22], ["name", "Name", 22], ["phone", "Phone", 16], ["email", "Email", 26],
      ["participants", "Participants", 10], ["preferred_date", "Preferred date", 14], ["school_name", "School", 20], ["grade", "Grade", 10], ["students", "Students", 10],
      ["event_type", "Event type", 14], ["event_location", "Location", 18], ["guests", "Guests", 8], ["amount", "Amount", 10], ["currency", "Cur", 6], ["status", "Status", 12],
      ["payment_status", "Payment", 10], ["source", "Source", 10], ["lang", "Lang", 6], ["notes", "Notes", 40]],
  },
  leads: {
    area: "leads", sql: "SELECT * FROM leads", filters: { type: "type", status: "status", source: "source" },
    cols: [["created_at", "Received", 20], ["type", "Type", 12], ["name", "Name", 22], ["phone", "Phone", 16], ["email", "Email", 26], ["organisation", "Organisation", 20], ["program_slug", "Programme", 20], ["message", "Message", 60], ["status", "Status", 12], ["source", "Source", 10], ["lang", "Lang", 6]],
  },
  payments: {
    area: "payments", sql: "SELECT * FROM payments", filters: { status: "status", method: "method" },
    cols: [["paid_at", "Date", 12], ["booking_ref", "Booking", 12], ["payer", "Payer", 22], ["amount", "Amount", 10], ["currency", "Cur", 6], ["method", "Method", 14], ["status", "Status", 10], ["reference", "Reference", 18], ["notes", "Notes", 30]],
  },
};

export async function GET(req: Request, { params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const d = DEF[type];
  const u = await currentUser();
  if (!d || !u || !can(u, d.area)) return new Response("Unauthorised", { status: 401 });
  const sp = new URL(req.url).searchParams;
  const where: string[] = []; const vals: unknown[] = [];
  for (const [p, col] of Object.entries(d.filters)) { const v = sp.get(p); if (v) { vals.push(col === "program_id" ? Number(v) : v); where.push(`${col}=$${vals.length}`); } }
  const dateCol = type === "payments" ? "paid_at" : "created_at";
  if (sp.get("from")) { vals.push(sp.get("from")); where.push(`${dateCol} >= $${vals.length}${type === "payments" ? "" : "::date"}`); }
  if (sp.get("to")) { vals.push(sp.get("to")); where.push(type === "payments" ? `${dateCol} <= $${vals.length}` : `${dateCol} < ($${vals.length}::date + 1)`); }
  const rows = await q(`${d.sql} ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY id DESC`, vals);
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(type);
  ws.columns = d.cols.map(([key, header, width]) => ({ key, header, width }));
  ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF3B5323" } };
  for (const r of rows) ws.addRow(Object.fromEntries(d.cols.map(([k]) => [k, r[k] instanceof Date ? r[k].toISOString().replace("T", " ").slice(0, 16) : k === "amount" && r[k] != null ? Number(r[k]) : r[k]])));
  ws.views = [{ state: "frozen", ySplit: 1 }];
  const buf = await wb.xlsx.writeBuffer();
  return new Response(buf as ArrayBuffer, {
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "content-disposition": `attachment; filename="swarm-${type}-${new Date().toISOString().slice(0, 10)}.xlsx"`,
    },
  });
}
