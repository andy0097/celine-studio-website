import { CogIcon } from "@sanity/icons/Cog";
import { ALL_FIELDS_GROUP, defineArrayMember, defineField, defineType, type FieldDefinition } from "sanity";
import { WebsiteTextInput } from "../../components/WebsiteTextInput";
import { checkText, TEXT_GROUPS } from "../../texts";
import { button, headline, subheadline } from "../fields";
import { localized } from "../localized";

/** One field per word or sentence the site itself writes (menu, form, labels); empty = the built-in text. */
const texts = defineField({
  name: "texts",
  title: "Website texts",
  type: "object",
  options: { collapsible: false },
  group: "texts",
  description: "The words around the content. Leave one empty to use the text shown in grey.",
  fields: TEXT_GROUPS.map((group) =>
    defineField({
      name: group.name,
      title: group.title,
      type: "object",
      options: { collapsible: true, collapsed: true },
      fields: group.texts.map(
        (text) =>
          defineField({
            name: text.name,
            title: text.title,
            type: "localeString",
            description: text.note,
            components: { input: WebsiteTextInput },
            options: { collapsible: false, defaults: text.defaults } as never,
            validation: (rule) =>
              rule.custom((value: { ro?: string; en?: string } | undefined) =>
                checkText(value?.ro, text.defaults.ro) ?? checkText(value?.en, text.defaults.en) ?? true,
              ),
          }) as FieldDefinition,
      ),
    }),
  ),
});

/**
 * Site settings (singleton, id "siteSettings"): what is shared by many
 * pages: the business details, the closing invitation, the footer, the site's
 * own words and the default search settings.
 */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  icon: CogIcon,
  groups: [
    { ...ALL_FIELDS_GROUP, hidden: true },
    { name: "contact", title: "Business details", default: true },
    { name: "cta", title: "Closing invitation" },
    { name: "footer", title: "Footer" },
    { name: "texts", title: "Website texts" },
    { name: "seo", title: "Search & sharing" },
  ],
  fields: [
    defineField({
      name: "contact",
      title: "Business details",
      type: "object",
      options: { collapsible: false },
      group: "contact",
      fields: [
        defineField({
          name: "name",
          type: "string",
          description: "Shown in this admin, in the page titles and to Google. Empty = Celine Studio. The logo on the website is a drawing and stays as it is.",
        }),
        defineField({
          name: "photo",
          type: "image",
          options: { hotspot: true },
          description: "The studio or its logo. Shown in this admin and given to Google as the picture of the business.",
        }),
        defineField({ name: "email", type: "string", validation: (rule) => rule.required().email() }),
        defineField({ name: "phone", type: "string", description: "As shown, e.g. “+40 745 123 456”." }),
        localized("address", "Address", { kind: "text" }),
      ],
    }),
    defineField({
      name: "cta",
      title: "Closing invitation",
      type: "object",
      options: { collapsible: false },
      group: "cta",
      description: "“It all starts with a conversation.”: the drawing at the end of every page. A page can write its own in its last section.",
      fields: [headline({ required: true, multiline: true }), subheadline("Optional: a line under the headline."), button()],
    }),
    defineField({
      name: "footer",
      type: "object",
      options: { collapsible: false },
      group: "footer",
      fields: [
        defineField({
          name: "projects",
          title: "Featured projects",
          type: "array",
          of: [defineArrayMember({ type: "reference", to: [{ type: "caseStudy" }] })],
          validation: (rule) => rule.max(4).unique(),
        }),
        localized("tagline", "Tagline", { description: "Bottom bar, e.g. “Residential & HORECA interiors — Oradea, Romania”." }),
        // Not shown: the newsletter form was removed. Kept hidden for the values already saved.
        localized("newsletterTitle", "Newsletter title", { hidden: true }),
        localized("newsletterText", "Newsletter note", { hidden: true }),
        defineField({
          name: "legalLinks",
          title: "Legal and social links",
          type: "array",
          of: [defineArrayMember({ type: "link" })],
        }),
      ],
    }),
    texts,
    defineField({ name: "seo", title: "Default search & sharing", type: "seo", group: "seo" }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
