import type { Lead } from "./lead";

/**
 * Emails the studio about a new lead, through Resend's API. The sender
 * (LEADS_FROM_EMAIL) must be on a domain verified in Resend; until then
 * Resend's test sender only delivers to the Resend account's own address.
 */
const apiKey = process.env.RESEND_API_KEY;
const from = process.env.LEADS_FROM_EMAIL || "Celine Studio <onboarding@resend.dev>";

export const emailConfigured = Boolean(apiKey);

const TYPE_LABEL: Record<NonNullable<Lead["projectType"]>, string> = { residential: "Residential", horeca: "HORECA", onSite: "On-site visit" };

/** "Tuesday 6 January 2027" from "2027-01-06". */
const dayLabel = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "Tuesday 6 January 2027, 10:00" from "2027-01-06T10:00". */
export function slotLabel(slot: string) {
  const [date, time] = slot.split("T");
  return `${dayLabel(date)}, ${time}`;
}

function meetingLabel(lead: Lead) {
  if (!lead.meeting) return null;
  return lead.meeting === "online" ? "Online (video call)" : `In person${lead.place ? `, at ${lead.place}` : ""}`;
}

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Sends the email to `to`, one address or several separated by commas. Throws when Resend is not configured or refuses. */
export async function notifyStudio(lead: Lead, to: string) {
  if (!apiKey) throw new Error("Resend is not configured (RESEND_API_KEY)");
  const visit = lead.kind === "siteVisit";
  const rows: [string, string | null][] = [
    ["Request", visit ? "Site visit" : "Consultation"],
    ["Name", lead.name],
    ["Email", lead.email],
    ["Phone", lead.phone],
    ["Project", lead.projectType && !visit ? TYPE_LABEL[lead.projectType] : null],
    ["Site address", lead.address ?? null],
    ["Ideal date", lead.preferredDate ? dayLabel(lead.preferredDate) : null],
    ["Files", lead.files?.length ? `${lead.files.map((f) => f.name).join(", ")} (open them in the admin, under Leads)` : null],
    ["Meeting", meetingLabel(lead)],
    ["When", lead.slot ? `${slotLabel(lead.slot)} (asked for, to confirm)` : lead.calendly ? "Booked in Calendly" : null],
    ["City", lead.city],
    [visit ? "To settle on site" : "Note", lead.about],
    ["Language", lead.locale.toUpperCase()],
    ["Sent from", lead.sourcePage],
  ];
  const filled = rows.filter((r): r is [string, string] => Boolean(r[1]));
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    cache: "no-store",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: to.split(",").map((address) => address.trim()).filter(Boolean),
      reply_to: lead.email,
      subject: visit
        ? `Site visit request: ${lead.name}`
        : `New consultation: ${lead.name}${lead.meeting ? ` (${lead.meeting === "online" ? "online" : "in person"})` : ""}`,
      text: filled.map(([k, v]) => `${k}: ${v}`).join("\n"),
      html: `<table cellpadding="6" style="font-family:sans-serif;font-size:14px">${filled
        .map(([k, v]) => `<tr><td style="color:#777;vertical-align:top">${k}</td><td style="white-space:pre-wrap">${escape(v)}</td></tr>`)
        .join("")}</table>`,
    }),
  });
  if (!res.ok) throw new Error(`Resend failed: ${res.status} ${await res.text()}`);
}
