import { HomeIcon } from "@sanity/icons/Home";
import { defineArrayMember, defineField, type FieldDefinition } from "sanity";
import { button, headline, image, images, imageSide, limit, linked, linkedOne, page, section, subheadline } from "../fields";
import { localized } from "../localized";

/**
 * One singleton per static page, made of the sections you see on it, in
 * order (see ../fields.ts). Layout and motion stay in the components.
 */

type Member = { type: string; name?: string; fields?: unknown[]; preview?: { select: Record<string, string> } };

const list = (name: string, title: string, member: Member, description?: string, max?: number) =>
  defineField({
    name,
    title,
    type: "array",
    description,
    of: [defineArrayMember(member as never)],
    validation: (rule) => (max ? rule.max(max) : rule),
  }) as FieldDefinition;

/** A Calendly event link: the form shows that calendar instead of its own days and hours. */
const calendar = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "url",
    description: "Optional, e.g. https://calendly.com/celine-studio/consultation. The form then shows its free times, with the name and email filled in. Empty = the form offers days and hours, and you confirm by email.",
    validation: (rule) =>
      rule.uri({ scheme: ["https"] }).custom((value?: string) => !value || /^https:\/\/calendly\.com\/[^?#]+$/.test(value) || "A calendly.com event link, without anything after “?”"),
  }) as FieldDefinition;

/* ---------- Sections shared by several pages ---------- */

const closing = (backgrounds: "all" | "light" = "all") =>
  section("cta", "Closing invitation", [headline({ multiline: true }), subheadline("Optional: a line under the headline."), button()], {
    backgrounds,
    description: "Anything left empty comes from Site settings, where the invitation shared by every page is written.",
  });

const faq = () =>
  section("faq", "Questions", [headline(), subheadline(), linked("items", "Linked questions", "faq"), button()], {
    backgrounds: "all",
    settings: [limit(20)],
  });

/* ---------- Pages ---------- */

export const homePage = page(
  "homePage",
  "Home",
  [
    section(
      "hero",
      "Opening",
      [
        headline({ description: "Beside the image, e.g. “Residential & HORECA interior design”." }),
        button(),
        list(
          "slides",
          "Reference projects",
          {
            name: "heroSlide",
            type: "object",
            fields: [
              localized("title", "Title", { required: true }),
              localized("location", "City"),
              image("image", "Photo (full screen)", { required: true }),
              image("panel", "Framed image", { description: "Beside the list. Empty = the photo’s drawing." }),
              linkedOne("project", "Linked project", "caseStudy"),
            ],
            preview: { select: { title: "title.ro", subtitle: "location.ro", media: "image.image" } },
          },
          "Over the full-screen photo, five at most. The first photo opens the site, and its drawing is drawn while the page loads.",
          5,
        ),
      ],
      { canHide: false },
    ),
    section(
      "customElements",
      "Custom elements",
      [
        headline(),
        subheadline(),
        list("items", "Pieces", {
          name: "customElement",
          type: "object",
          fields: [localized("title", "Title", { required: true }), image("image", "Detail photo (3:4)", { required: true })],
          preview: { select: { title: "title.ro", media: "image.image" } },
        }),
        button(),
      ],
      { backgrounds: "light" },
    ),
    section(
      "projects",
      "Residential / HORECA",
      [
        linked("residential", "Linked Residential projects", "caseStudy", { max: 3, category: "residential", description: "Three at most, in this order." }),
        linked("horeca", "Linked HORECA projects", "caseStudy", { max: 3, category: "horeca", description: "Three at most, in this order." }),
      ],
      { backgrounds: "light" },
    ),
    section(
      "process",
      "Our process",
      [headline(), list("paragraphs", "Paragraphs", { type: "localeText" }), button(), image("image", "Large image")],
      { backgrounds: "light" },
    ),
    section(
      "testimonials",
      "Testimonials",
      [headline(), subheadline(), linked("items", "Linked testimonials", "testimonial"), button()],
      { backgrounds: "light", settings: [limit(12)] },
    ),
    closing("light"),
  ],
  HomeIcon,
);

