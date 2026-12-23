import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { pageMetadata, type PageHref } from "@/i18n/metadata";
import { caseLink, ROUTES, type Href } from "@/i18n/links";
import type { Locale, StaticPathname } from "@/i18n/routing";
import type { FooterContent } from "@/components/layout/Footer";
import { stegaClean } from "next-sanity";
import type { CaseStudyCard, SectionFields, Seo, Settings } from "./content-types";
import { getContent, type FetchMode } from "./fetch";
import { SETTINGS_QUERY } from "./queries";

/**
 * Site settings (contact, closing invitation, footer, default search settings).
 * Null when the dataset has no `siteSettings` document in the current
 * perspective: preview never falls back to the seed (see fetch.ts).
 */
export function getSettings(locale: Locale, mode?: FetchMode) {
  return getContent<Settings | null>(SETTINGS_QUERY, locale, mode);
}

/** The studio's name as written in the business details, without click-to-edit markers. */
export function businessName(settings: Settings | null) {
  return stegaClean(settings?.contact?.name)?.trim() || "Celine Studio";
}

/** What CtaConversation shows: the page's own closing invitation, with whatever it leaves empty from Site settings. */
export function ctaProps(own: SectionFields | null | undefined, settings: Settings | null) {
  const shared = settings?.cta;
  const button = own?.button?.label ? { ...own.button, page: own.button.page ?? shared?.button?.page ?? null } : shared?.button;
  return {
    title: own?.headline || shared?.headline || "",
    text: own?.subheadline || shared?.subheadline,
    button: button ? { ...button, style: own?.button?.style ?? button.style } : null,
  };
}

/** The linked items a section shows: all of them, or as many as its "How many to show" says. */
export function shown<T>(section: { items: T[] | null; limit?: number | null } | null | undefined): T[] {
  const items = section?.items ?? [];
  return section?.limit ? items.slice(0, section.limit) : items;
}

/** Where a project links to: its page, or its category while it has none. */
export function cardHref(card: Pick<CaseStudyCard, "slug" | "hasPage" | "category">): Href {
  return caseLink(card) ?? (card.category === "horeca" ? ROUTES.horeca : ROUTES.residential);
}

const PAGE_LINKS: Record<string, StaticPathname> = Object.fromEntries(Object.values(ROUTES).map((r) => [r, r]));

/** The current year, checked once a day so pages can stay prerendered. */
async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

/** The footer's props from Site settings. */
export async function footerContent(settings: Settings | null): Promise<FooterContent> {
  const f = settings?.footer;
  const contact = settings?.contact;
  return {
    contact: {
      email: contact?.email ?? "",
      phone: contact?.phone ?? null,
      address: contact?.address ?? null,
    },
    projects: (f?.projects ?? []).map((p) => ({
      key: p._id,
      title: p.title,
      tag: p.category === "horeca" ? "horeca" : "res",
      href: cardHref(p),
    })),
    newsletterTitle: f?.newsletterTitle ?? "",
    newsletterText: f?.newsletterText ?? "",
    tagline: f?.tagline ?? "",
    year: await currentYear(),
    legal: (f?.legalLinks ?? []).flatMap((l): FooterContent["legal"] => {
      const kind = stegaClean(l.kind);
      if (kind === "external" && l.url) return [{ label: l.label, external: l.url }];
      if (kind === "caseStudy" && l.slug) return [{ label: l.label, href: caseLink({ s: l.slug, p: true })! }];
      if (kind === "page" && l.page && PAGE_LINKS[l.page]) return [{ label: l.label, href: PAGE_LINKS[l.page] }];
      return [];
    }),
  };
}

/** The parts of a page's content its metadata falls back to. */
type Opening = { headline?: string | null; subheadline?: string | null } | null;
type PageText = { seo: Seo; hero?: Opening; text?: Opening };

/** `generateMetadata` of a static page: its SEO fields, else its headline and sub-headline, else the site defaults. */
export function pageSeo(href: StaticPathname, query: string) {
  return async ({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> => {
    const locale = (await params).locale as Locale;
    const [page, settings] = await Promise.all([getContent<PageText | null>(query, locale), getSettings(locale)]);
    return seoMetadata(href, locale, page?.seo ?? null, {
      title: page?.hero?.headline ?? page?.text?.headline,
      description: page?.hero?.subheadline,
      settings,
    });
  };
}

/** Page metadata from the page's own SEO fields, falling back to its title and the site defaults. */
export function seoMetadata(
  href: PageHref,
  locale: Locale,
  seo: Seo,
  fallback: { title?: string | null; description?: string | null; settings: Settings | null },
): Metadata {
  const defaults = fallback.settings?.seo;
  const name = businessName(fallback.settings);
  const title = seo?.title || (fallback.title ? `${fallback.title} — ${name}` : defaults?.title) || name;
  const description = seo?.description || fallback.description || defaults?.description || "";
  const meta = pageMetadata(href, locale, { title, description });
  const image = seo?.image || defaults?.image;
  if (image) meta.openGraph = { ...meta.openGraph, images: [{ url: image, width: 1200, height: 630 }] };
  if (seo?.noIndex) meta.robots = { index: false, follow: true };
  return meta;
}
