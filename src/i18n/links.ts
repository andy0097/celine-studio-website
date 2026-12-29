import type { getPathname } from "./navigation";
import type { StaticPathname } from "./routing";

/** A page, as the locale-aware Link and getPathname take it: a static route or a case study. */
export type Href = Parameters<typeof getPathname>[0]["href"];

/**
 * Site routes and navigation. Routes are the internal paths (keys of the
 * `pathnames` in routing.ts); the locale-aware Link turns them into the
 * right URL per language (/proiecte/… in Romanian, /en/projects/… in
 * English). The nav is the same on every page (Home builds it into the hero;
 * inner pages use SiteHeader). Labels come from messages/<locale>.json.
 */
export const ROUTES = {
  home: "/",
  residential: "/residential",
  horeca: "/horeca",
  process: "/process",
  studio: "/studio",
  book: "/book-a-consultation",
  onSite: "/on-site-consultancy",
  privacy: "/privacy",
} as const satisfies Record<string, StaticPathname>;

/**
 * Pages whose own form is the call to action: the footer and the phone menu
 * leave out their "Book a consultation" button there (the site-visit form on
 * On-site consultancy is a different request).
 */
export const NO_BOOK_BUTTON: readonly string[] = [ROUTES.onSite];

/**
 * `key` is the label's key in messages (Nav.<key>). `children` open as a
 * submenu under their entry on hover / focus (components/layout/NavItem).
 */
export const NAV = [
  {
    key: "projects",
    href: ROUTES.residential,
    children: [
      { key: "residential", href: ROUTES.residential },
      { key: "horeca", href: ROUTES.horeca },
    ],
  },
  { key: "process", href: ROUTES.process },
  { key: "studio", href: ROUTES.studio },
  { key: "contact", href: ROUTES.book },
] as const;

export type NavEntry = (typeof NAV)[number];

/** A case study's page, by its slug in the current language. */
export function caseStudyHref(slug: string): Href {
  return { pathname: "/projects/[slug]", params: { slug } };
}

/** A case-study link, or null while it has no page of its own. */
export function caseLink(c: { slug: string; hasPage: boolean } | { s: string; p: boolean } | null | undefined): Href | null {
  if (!c) return null;
  return "slug" in c ? (c.hasPage ? caseStudyHref(c.slug) : null) : c.p ? caseStudyHref(c.s) : null;
}