export const residentialPage = page("residentialPage", "Residential", [
  section("hero", "Opening", [headline({ required: true }), subheadline(), button(), image()], { canHide: false, backgrounds: "all" }),
  section(
    "projects",
    "Completed projects",
    [
      headline({ description: "Not shown on the page: screen readers announce the list with it." }),
      linked("items", "Linked projects", "caseStudy", { category: "residential", description: "In this order. Empty = all Residential projects." }),
    ],
    { backgrounds: "all", settings: [limit(12)] },
  ),
  section("testimonial", "Testimonial", [linkedOne("item", "Linked testimonial", "testimonial")], { backgrounds: "all" }),
  section("onSite", "On-site consultancy", [headline(), subheadline(), button(), image("image", "Background image")]),
  closing(),
]);

export const horecaPage = page("horecaPage", "HORECA", [
  section("hero", "Opening", [headline({ required: true }), subheadline(), button(), image()], { canHide: false, backgrounds: "all" }),
  section(
    "projects",
    "Projects",
    [
      headline({ description: "Not shown on the page: screen readers announce the list with it." }),
      linked("items", "Linked projects", "caseStudy", {
        max: 3,
        category: "horeca",
        description: "Three rows beside a full-height photo (each project’s “Tall photo”). The first is open when the page loads.",
      }),
    ],
    { backgrounds: "all" },
  ),
  section("numbers", "Numbers", [headline({ multiline: true, description: "One sentence, about two lines. A new line here is a new line on the page." }), subheadline()], {
    backgrounds: "all",
  }),
  section(
    "timeline",
    "Timeline",
    [headline({ multiline: true }), subheadline(), list("steps", "Steps", { type: "titledText" }, "The line has room for five.", 5), button()],
    { backgrounds: "all" },
  ),
  section(
    "testimonial",
    "Testimonial",
    [linkedOne("item", "Linked testimonial", "testimonial", { description: "Shown beside its own photo (3:4), for example the owner." })],
    { backgrounds: "all", settings: [imageSide()] },
  ),
  closing(),
]);

export const processPage = page("processPage", "Process", [
  section("hero", "Opening", [headline({ required: true }), subheadline(), button()], { canHide: false, backgrounds: "all" }),
  section(
    "steps",
    "Stages",
    [
      list("items", "Stages", {
        name: "processStep",
        type: "object",
        fields: [
          localized("title", "Title", { required: true }),
          localized("text", "Text", { kind: "text" }),
          defineField({ name: "receive", title: "What you receive", type: "localeStringList" }),
          image("image", "Image (3:2)"),
        ],
        preview: { select: { title: "title.ro", subtitle: "text.ro", media: "image.image" } },
      }),
    ],
    { backgrounds: "all" },
  ),
  section(
    "services",
    "All our services",
    [
      headline(),
      subheadline(),
      defineField({ name: "items", title: "Services", type: "localeStringList" }) as FieldDefinition,
      images("photos", "Photos between the services", { max: 3, description: "Three fill the empty cells of the grid on wide screens. Bright photos work best." }),
      button(),
    ],
    { backgrounds: "all" },
  ),
  faq(),
  closing(),
]);

export const studioPage = page("studioPage", "Studio", [
  section("hero", "Opening", [headline({ required: true }), subheadline(), image(), localized("since", "Since", { description: "At the end of the image’s line, e.g. “Since 2015”." })], {
    canHide: false,
    backgrounds: "all",
  }),
  section("philosophy", "Philosophy", [headline(), subheadline(), defineField({ name: "principles", title: "Principles", type: "localeStringList" }) as FieldDefinition], {
    backgrounds: "all",
  }),
  section("work", "Our work", [
    headline({ description: "Not shown on the page: screen readers announce the photos with it." }),
    list(
      "images",
      "Images",
      {
        name: "workImage",
        type: "object",
        fields: [
          image("image", "Image", { required: true }),
          defineField({ name: "tall", title: "Tall", type: "boolean", initialValue: false }),
        ],
        preview: { select: { title: "image.name", subtitle: "image.description.ro", media: "image.image" } },
      },
      "Six at most: three columns of two, filled left to right.",
      6,
    ),
    button(),
  ]),
  section("team", "Team", [headline(), subheadline(), linked("items", "Linked team members", "teamMember"), button()], { backgrounds: "all" }),
  closing(),
]);

