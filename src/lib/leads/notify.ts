import { createTransport } from "nodemailer";
import type { Lead } from "./lead";

/**
 * Emails the studio about a new lead, from the studio's Gmail address through
 * Google's mail server. GMAIL_APP_PASSWORD is an app password of that account
 * (needs 2-Step Verification), not the password used to sign in.
 */
const user = process.env.GMAIL_USER?.trim();
// Google shows app passwords in groups of four; the spaces are not part of it.
const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");

export const emailConfigured = Boolean(user && pass);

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

/** Sends the email to `to`, one address or several separated by commas. Throws when Gmail is not configured or refuses. */
export async function notifyStudio(lead: Lead, to: string) {
  if (!user || !pass) throw new Error("Email is not configured (GMAIL_USER, GMAIL_APP_PASSWORD)");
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
  const transport = createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass }, connectionTimeout: 10_000, socketTimeout: 20_000 });
  await transport.sendMail({
    from: { name: "Celine Studio website", address: user },
    to: to.split(",").map((address) => address.trim()).filter(Boolean),
    replyTo: lead.email,
    subject: visit
      ? `Site visit request: ${lead.name}`
      : `New consultation: ${lead.name}${lead.meeting ? ` (${lead.meeting === "online" ? "online" : "in person"})` : ""}`,
    text: filled.map(([k, v]) => `${k}: ${v}`).join("\n"),
    html: `<table cellpadding="6" style="font-family:sans-serif;font-size:14px">${filled
      .map(([k, v]) => `<tr><td style="color:#777;vertical-align:top">${k}</td><td style="white-space:pre-wrap">${escape(v)}</td></tr>`)
      .join("")}</table>`,
  });
}
