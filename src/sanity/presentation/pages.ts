import type { StaticPathname } from "@/i18n/routing";

/** Page singletons: document id = type name. */
export const PAGES: { type: string; path: StaticPathname; title: string }[] = [
  { type: "homePage", path: "/", title: "Home" },
  { type: "residentialPage", path: "/residential", title: "Residential" },
  { type: "horecaPage", path: "/horeca", title: "HORECA" },
  { type: "processPage", path: "/process", title: "Process" },
  { type: "studioPage", path: "/studio", title: "Studio" },
  { type: "onSitePage", path: "/on-site-consultancy", title: "On-site consultancy" },
  { type: "bookPage", path: "/book-a-consultation", title: "Book a consultation" },
  { type: "visitPage", path: "/site-visit", title: "Request a site visit" },
  { type: "privacyPage", path: "/privacy", title: "Privacy policy" },
];
