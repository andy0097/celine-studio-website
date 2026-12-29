import { createClient } from "next-sanity";
import { apiVersion, projectId } from "@/sanity/env";
import type { Lead, ProjectType } from "./lead";

/**
 * Leads are documents of type "lead" in a Sanity dataset of their own (default
 * "leads"), not in "production", the dataset the site reads. They hold names,
 * emails and phone numbers, and this project's plan has no private datasets,
 * so every lead's id has a dot in it ("lead.<uuid>"): Sanity serves such
 * documents only to signed-in requests, even from a public dataset. Only the
 * site's server reads and writes them, with SANITY_API_WRITE_TOKEN (Editor).
 */
const dataset = process.env.SANITY_LEADS_DATASET?.trim() || "leads";
const token = process.env.SANITY_API_WRITE_TOKEN?.trim();

export const storeConfigured = Boolean(token);

const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false, perspective: "published" });
const noStore = { cache: "no-store" } as const;

function requireStore() {
  if (!storeConfigured) throw new Error("The leads store is not configured (SANITY_API_WRITE_TOKEN)");
}

/** Saves the lead; returns its id. Throws when the store is not configured or refuses. */
export async function saveLead(lead: Lead): Promise<string> {
  requireStore();
  const doc = await client.create({
    _id: `lead.${crypto.randomUUID()}`, // the dot keeps it from anonymous requests
    _type: "lead",
    ...lead,
    status: "new",
    emailSent: false,
  });
  return doc._id;
}

/**
 * GDPR storage limit (privacy policy, "How long we keep it"): a lead that
 * didn't become a project ("won") is deleted 12 months after its last change.
 * Runs after each new lead and whenever the admin lists them, so no scheduled
 * job is needed. Returns how many were deleted.
 */
export const RETENTION_MONTHS = 12;

export async function purgeOldLeads(): Promise<number> {
  requireStore();
  const cutoff = new Date();
  cutoff.setUTCMonth(cutoff.getUTCMonth() - RETENTION_MONTHS);
  const res = await client.delete({
    query: `*[_type == "lead" && status != "won" && _updatedAt < $cutoff]`,
    params: { cutoff: cutoff.toISOString() },
  });
  return res.results.length;
}

/** Deletes one lead for good (a GDPR erasure request); false when there is no such lead. */
export async function deleteLead(id: string): Promise<boolean> {
  requireStore();
  const res = await client.delete(id);
  return res.results.length > 0;
}

/** Records that the studio was emailed about the lead. */
export async function markEmailed(id: string) {
  requireStore();
  await client.patch(id).set({ emailSent: true }).commit();
}

/* ---------- Admin (Leads tool) ---------- */

export const LEAD_STATUSES = ["new", "contacted", "meeting", "proposal", "won", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

/** A lead, as the admin shows it. */
export type LeadRow = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone: string | null;
  project_type: ProjectType;
  city: string | null;
  about: string | null;
  locale: "ro" | "en";
  source_page: string | null;
  status: LeadStatus;
  notes: string | null;
  email_sent: boolean;
};

const ROW = `{
  "id": _id,
  "created_at": _createdAt,
  name,
  email,
  "phone": coalesce(phone, null),
  "project_type": projectType,
  "city": coalesce(city, null),
  "about": coalesce(about, null),
  locale,
  "source_page": coalesce(sourcePage, null),
  "status": coalesce(status, "new"),
  "notes": coalesce(notes, null),
  "email_sent": coalesce(emailSent, false)
}`;

/** The latest leads, newest first. */
export async function listLeads(limit = 500): Promise<LeadRow[]> {
  requireStore();
  await purgeOldLeads().catch((error) => console.error("[leads] purge failed", error));
  return client.fetch<LeadRow[]>(`*[_type == "lead"] | order(_createdAt desc) [0...$limit] ${ROW}`, { limit }, noStore);
}

/** Changes a lead's status and/or notes; returns the updated lead, or null when there is no such lead. */
export async function updateLead(id: string, patch: { status?: LeadStatus; notes?: string | null }): Promise<LeadRow | null> {
  requireStore();
  const exists = await client.fetch<boolean>(`defined(*[_type == "lead" && _id == $id][0]._id)`, { id }, noStore);
  if (!exists) return null;
  let change = client.patch(id);
  if (patch.status) change = change.set({ status: patch.status });
  if (patch.notes !== undefined) change = patch.notes ? change.set({ notes: patch.notes }) : change.unset(["notes"]);
  await change.commit();
  return client.fetch<LeadRow | null>(`*[_type == "lead" && _id == $id][0] ${ROW}`, { id }, noStore);
}