export const onSitePage = page("onSitePage", "On-site consultancy", [
  section("hero", "Opening", [headline({ required: true }), subheadline(), button(), image()], { canHide: false, backgrounds: "all" }),
  section(
    "visit",
    "How a visit works",
    [
      headline(),
      subheadline(),
      localized("duration", "Duration", { description: "e.g. “2 hours”." }),
      localized("fee", "Fee", { description: "e.g. “450 lei”." }),
      list("steps", "Steps", { type: "titledText" }),
      button(),
    ],
    { backgrounds: "all" },
  ),
  faq(),
  closing(),
]);

export const bookPage = page("bookPage", "Book a consultation", [
  section(
    "hero",
    "Form",
    [
      headline({ required: true }),
      subheadline("Above the form."),
      image(),
      list(
        "places",
        "Places to meet in Oradea",
        {
          name: "meetingPlace",
          type: "object",
          fields: [
            defineField({ name: "name", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "address", type: "string", description: "Street and number, e.g. “Str. Republicii 12”." }),
            defineField({ name: "map", title: "Map link", type: "url", description: "Optional: the place on Google Maps." }),
          ],
          preview: { select: { title: "name", subtitle: "address" } },
        },
        "The cafés offered to someone who chooses to meet in person. Empty = that person skips the question and you agree on a place by email.",
        6,
      ),
    ],
    {
      canHide: false,
      description: "The form’s own words (questions, buttons, thank-you message) are in Site settings → Website texts.",
      settings: [
        imageSide(),
        calendar("onlineCalendar", "Calendly link for online meetings"),
        calendar("inPersonCalendar", "Calendly link for meetings in person"),
        defineField({
          name: "hours",
          title: "Hours offered",
          type: "array",
          of: [defineArrayMember({ type: "string", validation: (rule) => rule.regex(/^([01]\d|2[0-3]):[0-5]\d$/, { name: "hour" }).error("Write the hour as 10:00") })],
          options: { layout: "tags" },
          description: "Without a Calendly link, the form offers these hours on the next working days, e.g. 10:00, 12:00, 15:00, 17:00. Empty = 10:00, 12:00, 14:00, 16:00.",
        }) as FieldDefinition,
      ],
    },
  ),
  section(
    "testimonials",
    "Testimonial",
    [
      linked("items", "Linked testimonials", "testimonial", { description: "One is shown: the first that has its own photo, or else the first." }),
      image("image", "Photo beside the quote", { description: "Used when the testimonial has no photo of its own." }),
    ],
    { backgrounds: "all", settings: [imageSide()] },
  ),
  faq(),
]);

export const visitPage = page("visitPage", "Request a site visit", [
  section("hero", "Form", [headline({ required: true }), subheadline("Above the form."), image()], {
    canHide: false,
    description: "The form’s own words (labels, thank-you message) are in Site settings → Website texts.",
    settings: [imageSide()],
  }),
  faq(),
]);

export const privacyPage = page("privacyPage", "Privacy policy", [
  section(
    "text",
    "Text",
    [
      headline({ required: true }),
      defineField({ name: "updated", title: "Last updated", type: "date" }) as FieldDefinition,
      list("chapters", "Chapters", {
        name: "privacyChapter",
        type: "object",
        fields: [
          localized("title", "Title", { required: true }),
          defineField({
            name: "anchor",
            type: "slug",
            description: "The #link in the contents list.",
            options: { source: (_doc: unknown, ctx: { parent?: unknown }) => (ctx.parent as { title?: { en?: string } })?.title?.en ?? "" },
          }),
          localized("body", "Text", { kind: "blocks", required: true }),
        ],
        preview: { select: { title: "title.ro" } },
      }),
      localized("note", "Note", { kind: "text", description: "Small print under the last chapter." }),
    ],
    { canHide: false },
  ),
]);

export const pageTypes = [homePage, residentialPage, horecaPage, processPage, studioPage, onSitePage, bookPage, visitPage, privacyPage];
