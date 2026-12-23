import { ALL_FIELDS_GROUP, defineArrayMember, defineField, defineType, type FieldDefinition } from "sanity";
import { DocumentIcon } from "@sanity/icons/Document";
import type { ComponentType } from "react";
import { BackgroundInput } from "../components/BackgroundInput";
import { PhotoInput } from "../components/PhotoInput";
import { localized } from "./localized";

/**
 * The building blocks of the page schemas. A page is a list of sections; a
 * section holds its own texts, button and images and its own links to the
 * collections (projects, testimonials, questions, team), and nothing is
 * linked to the page itself. Each section opens on two tabs: Content, and
 * Settings with the safe choices (show it, background, how many items).
 */

/* ---------- Fields ---------- */

export const headline = (options: { required?: boolean; multiline?: boolean; title?: string; description?: string } = {}) =>
  localized("headline", options.title ?? "Headline", {
    kind: options.multiline ? "text" : "string",
    required: options.required,
    description: options.description ?? (options.multiline ? "A new line here is a new line on the page." : undefined),
  });

export const subheadline = (description = "Optional: a short text beside or under the headline.") =>
  localized("subheadline", "Sub-headline", { kind: "text", description });

/** The section's button: its text, how strong it looks and the page it opens. */
export const button = (description?: string) =>
  defineField({ name: "button", title: "Button", type: "button", description }) as FieldDefinition;

/** One image from the library; its short description, drawing and alt text come with it. */
export const image = (name = "image", title = "Image", options: { description?: string; required?: boolean; group?: string; hidden?: FieldDefinition["hidden"] } = {}) =>
  defineField({
    name,
    title,
    type: "reference",
    to: [{ type: "photo" }],
    description: options.description,
    group: options.group,
    hidden: options.hidden as never,
    components: { input: PhotoInput },
    validation: (rule) => (options.required ? rule.required() : rule),
  }) as FieldDefinition;

/** Several images from the library, in order. */
export const images = (name: string, title: string, options: { max?: number; description?: string; group?: string } = {}) =>
  defineField({
    name,
    title,
    type: "array",
    description: options.description,
    group: options.group,
    of: [defineArrayMember({ type: "reference", to: [{ type: "photo" }] })],
    validation: (rule) => (options.max ? rule.max(options.max) : rule),
  }) as FieldDefinition;

type Collection = "caseStudy" | "testimonial" | "faq" | "teamMember";

const only = (category?: "residential" | "horeca") => (category ? { filter: "category == $category", filterParams: { category } } : undefined);

/** Items this section shows, picked from a collection, in order. */
export const linked = (
  name: string,
  title: string,
  to: Collection,
  options: { max?: number; description?: string; category?: "residential" | "horeca" } = {},
) =>
  defineField({
    name,
    title,
    type: "array",
    description: options.description,
    of: [defineArrayMember({ type: "reference", to: [{ type: to }], options: only(options.category) })],
    validation: (rule) => (options.max ? rule.max(options.max).unique() : rule.unique()),
  }) as FieldDefinition;

/** One item picked from a collection. */
export const linkedOne = (name: string, title: string, to: Collection, options: { description?: string; group?: string } = {}) =>
  defineField({ name, title, type: "reference", to: [{ type: to }], ...options }) as FieldDefinition;

/* ---------- Settings ---------- */

export const limit = (max: number) =>
  defineField({
    name: "limit",
    title: "How many to show",
    type: "number",
    description: "Empty = all of the linked ones.",
    validation: (rule) => rule.integer().min(1).max(max),
  }) as FieldDefinition;

export const imageSide = () =>
  defineField({
    name: "imageSide",
    title: "Image side",
    type: "string",
    description: "On wide screens.",
    options: { list: [{ title: "Left", value: "left" }, { title: "Right", value: "right" }], layout: "radio", direction: "horizontal" },
  }) as FieldDefinition;

const visible = () =>
  defineField({
    name: "visible",
    title: "Show this section",
    type: "boolean",
    description: "Off hides it on the site, in both languages. Its content is kept.",
    initialValue: true,
  }) as FieldDefinition;

/** Only the brand's colours (design-system/tokens.json), so text stays readable on every choice. */
const background = (values: readonly string[]) =>
  defineField({
    name: "background",
    title: "Background colour",
    type: "string",
    options: { list: [...values] },
    components: { input: BackgroundInput },
  }) as FieldDefinition;

/* ---------- Sections and pages ---------- */

const BACKGROUNDS = { all: ["cream", "stone", "dark"], light: ["cream", "stone"] } as const;

type SectionOptions = {
  /** Colours to choose from: `light` leaves out the dark one; none for sections that are a photo. */
  backgrounds?: keyof typeof BACKGROUNDS;
  /** The first section of a page can't be hidden: it holds the page's title. */
  canHide?: boolean;
  settings?: FieldDefinition[];
  description?: string;
};

export type PageSection = { name: string; title: string; field: FieldDefinition };

const inGroup = (group: string) => (f: FieldDefinition) => ({ ...f, group }) as FieldDefinition;

export function section(name: string, title: string, content: FieldDefinition[], options: SectionOptions = {}): PageSection {
  const settings = [
    ...(options.canHide === false ? [] : [visible()]),
    ...(options.backgrounds ? [background(BACKGROUNDS[options.backgrounds])] : []),
    ...(options.settings ?? []),
  ];
  return {
    name,
    title,
    field: defineField({
      name,
      title,
      type: "object",
      group: name,
      description: options.description,
      options: { collapsible: false },
      groups: settings.length
        ? [
            { ...ALL_FIELDS_GROUP, hidden: true },
            { name: "content", title: "Content", default: true },
            { name: "settings", title: "Settings" },
          ]
        : undefined,
      fields: settings.length ? [...content.map(inGroup("content")), ...settings.map(inGroup("settings"))] : content,
    }) as FieldDefinition,
  };
}

/** What the section list beside the live preview shows, per document type: where each entry opens the form. */
export const OUTLINE: Record<string, { title: string; path: string }[]> = {};

/** A page: its sections, one tab each, then Search. Document id = type name. */
export function page(name: string, title: string, sections: PageSection[], icon: ComponentType = DocumentIcon) {
  OUTLINE[name] = [...sections.map((s) => ({ title: s.title, path: s.name })), { title: "Search & sharing", path: "seo" }];
  return defineType({
    name,
    title,
    type: "document",
    icon,
    groups: [
      { ...ALL_FIELDS_GROUP, hidden: true },
      ...sections.map((s, i) => ({ name: s.name, title: s.title, default: i === 0 })),
      { name: "search", title: "Search & sharing" },
    ],
    fields: [...sections.map((s) => s.field), defineField({ name: "seo", title: "Search & sharing", type: "seo", group: "search" })],
    preview: { prepare: () => ({ title }) },
  });
}
