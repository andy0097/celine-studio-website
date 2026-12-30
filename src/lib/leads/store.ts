import { createClient } from "next-sanity";
import { apiVersion, projectId } from "@/sanity/env";
import { deleteLeadFiles } from "./blob";
import type { LeadFile } from "./files";
import type { Answers, Lead, LeadKind, Meeting, ProjectType, Step } from "./lead";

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

const LEAD_ID = /^lead\.[0-9a-f-]{36}$/i;
export const isLeadId = (id: unknown): id is string => typeof id === "string" && LEAD_ID.test(id);

/** The answers given, as fields to set, and those taken back, as fields to remove. */
const given = (answers: Answers) => Object.fromEntries(Object.entries(answers).filter(([, value]) => value !== undefined && value !== null));
const takenBack = (answers: Answers) =>
  Object.entries(answers)
    .filter(([, value]) => value === null)
    .map(([key]) => key);

/**
 * Saves who is asking, as soon as the form has a name and an email; returns
 * the id the form sends its next answers with. The lead is "started" (not
 * finished) until finishLead.
 */
export async function startLead(
  contact: Pick<Lead, "name" | "email" | "phone" | "sourcePage" | "locale">,
  kind: LeadKind = "consultation",
): Promise<string> {
  requireStore();
  const doc = await client.create({
    _id: `lead.${crypto.randomUUID()}`, // the dot keeps it from anonymous requests
    _type: "lead",
    kind,
    ...given(contact as Answers),
    status: "new",
    finished: false,
    step: kind === "siteVisit" ? "location" : "project",
    emailSent: false,
  });
  return doc._id;
}

/** Sanity wants a key on every entry of a list. */
const withKeys = <T extends { files?: LeadFile[] }>(data: T) => (data.files ? { ...data, files: data.files.map((f, i) => ({ _key: `file${i}`, ...f })) } : data);

/** Whether the lead exists and its person is still answering. */
export async function isOpenLead(id: string) {
  requireStore();
  return client.fetch<boolean>(`defined(*[_type == "lead" && _id == $id && finished == false][0]._id)`, { id }, noStore);
}

/** Stores the answers so far and the question the person reached. False when the lead is finished or gone. */
export async function progressLead(id: string, answers: Answers, step: Step): Promise<boolean> {
  requireStore();
  if (!(await isOpenLead(id))) return false;
  await client.patch(id).set({ ...given(answers), step }).unset(takenBack(answers)).commit();
  return true;
}

/** Stores the last answers and marks the lead finished. False when it is finished already or gone. */
export async function finishLead(id: string, answers: Answers & { files?: LeadFile[] }): Promise<boolean> {
  requireStore();
  if (!(await isOpenLead(id))) return false;
  await client
    .patch(id)
    .set({ ...given(withKeys(answers)), step: "done", finished: true, finishedAt: new Date().toISOString() })
    .unset(takenBack(answers))
    .commit();
  return true;
}

/** A finished lead in one go: a site visit, or a consultation that could not be saved as the person went; returns its id. */
export async function saveFinishedLead(lead: Lead): Promise<string> {
  requireStore();
  const doc = await client.create({
    _id: `lead.${crypto.randomUUID()}`,
    _type: "lead",
    kind: "consultation", // a site visit's own kind ("siteVisit") comes with the lead
    ...given(withKeys(lead) as Answers),
    status: "new",
    finished: true,
    finishedAt: new Date().toISOString(),
    step: "done",
    emailSent: false,
  });
  return doc._id;
}

/** The lead as the studio's email shows it. */
export async function getLead(id: string): Promise<Lead | null> {
  requireStore();
  return client.fetch<Lead | null>(
    `*[_type == "lead" && _id == $id][0]{
      name, email, "phone": coalesce(phone, null), "projectType": coalesce(projectType, null),
      "meeting": coalesce(meeting, null), "place": coalesce(place, null), "slot": coalesce(slot, null),
      "calendly": coalesce(calendly, false), "city": coalesce(city, null), "about": coalesce(about, null),
      "kind": coalesce(kind, "consultation"), "address": coalesce(address, null), "preferredDate": coalesce(preferredDate, null), "files": coalesce(files[]{ path, name, size }, []),
      locale, "sourcePage": coalesce(sourcePage, null)
    }`,
    { id },
    noStore,
  );
}

/**
 * GDPR storage limit (privacy policy, "How long we keep it"): a request that
 * didn't become a project ("won") is deleted 12 months after its last change;
 * one left unfinished in the form, 30 days after. Runs after each finished
 * request and whenever the admin lists them, so no scheduled job is needed.
 * Returns how many were deleted.
 */
export const RETENTION_MONTHS = 12;
export const UNFINISHED_DAYS = 30;

export async function purgeOldLeads(): Promise<number> {
  requireStore();
  const cutoff = new Date();
  cutoff.setUTCMonth(cutoff.getUTCMonth() - RETENTION_MONTHS);
  const unfinishedCutoff = new Date(Date.now() - UNFINISHED_DAYS * 24 * 60 * 60 * 1000);
  const ids = await client.fetch<string[]>(
    `*[_type == "lead" && status != "won" && (_updatedAt < $cutoff || (finished == false && _updatedAt < $unfinishedCutoff))]._id`,
    { cutoff: cutoff.toISOString(), unfinishedCutoff: unfinishedCutoff.toISOString() },
    noStore,
  );
  // Files first: if that fails the lead stays, and the next purge tries again
  let deleted = 0;
  for (const id of ids) if (await deleteLead(id)) deleted++;
  return deleted;
}

/** Deletes one lead for good (a GDPR erasure request); false when there is no such lead. */
export async function deleteLead(id: string): Promise<boolean> {
  requireStore();
  await deleteLeadFiles(id);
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
  updated_at: string;
  /** Which form it came from. */
  kind: LeadKind;
  name: string;
  email: string;
  phone: string | null;
  project_type: ProjectType | null;
  meeting: Meeting | null;
  place: string | null;
  slot: string | null;
  calendly: boolean;
  /** False while the person has not booked yet, or left the form. */
  finished: boolean;
  /** The question an unfinished request stopped at ("done" once finished). */
  step: Step;
  city: string | null;
  /** Site visits: where the site is, and the day they would like ("2027-01-15"). */
  address: string | null;
  preferred_date: string | null;
  files: LeadFile[];
  about: string | null;
  locale: "ro" | "en";
  source_page: string | null;
  status: LeadStatus;
  notes: string | null;
  email_sent: boolean;
};

// Requests from before the step-by-step form have no "finished": they were sent whole.
const ROW = `{
  "id": _id,
  "created_at": _createdAt,
  "updated_at": _updatedAt,
  "kind": coalesce(kind, select(projectType == "onSite" => "siteVisit", "consultation")),
  name,
  email,
  "phone": coalesce(phone, null),
  "project_type": coalesce(projectType, null),
  "meeting": coalesce(meeting, null),
  "place": coalesce(place, null),
  "slot": coalesce(slot, null),
  "calendly": coalesce(calendly, false),
  "finished": coalesce(finished, true),
  "step": coalesce(step, "done"),
  "city": coalesce(city, null),
  "address": coalesce(address, null),
  "preferred_date": coalesce(preferredDate, null),
  "files": coalesce(files[]{ path, name, size }, []),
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
