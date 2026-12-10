import { appendFile } from "node:fs/promises";
import { join } from "node:path";
import { profile, fullName } from "@/lib/profile";

/**
 * Share-back ("exchange contact") endpoint. Delivery is configured with env vars:
 *  - RESEND_API_KEY + LEAD_NOTIFY_EMAIL  → emails the owner, with the visitor's
 *    vCard attached so it saves to his phone in one tap (LEAD_FROM_EMAIL optional)
 *  - LEAD_WEBHOOK_URL                     → POSTs JSON (Google Sheets, Zapier, Make, CRM)
 * With neither set: in development leads go to .leads.jsonl; in production the
 * client falls back to "Send on WhatsApp".
 */

type Lead = { name: string; phone: string; email: string; company: string; title: string; note: string };

const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/[,;]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");
const html = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function leadVCard(l: Lead) {
  const [first, ...rest] = l.name.split(" ");
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${esc(rest.join(" "))};${esc(first)};;;`,
    `FN:${esc(l.name)}`,
    l.company && `ORG:${esc(l.company)}`,
    l.title && `TITLE:${esc(l.title)}`,
    l.phone && `TEL;TYPE=CELL:${l.phone}`,
    l.email && `EMAIL;TYPE=INTERNET:${l.email}`,
    `NOTE:${esc(`Met via ${profile.company} digital card. ${l.note}`.trim())}`,
    "END:VCARD",
  ]
    .filter(Boolean)
    .join("\r\n");
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  if (clip(body.website, 200)) return Response.json({ ok: true }); // honeypot hit: pretend success

  const lead: Lead = {
    name: clip(body.name, 120),
    phone: clip(body.phone, 40),
    email: clip(body.email, 160),
    company: clip(body.company, 120),
    title: clip(body.title, 120),
    note: clip(body.note, 500),
  };
  if (!lead.name) return Response.json({ error: "Please add your name." }, { status: 400 });
  if (!lead.email && !lead.phone) return Response.json({ error: "Add a phone number or email." }, { status: 400 });
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email))
    return Response.json({ error: "That email doesn't look right." }, { status: 400 });
  if (lead.phone && !/^[+\d][\d\s()-]{5,}$/.test(lead.phone))
    return Response.json({ error: "That phone number doesn't look right." }, { status: 400 });
  if (body.consent !== "yes") return Response.json({ error: "Consent is required." }, { status: 400 });

  const record = { ...lead, at: new Date().toISOString(), card: fullName };
  const jobs: Promise<unknown>[] = [];

  const { RESEND_API_KEY, LEAD_NOTIFY_EMAIL, LEAD_FROM_EMAIL, LEAD_WEBHOOK_URL } = process.env;
  if (RESEND_API_KEY && LEAD_NOTIFY_EMAIL) {
    const rows = (
      [
        ["Name", lead.name],
        ["Phone", lead.phone],
        ["Email", lead.email],
        ["Company", lead.company],
        ["Title", lead.title],
        ["Note", lead.note],
      ] as const
    )
      .filter(([, v]) => v)
      .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#667">${k}</td><td>${html(v)}</td></tr>`)
      .join("");
    jobs.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: LEAD_FROM_EMAIL ?? `${profile.company} Card <onboarding@resend.dev>`,
          to: [LEAD_NOTIFY_EMAIL],
          reply_to: lead.email || undefined,
          subject: `New contact from your card: ${lead.name}`,
          html: `<p>${html(lead.name)} shared their details with you from your digital card.</p><table>${rows}</table><p>Open the attached card to save them to your phone.</p>`,
          attachments: [
            { filename: `${lead.name.replace(/\s+/g, "-")}.vcf`, content: Buffer.from(leadVCard(lead)).toString("base64") },
          ],
        }),
      }).then((r) => {
        if (!r.ok) throw new Error(`resend ${r.status}`);
      }),
    );
  }
  if (LEAD_WEBHOOK_URL) {
    jobs.push(
      fetch(LEAD_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      }).then((r) => {
        if (!r.ok) throw new Error(`webhook ${r.status}`);
      }),
    );
  }

  if (jobs.length === 0) {
    if (process.env.NODE_ENV !== "production") {
      await appendFile(join(process.cwd(), ".leads.jsonl"), JSON.stringify(record) + "\n");
      console.log("[exchange] lead saved to .leads.jsonl:", record.name);
      return Response.json({ ok: true });
    }
    return Response.json({ error: "Delivery not configured." }, { status: 503 });
  }

  const results = await Promise.allSettled(jobs);
  if (results.every((r) => r.status === "rejected")) {
    console.error("[exchange] all deliveries failed", results);
    return Response.json({ error: "Could not deliver." }, { status: 502 });
  }
  return Response.json({ ok: true });
}
