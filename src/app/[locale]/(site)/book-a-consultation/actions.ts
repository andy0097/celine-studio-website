"use server";

import { getLocale } from "next-intl/server";
import { isStep, parseAnswers, parseContact, type Lead, type Step } from "@/lib/leads/lead";
import { emailConfigured, notifyStudio } from "@/lib/leads/notify";
import { finishLead, isLeadId, markEmailed, progressLead, purgeOldLeads, saveFinishedLead, startLead, storeConfigured } from "@/lib/leads/store";
import { getSettings } from "@/sanity/lib/site";

/**
 * The booking form's actions, one per moment of the step-by-step form:
 * startBooking once it has a name and an email, saveAnswers after each
 * question, finishBooking when the meeting is booked. Leads are saved in
 * Sanity ("leads" dataset); the studio is emailed only for finished ones.
 */

type Contact = { name?: unknown; email?: unknown; phone?: unknown; sourcePage?: unknown; /** The spam trap. */ trap?: unknown };

const locale = async () => ((await getLocale()) === "en" ? "en" : "ro") as Lead["locale"];

/** Saves who is asking; returns the lead's id, or null when it could not be saved (the form carries on). */
export async function startBooking(contact: Contact): Promise<{ id: string | null; invalid?: true }> {
  // Spam trap: a field people never see, so only bots fill it in. Pretend it worked.
  if (contact.trap) {
    console.warn("[leads] spam trap filled, request dropped");
    return { id: null };
  }
  const parsed = parseContact(contact);
  if (!parsed) return { id: null, invalid: true };
  if (!storeConfigured) return { id: null };
  try {
    return { id: await startLead({ ...parsed, locale: await locale() }) };
  } catch (error) {
    console.error("[leads] start failed", error);
    return { id: null };
  }
}

/** Stores the answers so far and the question reached. Quiet: a failure here never stops the person. */
export async function saveAnswers(id: unknown, answers: Record<string, unknown>, step: unknown): Promise<void> {
  if (!storeConfigured || !isLeadId(id) || !isStep(step)) return;
  try {
    await progressLead(id, parseAnswers(answers), step as Step);
  } catch (error) {
    console.error("[leads] progress failed", error);
  }
}

/**
 * Books the meeting: marks the lead finished (or saves it whole, when it
 * could not be saved along the way) and emails the studio. Counts as sent
 * when either step worked, so a request is never lost to one failing
 * service; fails only when both did.
 */
export async function finishBooking(
  id: unknown,
  contact: Contact,
  answers: Record<string, unknown>,
): Promise<{ status: "sent" | "invalid" | "error" }> {
  if (contact.trap) return { status: "sent" };
  const parsed = parseContact(contact);
  if (!parsed) return { status: "invalid" };
  const given = parseAnswers(answers);
  if (!given.meeting || (!given.slot && !given.calendly)) return { status: "invalid" };
  const lead: Lead = {
    ...parsed,
    projectType: null,
    meeting: null,
    place: null,
    slot: null,
    calendly: false,
    city: null,
    about: null,
    ...given,
    locale: await locale(),
  };

  let saved: string | null = null;
  if (storeConfigured) {
    try {
      if (isLeadId(id) && (await finishLead(id, given))) saved = id;
      else saved = await saveFinishedLead(lead);
      console.info(`[leads] finished ${saved}`);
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
