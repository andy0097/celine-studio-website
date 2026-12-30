"use server";

import { getLocale } from "next-intl/server";
import { parseAnswers, parseContact, type Lead } from "@/lib/leads/lead";
import { parseFiles } from "@/lib/leads/files";
import { emailConfigured, notifyStudio } from "@/lib/leads/notify";
import { finishLead, isLeadId, markEmailed, purgeOldLeads, saveFinishedLead, startLead, storeConfigured } from "@/lib/leads/store";
import { getSettings } from "@/sanity/lib/site";

/**
 * The site-visit form's actions, like the booking form's: startVisit once it
 * has a name, email and phone, finishVisit when it is sent. The answers in
 * between are saved by the booking form's saveAnswers. Leads are saved in
 * Sanity ("leads" dataset, kind "siteVisit"); the studio is emailed only for
 * finished ones.
 */

type Contact = { name?: unknown; email?: unknown; phone?: unknown; sourcePage?: unknown; /** The spam trap. */ trap?: unknown };

const locale = async () => ((await getLocale()) === "en" ? "en" : "ro") as Lead["locale"];

/** Saves who is asking; returns the lead's id, or null when it could not be saved (the form carries on). */
export async function startVisit(contact: Contact): Promise<{ id: string | null; invalid?: true }> {
  // Spam trap: a field people never see, so only bots fill it in. Pretend it worked.
  if (contact.trap) {
    console.warn("[leads] spam trap filled, site visit dropped");
    return { id: null };
  }
  const parsed = parseContact(contact);
  if (!parsed?.phone) return { id: null, invalid: true };
  if (!storeConfigured) return { id: null };
  try {
    return { id: await startLead({ ...parsed, locale: await locale() }, "siteVisit") };
  } catch (error) {
    console.error("[leads] start failed", error);
    return { id: null };
  }
}

/**
 * Sends the request: marks the lead finished (or saves it whole, when it could
 * not be saved along the way) and emails the studio. Counts as sent when either
 * step worked, so a request is never lost to one failing service; fails only
 * when both did.
 */
export async function finishVisit(
  id: unknown,
  contact: Contact,
  answers: Record<string, unknown>,
): Promise<{ status: "sent" | "invalid" | "error" }> {
  if (contact.trap) return { status: "sent" };
  const parsed = parseContact(contact);
  const given = parseAnswers(answers);
  // A visit needs a place to go and a number to call before it
  if (!parsed?.phone || !given.address) return { status: "invalid" };
  const lead: Lead = {
    ...parsed,
    kind: "siteVisit",
    projectType: "onSite",
    meeting: null,
    place: null,
    slot: null,
    calendly: false,
    city: null,
    about: null,
    preferredDate: null,
    ...given,
    locale: await locale(),
  };

  // Only files in this lead's own folder; without a saved lead there are none
  const files = isLeadId(id) ? parseFiles(answers.files, id) : [];
  lead.files = files;

  let saved: string | null = null;
  if (storeConfigured) {
    try {
      if (isLeadId(id) && (await finishLead(id, { ...given, projectType: "onSite", files }))) saved = id;
      else saved = await saveFinishedLead(lead);
      console.info(`[leads] site visit ${saved}`);
      // Storage limit: drop requests past the retention period while we're here.
      await purgeOldLeads().catch((error) => console.error("[leads] purge failed", error));
    } catch (error) {
      console.error("[leads] finish failed", error);
    }
  }

  let emailed = false;
  const to = process.env.LEADS_NOTIFY_EMAIL || (await getSettings(lead.locale))?.contact?.email;
  if (emailConfigured && to) {
    try {
      await notifyStudio(lead, to);
      emailed = true;
      if (saved) await markEmailed(saved).catch((error) => console.error("[leads] mark emailed failed", error));
    } catch (error) {
      console.error("[leads] email failed", error);
    }
  }

  if (!saved && !emailed) {
    if (!storeConfigured && !emailConfigured) console.error("[leads] neither the leads store (SANITY_API_WRITE_TOKEN) nor Resend is configured");
    return { status: "error" };
  }
  return { status: "sent" };
}
