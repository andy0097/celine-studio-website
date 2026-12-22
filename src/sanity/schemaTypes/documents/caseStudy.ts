import { CaseIcon } from "@sanity/icons/Case";
import { defineArrayMember, defineField, defineType } from "sanity";
import { localized } from "../localized";

export const CATEGORIES = [
  { title: "Residential", value: "residential" },
  { title: "HORECA", value: "horeca" },
];

/* ---------- Stages (the same four on every case study) ---------- */

/** One stage of a project: text, deliverables and as many images as the project has. */
export const projectStage = defineType({
  name: "projectStage",
  title: "Stage",
  type: "object",
  options: { collapsible: true, collapsed: false },
  fields: [
    localized("text", "Text", { kind: "text", description: "Two to four short sentences, on the left of the images." }),
    defineField({
      name: "deliverables",
      title: "Deliverables",
      type: "localeStringList",
      description: "Optional. What the client received, e.g. “Plan de mobilare”. Shown as 01, 02, 03… under the text.",
    }),
    defineField({
      name: "images",
      title: "Images",
      type: "array",
      of: [defineArrayMember({ type: "figure" })],
      description: "Any number, in two columns: the first goes left, the second right, and so on. Give each a short caption, without a number: “FIG. 01 —” is added by the page.",
    }),
  ],
});

/* ---------- Case study ---------- */

export const caseStudy = defineType({
  name: "caseStudy",
  title: "Case study",
  type: "document",
  icon: CaseIcon,
  groups: [
    { name: "overview", title: "Overview", default: true },
    { name: "hero", title: "Hero" },
    { name: "stages", title: "Stages" },
    { name: "gallery", title: "List photos" },
    { name: "story", title: "Testimonial & next" },
    { name: "seo", title: "Search & sharing" },
  ],
  fields: [
    /* Overview: what indexes, cards and the footer show */
    localized("title", "Title", { required: true, group: "overview", description: "e.g. “Apartment, Oradea”." }),
    localized("slug", "URL", {
      kind: "slug",
      required: true,
      group: "overview",
      description: "Generated from the title in each language.",
    }),
    defineField({
      name: "category",
      type: "string",
      group: "overview",
      options: { list: CATEGORIES, layout: "radio", direction: "horizontal" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "number",
      type: "string",
      group: "overview",
      description: "Order in the project lists, e.g. “01”.",
      validation: (rule) => rule.regex(/^\d{2}$/, { name: "two digits" }),
    }),
    localized("summary", "Summary", {
      kind: "text",
      group: "overview",
      description: "One or two sentences for the project lists.",
    }),
    localized("kind", "Kind of venue", { group: "overview", description: "HORECA only: the tag on the HORECA page, e.g. “Cafenea”." }),
    localized("location", "City", { group: "overview", description: "Only the city, e.g. “Oradea”. Also shown over the hero photo." }),
    defineField({ name: "year", type: "number", group: "overview", validation: (rule) => rule.integer().min(2000).max(2100) }),
    defineField({ name: "area", type: "string", group: "overview", description: "e.g. “120 m²”." }),
    defineField({
      name: "cover",
      title: "Cover image",
      type: "figure",
      group: "overview",
      description: "Used in lists, the home categories and, without a tall photo, the HORECA page.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "hasPage",
      title: "Has its own page",
      type: "boolean",
      group: "overview",
      initialValue: true,
      description: "Off while the case study is still being written: lists show it without a link (“Case study soon”).",
    }),

    /* Hero: photo with the title, city and services over it */
    localized("lead", "Lead", { kind: "text", group: "seo", description: "One line about the project, for search results." }),
    defineField({ name: "hero", title: "Hero image", type: "figure", group: "hero", validation: (rule) => rule.required() }),
    defineField({
      name: "services",
      title: "Services",
      type: "localeStringList",
      group: "hero",
      description: "What the studio provided, one per line, e.g. “Consultanță”, “Design 2D”.",
    }),

    /* Stages: always in this order; an empty one is left out of the page */
    defineField({
      name: "stages",
      type: "object",
      group: "stages",
      fields: [
        defineField({ name: "concept", title: "Concept", type: "projectStage" }),
        defineField({ name: "planning", title: "Planning", type: "projectStage", description: "Plans are never cropped." }),
        defineField({ name: "renderings", title: "Renderings", type: "projectStage" }),
        defineField({ name: "execution", title: "Execution", type: "projectStage" }),
      ],
    }),

    /* Photos beside the cover in the Residential project list */
    defineField({
      name: "gallery",
      title: "List photos",
      type: "array",
      description: "The first three open next to the project on the Residential page.",
      group: "gallery",
      of: [
        defineArrayMember({
          name: "galleryItem",
          type: "object",
          fields: [
            defineField({ name: "image", type: "figure", validation: (rule) => rule.required() }),
          ],
          preview: {
            select: { title: "image.photo.name", subtitle: "image.caption.ro", media: "image.photo.image" },
            prepare: ({ title, subtitle, media }) => ({ title: title ?? "Image", subtitle, media }),
          },
        }),
      ],
    }),

    /* After the stages */
    defineField({
      name: "testimonial",
      type: "reference",
      group: "story",
      to: [{ type: "testimonial" }],
      description: "Optional. The client's quote, shown after the last stage.",
    }),
    defineField({
      name: "next",
      title: "Next project",
      type: "reference",
      group: "story",
      to: [{ type: "caseStudy" }],
      options: { filter: ({ document }) => ({ filter: "_id != $id && !(_id in path('drafts.**'))", params: { id: document._id.replace(/^drafts\./, "") } }) },
      description: "The band at the end of the page.",
    }),

    defineField({ name: "seo", type: "seo", group: "seo" }),
  ],
  orderings: [
    { title: "Category, then number", name: "categoryNumber", by: [{ field: "category", direction: "desc" }, { field: "number", direction: "asc" }] },
    { title: "Newest", name: "yearDesc", by: [{ field: "year", direction: "desc" }] },
  ],
  preview: {
    select: { title: "title.ro", category: "category", number: "number", media: "cover.photo.image" },
    prepare: ({ title, category, number, media }) => ({
      title,
      subtitle: [category === "horeca" ? "HORECA" : "Residential", number].filter(Boolean).join(" · "),
      media,
    }),
  },
});
