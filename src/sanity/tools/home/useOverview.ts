"use client";

import { useEffect, useState } from "react";
import { useClient } from "sanity";
import { apiVersion } from "../../env";
import { countTexts, missingTranslations } from "../../language";
import { PAGES } from "../../presentation/pages";
import { useAdminApi } from "../leads/useAdminApi";

type Doc = { _id: string; _type: string; _updatedAt: string; [key: string]: unknown };
export type Item = { id: string; title: string; kind: string; tool: string; updated: string; draft: boolean; missing: number };

export type Overview = {
  residential: number;
  horeca: number;
  texts: number;
  untranslated: number;
  images: number;
  drawn: number;
  /** Every document as it is being edited, last changed first. */
  items: Item[];
};

const ro = (value: unknown) => (value as { ro?: string } | undefined)?.ro;

/** Where each type is edited, what it is called, and its own title. */
const KINDS: Record<string, { tool: string; kind: string; title: (doc: Doc) => unknown }> = {
  ...Object.fromEntries(PAGES.map((p) => [p.type, { tool: "pages", kind: "Page", title: () => p.title }])),
  siteSettings: { tool: "settings", kind: "Settings", title: () => "Site settings" },
  caseStudy: { tool: "projects", kind: "Project", title: (d) => ro(d.title) },
  photo: { tool: "images", kind: "Image", title: (d) => d.name },
  testimonial: { tool: "testimonials", kind: "Testimonial", title: (d) => d.clientName },
  faq: { tool: "faq", kind: "Question", title: (d) => ro(d.question) },
  teamMember: { tool: "team", kind: "Team member", title: (d) => d.name },
};

function overview(docs: Doc[]): Overview {
  // The draft of a document, where it has one, is what the editor sees
  const current = new Map<string, Doc>();
  for (const doc of docs) {
    const id = doc._id.replace(/^drafts\./, "");
    if (doc._id !== id || !current.has(id)) current.set(id, doc);
  }
  const all = [...current];
  const of = (type: string) => all.map(([, d]) => d).filter((d) => d._type === type);
  const photos = of("photo");

  return {
    residential: of("caseStudy").filter((d) => d.category === "residential").length,
    horeca: of("caseStudy").filter((d) => d.category === "horeca").length,
    texts: all.reduce((sum, [, d]) => sum + countTexts(d), 0),
    untranslated: all.reduce((sum, [, d]) => sum + missingTranslations(d).length, 0),
    images: photos.length,
    drawn: photos.filter((d) => (d.sketch as { asset?: unknown } | undefined)?.asset).length,
    items: all
      .map(([id, d]) => {
        const { tool, kind, title } = KINDS[d._type];
        const name = title(d);
        return {
          id,
          title: typeof name === "string" && name ? name : "Untitled",
          kind,
          tool,
          updated: d._updatedAt,
          draft: d._id !== id,
          missing: missingTranslations(d).length,
        };
      })
      .sort((a, b) => b.updated.localeCompare(a.updated)),
  };
}

/** The booking form over the last 30 days: who gave a name and an email, and who went on to book. */
export type FormStats = { started: number; finished: number; days: number };
const STATS_DAYS = 30;

/** What Home shows: all content, read once when it opens, and the requests nobody has answered yet. */
export function useOverview() {
  const client = useClient({ apiVersion });
  const api = useAdminApi();
  const [content, setContent] = useState<Overview | null>(null);
  const [failed, setFailed] = useState(false);
  const [newLeads, setNewLeads] = useState(0);
  const [form, setForm] = useState<FormStats | null>(null);

  useEffect(() => {
    client
      .withConfig({ perspective: "raw" })
      .fetch<Doc[]>(`*[_type in $types && !(_id in path("versions.**"))]`, { types: Object.keys(KINDS) })
      .then((docs) => setContent(overview(docs)), () => setFailed(true));
    // Leads live outside Sanity: without them (not set up, or no access) Home shows the rest
    api<{ leads: { status: string; finished: boolean; created_at: string }[] }>("leads").then(({ leads }) => {
      setNewLeads(leads.filter((l) => l.finished && l.status === "new").length);
      const since = Date.now() - STATS_DAYS * 24 * 60 * 60 * 1000;
      const recent = leads.filter((l) => Date.parse(l.created_at) >= since);
      setForm({ started: recent.length, finished: recent.filter((l) => l.finished).length, days: STATS_DAYS });
    }, () => undefined);
  }, [client, api]);

  return { content, failed, newLeads, form };
}
