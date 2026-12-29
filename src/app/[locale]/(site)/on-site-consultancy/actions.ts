"use server";

import { getLocale } from "next-intl/server";
import { parseSiteVisit } from "@/lib/leads/lead";
import { emailConfigured, notifyStudio } from "@/lib/leads/notify";
import { markEmailed, purgeOldLeads, saveFinishedLead, storeConfigured } from "@/lib/leads/store";
import { getSettings } from "@/sanity/lib/site";

export type VisitState = { status: "idle" | "sent" | "invalid" | "error" };

/**
 * The site-visit form's action: save the request in Sanity ("leads" dataset,
 * kind "siteVisit") and email the studio. Counts as sent when either step
 * worked, so a request is never lost to one failing service; fails only when
 * both did.
 */
export async function submitSiteVisit(_prev: VisitState, form: FormData): Promise<VisitState> {
  // Spam trap: a field people never see, so only bots fill it in. Pretend it worked.
  if (form.get("hp_leave_empty")) {
    console.warn("[leads] spam trap filled, site visit dropped");
    return { status: "sent" };
  }

  const locale = (await getLocale()) === "en" ? "en" : "ro";
  const lead = parseSiteVisit(form, locale);
  if (!lead) return { status: "invalid" };

  let id: string | null = null;
  if (storeConfigured) {
    try {
      id = await saveFinishedLead(lead);
      console.info(`[leads] site visit ${id}`);
      // Storage limit: drop requests past the retention period while we're here.
      await purgeOldLeads().catch((error) => console.error("[leads] purge failed", error));
    } catch (error) {
      console.error("[leads] save failed", error);
    }
  }

  let emailed = false;
  const to = process.env.LEADS_NOTIFY_EMAIL || (await getSettings(locale))?.contact?.email;
  if (emailConfigured && to) {
    try {
      await notifyStudio(lead, to);
      emailed = true;
      if (id) await markEmailed(id).catch((error) => console.error("[leads] mark emailed failed", error));
    } catch (error) {
      console.error("[leads] email failed", error);
    }
  }

  if (!id && !emailed) {
    if (!storeConfigured && !emailConfigured) console.error("[leads] neither the leads store (SANITY_API_WRITE_TOKEN) nor Resend is configured");
    return { status: "error" };
  }
  return { status: "sent" };
}
