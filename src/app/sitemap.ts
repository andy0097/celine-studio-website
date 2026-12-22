import type { MetadataRoute } from "next";
import { routing, type Locale, type StaticPathname } from "@/i18n/routing";
import { caseStudyHref, type Href } from "@/i18n/links";
import { pageUrl } from "@/i18n/metadata";
import { PAGES } from "@/sanity/presentation/pages";
import { getContent } from "@/sanity/lib/fetch";
import { CASE_STUDY_SLUGS_QUERY, HIDDEN_FROM_SEARCH_QUERY } from "@/sanity/lib/queries";

type Entry = { href: (locale: Locale) => Href; priority: number };

/** Every page in both languages, each listing its other-language version. Pages hidden from search in Sanity are left out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [slugs, hidden] = await Promise.all([
    getContent<{ _id: string; ro: string; en: string }[]>(CASE_STUDY_SLUGS_QUERY, routing.defaultLocale),
    getContent<string[]>(HIDDEN_FROM_SEARCH_QUERY, routing.defaultLocale),
  ]);
  const visible = (id: string | undefined) => !id || !(hidden ?? []).includes(id);
  const statics = (Object.keys(routing.pathnames) as string[]).filter(
    (p) => !p.includes("[") && visible(PAGES.find((page) => page.path === p)?.type),
  ) as StaticPathname[];
  const cases = (slugs ?? []).filter((c) => visible(c._id));
  const entries: Entry[] = [
    ...statics.map((p) => ({ href: () => p, priority: p === "/" ? 1 : 0.7 })),
    ...cases.map((c) => ({ href: (l: Locale) => caseStudyHref(l === "en" ? c.en : c.ro), priority: 0.6 })),
  ];
  return entries.flatMap(({ href, priority }) =>
    routing.locales.map((locale) => ({
      url: pageUrl(href(locale), locale),
      changeFrequency: "monthly" as const,
      priority,
      alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, pageUrl(href(l), l)])) },
    })),
  );
}
