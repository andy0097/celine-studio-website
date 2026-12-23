import { PAGES } from "./pages";
import { defineDocuments, defineLocations, type PresentationPluginOptions } from "sanity/presentation";
import { routing } from "@/i18n/routing";

/**
 * Page editor (Presentation tool): which site URLs show which document.
 * - mainDocuments: opening a URL in the preview opens its document beside it.
 * - locations: a document shows "Used on" links to the pages it appears on.
 * URLs follow next-intl: Romanian at the root with Romanian slugs, English
 * under /en (src/i18n/routing.ts).
 */

type Pathname = keyof typeof routing.pathnames;

type EditLocale = "ro" | "en";

/** Public URL of an internal route, per language. */
export function href(path: Pathname, locale: EditLocale): string {
  const entry = routing.pathnames[path];
  const localized = typeof entry === "string" ? entry : entry[locale];
  return locale === "ro" ? localized : `/en${localized === "/" ? "" : localized}`;
}

/** Project URLs: /proiecte/<ro slug> and /en/projects/<en slug>. */
const CASE_STUDY_BASE = { ro: "/proiecte", en: "/en/projects" } as const;

export type PreviewPage = { locale: EditLocale } & ({ type: string; path: Pathname } | { type: "caseStudy"; slug: string } | { type: null });

/** The page a preview address shows: which document it is made from, and in which language. */
export function pageAt(preview: string | undefined): PreviewPage {
  const pathname = new URL(preview || "/", "https://preview.local").pathname.replace(/(.)\/$/, "$1");
  const locale: EditLocale = /^\/en(\/|$)/.test(pathname) ? "en" : "ro";
  const page = PAGES.find((p) => href(p.path, locale) === pathname);
  if (page) return { locale, type: page.type, path: page.path };
  const base = `${CASE_STUDY_BASE[locale]}/`;
  if (pathname.startsWith(base)) return { locale, type: "caseStudy", slug: decodeURIComponent(pathname.slice(base.length)) };
  return { locale, type: null };
}

export const projectUrl = (slug: string, locale: EditLocale) => `${CASE_STUDY_BASE[locale]}/${slug}`;

const both = (path: Pathname, title: string) => [
  { title: `${title} (RO)`, href: href(path, "ro") },
  { title: `${title} (EN)`, href: href(path, "en") },
];

export const resolve: PresentationPluginOptions["resolve"] = {
  mainDocuments: defineDocuments([
    ...PAGES.flatMap((p) =>
      (["ro", "en"] as const).map((locale) => ({ route: href(p.path, locale), filter: `_id == "${p.type}"` })),
    ),
    { route: `${CASE_STUDY_BASE.ro}/:slug`, filter: `_type == "caseStudy" && slug.ro.current == $slug` },
    { route: `${CASE_STUDY_BASE.en}/:slug`, filter: `_type == "caseStudy" && coalesce(slug.en.current, slug.ro.current) == $slug` },
  ]),
  locations: {
    ...Object.fromEntries(PAGES.map((p) => [p.type, { locations: both(p.path, p.title) }])),
    caseStudy: defineLocations({
      select: { title: "title.ro", ro: "slug.ro.current", en: "slug.en.current", category: "category" },
      resolve: (doc) => {
        if (!doc) return null;
        const list = doc.category === "horeca" ? both("/horeca", "HORECA") : both("/residential", "Residential");
        return {
          locations: [
            ...(doc.ro ? [{ title: `${doc.title ?? "Project"} (RO)`, href: `${CASE_STUDY_BASE.ro}/${doc.ro}` }] : []),
            ...(doc.en ? [{ title: `${doc.title ?? "Project"} (EN)`, href: `${CASE_STUDY_BASE.en}/${doc.en}` }] : []),
            ...list,
          ],
        };
      },
    }),
    // Shared content: shown on every page (footer, CTA) or picked by pages.
    siteSettings: { message: "Used on every page (business details, closing invitation, footer, website texts).", tone: "positive", locations: both("/", "Home") },
  },
};
