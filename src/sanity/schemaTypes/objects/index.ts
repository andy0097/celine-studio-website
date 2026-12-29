import { defineArrayMember, defineField, defineType } from "sanity";
import { SearchInput } from "../../components/SearchInput";
import { localized } from "../localized";

/**
 * Small reusable objects. Layout stays in code: these hold only text,
 * references and the choices a section needs (which image, which link).
 */

/** Static pages a link can point at (the internal route keys in src/i18n/routing.ts). */
export const PAGE_ROUTES = [
  { title: "Home", value: "/" },
  { title: "Residential", value: "/residential" },
  { title: "HORECA", value: "/horeca" },
  { title: "Process", value: "/process" },
  { title: "Studio", value: "/studio" },
  { title: "Book a consultation", value: "/book-a-consultation" },
  { title: "On-site consultancy", value: "/on-site-consultancy" },
  { title: "Request a site visit", value: "/site-visit" },
  { title: "Privacy policy", value: "/privacy" },
];

/** A section's button. Without a text there is no button. */
export const button = defineType({
  name: "button",
  title: "Button",
  type: "object",
  options: { collapsible: false },
  fields: [
    localized("label", "Text", { description: "Empty = no button." }),
    defineField({ name: "page", title: "Opens", type: "string", options: { list: PAGE_ROUTES } }),
    defineField({
      name: "style",
      title: "Look",
      type: "string",
      options: {
        list: [
          { title: "Primary (filled)", value: "primary" },
          { title: "Secondary (underlined)", value: "secondary" },
        ],
        layout: "radio",
      },
    }),
  ],
  validation: (rule) =>
    rule.custom((value: { label?: { ro?: string }; page?: string } | undefined) =>
      value?.label?.ro && !value.page ? "Choose the page the button opens" : true,
    ),
  preview: { select: { title: "label.ro", subtitle: "page" } },
});

/** A link to a page, a project or another website. */
export const link = defineType({
  name: "link",
  title: "Link",
  type: "object",
  options: { collapsible: false },
  fields: [
    localized("label", "Label", { required: true }),
    defineField({
      name: "kind",
      title: "Goes to",
      type: "string",
      options: {
        list: [
          { title: "A page", value: "page" },
          { title: "A project", value: "caseStudy" },
          { title: "Another website", value: "external" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "page",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "page",
      type: "string",
      options: { list: PAGE_ROUTES },
      hidden: ({ parent }) => parent?.kind !== "page",
      validation: (rule) =>
        rule.custom((value, ctx) => ((ctx.parent as { kind?: string })?.kind === "page" && !value ? "Choose a page" : true)),
    }),
    defineField({
      name: "caseStudy",
      title: "Project",
      type: "reference",
      to: [{ type: "caseStudy" }],
      hidden: ({ parent }) => parent?.kind !== "caseStudy",
      validation: (rule) =>
        rule.custom((value, ctx) => ((ctx.parent as { kind?: string })?.kind === "caseStudy" && !value ? "Choose a project" : true)),
    }),
    defineField({
      name: "url",
      title: "URL",
      type: "url",
      hidden: ({ parent }) => parent?.kind !== "external",
      validation: (rule) =>
        rule
          .uri({ scheme: ["https", "http", "mailto", "tel"] })
          .custom((value, ctx) => ((ctx.parent as { kind?: string })?.kind === "external" && !value ? "Add a URL" : true)),
    }),
  ],
  preview: { select: { title: "label.ro", subtitle: "kind" } },
});

/** Title + short text (timeline and visit steps). */
export const titledText = defineType({
  name: "titledText",
  title: "Title and text",
  type: "object",
  options: { collapsible: false },
  fields: [localized("title", "Title", { required: true }), localized("text", "Text", { kind: "text" })],
  preview: { select: { title: "title.ro", subtitle: "text.ro" } },
});

/** Extra schema markup must be a JSON object (or a list of them) that says what it describes. */
export function checkSchemaMarkup(value: string | undefined): true | string {
  if (!value?.trim()) return true;
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch (e) {
    return `This is not valid JSON: ${(e as Error).message}`;
  }
  const nodes = Array.isArray(parsed) ? parsed : [parsed];
  const ok = nodes.length > 0 && nodes.every((n) => n && typeof n === "object" && !Array.isArray(n) && ("@type" in n || "@graph" in n));
  return ok || "Every object needs an “@type”, e.g. { \"@type\": \"Event\" }";
}

/** Search and sharing. Empty fields fall back to the page's own headline and the site defaults. */
export const seo = defineType({
  name: "seo",
  title: "Search & sharing",
  type: "object",
  options: { collapsible: false },
  components: { input: SearchInput },
  fields: [
    localized("title", "Title in Google", { description: "Best between 30 and 60 characters. Empty = the page’s headline." }),
    localized("description", "Description in Google", { kind: "text", description: "Best between 70 and 160 characters." }),
    defineField({ name: "image", title: "Sharing image", type: "image", description: "Shown when the page is shared on WhatsApp, Facebook or LinkedIn. 1200 × 630." }),
    defineField({
      name: "noIndex",
      title: "Hide from Google",
      type: "boolean",
      description: "The page stays online, but search engines leave it out.",
    }),
    defineField({
      name: "schemaMarkup",
      title: "Extra schema markup (advanced)",
      type: "text",
      rows: 6,
      description:
        "Optional JSON-LD. The site already writes the usual markup from its content: the studio and its contact details, breadcrumbs, questions and projects. Add here only what is missing.",
      validation: (rule) => rule.custom(checkSchemaMarkup),
    }),
  ],
});

/** A list of short localized lines (bullet points, "what you receive"). */
export const localeStringList = defineType({
  name: "localeStringList",
  title: "List",
  type: "array",
  of: [defineArrayMember({ type: "localeString" })],
});

export const objectTypes = [button, link, titledText, seo, localeStringList];
