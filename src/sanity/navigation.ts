import { DatabaseIcon } from "@sanity/icons/Database";
import { DocumentsIcon } from "@sanity/icons/Documents";
import { HomeIcon } from "@sanity/icons/Home";
import { ImageIcon } from "@sanity/icons/Image";
import { MenuIcon } from "@sanity/icons/Menu";
import { WrenchIcon } from "@sanity/icons/Wrench";
import type { ComponentType } from "react";
import { PAGES } from "./presentation/pages";
import { OUTLINE } from "./schemaTypes/fields";
// Fills OUTLINE with the sections of every page
import "./schemaTypes/pages/pages";

/**
 * The admin's navigation. The main one is the sidebar; an area with several
 * entries opens them under it. An entry is a Studio
 * tool (its name in sanity.config.ts) and, inside it, optionally a document
 * and the part of its form to open on.
 */
export type NavEntry = {
  title: string;
  tool: string;
  document?: string;
  field?: string;
  /** Parts of the same document: a switch above its form (PageBar). */
  parts?: NavEntry[];
  /** GROQ filter of the documents to count beside it. */
  count?: string;
  /** The count is work to do, so it stands out. */
  todo?: boolean;
};

export type NavArea = {
  title: string;
  icon: ComponentType;
  entries: NavEntry[];
  /** Its content is written in Romanian and English: shows the language switch. */
  translated?: boolean;
};

const page = (document: string, title: string): NavEntry => {
  const content: NavEntry = { title: "Content", tool: "pages", document, field: OUTLINE[document]?.[0]?.path };
  return { ...content, title, parts: [content, { title: "SEO", tool: "pages", document, field: "seo" }] };
};

export const AREAS: NavArea[] = [
  { title: "Home", icon: HomeIcon, entries: [{ title: "Home", tool: "home" }] },
  {
    title: "CMS",
    icon: DatabaseIcon,
    translated: true,
    entries: [
      { title: "Projects", tool: "projects", count: '_type == "caseStudy"' },
      { title: "Testimonials", tool: "testimonials", count: '_type == "testimonial"' },
      { title: "FAQ", tool: "faq", count: '_type == "faq"' },
      { title: "Team", tool: "team", count: '_type == "teamMember"' },
    ],
  },
  // Its second navigation is the page's own list of sections (PreviewNavigator)
  { title: "Page editor", icon: MenuIcon, translated: true, entries: [{ title: "Page editor", tool: "preview" }] },
  { title: "Pages", icon: DocumentsIcon, entries: PAGES.map((p) => page(p.type, p.title)) },
  {
    title: "Assets",
    icon: ImageIcon,
    translated: true,
    entries: [
      { title: "All images", tool: "images", count: '_type == "photo"' },
      { title: "Without a drawing", tool: "images-to-draw", count: '_type == "photo" && !defined(sketch.asset)', todo: true },
    ],
  },
  {
    title: "Tools",
    icon: WrenchIcon,
    entries: [
      { title: "Image generator", tool: "drawing" },
      { title: "Leads", tool: "leads" },
      { title: "Analytics", tool: "analytics" },
      { title: "Style guide", tool: "style-guide" },
    ],
  },
];

/** Behind the customer's name at the top of the sidebar. */
export const BUSINESS: NavEntry = { title: "Business details", tool: "settings", document: "siteSettings", field: "contact" };

/** At the foot of the sidebar. */
export const SETTINGS: NavEntry = { title: "Site settings", tool: "settings", document: "siteSettings" };
