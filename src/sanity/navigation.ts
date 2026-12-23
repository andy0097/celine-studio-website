import { ChartUpwardIcon } from "@sanity/icons/ChartUpward";
import { CogIcon } from "@sanity/icons/Cog";
import { ColorWheelIcon } from "@sanity/icons/ColorWheel";
import { DatabaseIcon } from "@sanity/icons/Database";
import { DocumentsIcon } from "@sanity/icons/Documents";
import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { HomeIcon } from "@sanity/icons/Home";
import { ImageIcon } from "@sanity/icons/Image";
import { MenuIcon } from "@sanity/icons/Menu";
import { SparklesIcon } from "@sanity/icons/Sparkles";
import { WrenchIcon } from "@sanity/icons/Wrench";
import type { ComponentType } from "react";
import { PAGES } from "./presentation/pages";
import { OUTLINE } from "./schemaTypes/fields";
// Fills OUTLINE with the sections of every page
import "./schemaTypes/pages/pages";

/**
 * The admin's navigation: the sidebar, in groups. An area with several
 * entries opens them under it. An entry is a Studio
 * tool (its name in sanity.config.ts) and, inside it, optionally a document
 * and the part of its form to open on.
 */
export type NavEntry = {
  title: string;
  icon?: ComponentType;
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
  /** Its entries stand in the sidebar themselves, under the group's name. */
  spread?: boolean;
};

const page = (document: string, title: string): NavEntry => {
  const content: NavEntry = { title: "Content", tool: "pages", document, field: OUTLINE[document]?.[0]?.path };
  return { ...content, title, parts: [content, { title: "SEO", tool: "pages", document, field: "seo" }] };
};

/** What is in the sidebar, under small names that help find it. */
export const GROUPS: { title?: string; areas: NavArea[] }[] = [
  { areas: [{ title: "Home", icon: HomeIcon, entries: [{ title: "Home", tool: "home" }] }] },
  {
    title: "Website",
    areas: [
      {
        title: "CMS",
        icon: DatabaseIcon,
        entries: [
          { title: "Projects", tool: "projects", count: '_type == "caseStudy"' },
          { title: "Testimonials", tool: "testimonials", count: '_type == "testimonial"' },
          { title: "FAQ", tool: "faq", count: '_type == "faq"' },
          { title: "Team", tool: "team", count: '_type == "teamMember"' },
        ],
      },
      // Its second navigation is the page's own list of sections (PreviewNavigator)
      { title: "Editor", icon: MenuIcon, entries: [{ title: "Editor", tool: "preview" }] },
      { title: "Pages", icon: DocumentsIcon, entries: PAGES.map((p) => page(p.type, p.title)) },
      {
        title: "Assets",
        icon: ImageIcon,
        entries: [
          { title: "All images", tool: "images", count: '_type == "photo"' },
          { title: "Without a drawing", tool: "images-to-draw", count: '_type == "photo" && !defined(sketch.asset)', todo: true },
        ],
      },
      { title: "Site settings", icon: CogIcon, entries: [{ title: "Site settings", tool: "settings", document: "siteSettings" }] },
    ],
  },
  {
    title: "Tools",
    areas: [
      {
        title: "Tools",
        icon: WrenchIcon,
        spread: true,
        entries: [
          { title: "Image generator", icon: SparklesIcon, tool: "drawing" },
          { title: "Leads", icon: EnvelopeIcon, tool: "leads" },
          { title: "Analytics", icon: ChartUpwardIcon, tool: "analytics" },
          { title: "Style guide", icon: ColorWheelIcon, tool: "style-guide" },
        ],
      },
    ],
  },
];

export const AREAS = GROUPS.flatMap((group) => group.areas);

/** Behind the customer's name at the top of the sidebar. */
export const BUSINESS: NavEntry = { title: "Business details", tool: "settings", document: "siteSettings", field: "contact" };
