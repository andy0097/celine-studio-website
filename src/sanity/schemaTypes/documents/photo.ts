import { ImageIcon } from "@sanity/icons/Image";
import { defineField, defineType } from "sanity";
import { DrawingInput } from "../../components/DrawingInput";
import { localized } from "../localized";

/**
 * The image library. Each image is stored once, with its short description
 * (after "FIG. 01" under the photo), its drawing (the same view as a line
 * drawing, shown on hover) and its alt text; sections and projects link to
 * it, so all of these follow the image everywhere it is used.
 */
export const photo = defineType({
  name: "photo",
  title: "Image",
  type: "document",
  icon: ImageIcon,
  fields: [
    defineField({
      name: "image",
      title: "Photo",
      type: "image",
      options: { hotspot: true },
      description: "Set the focus point (hotspot) so crops keep the subject.",
      validation: (rule) => rule.required(),
    }),
    localized("description", "Short description", {
      description: "Shown under the photo, after its number: “FIG. 01 — Kitchen, oak arch”. A few words, without the number.",
    }),
    defineField({
      name: "sketch",
      title: "Drawing",
      type: "image",
      components: { input: DrawingInput },
      description: "The same view as a line drawing, shown when the pointer is over the photo. It must have the photo’s framing. Empty = no hover.",
    }),
    localized("alt", "Alt text", {
      required: true,
      description: "What the photo shows, for screen readers and Google.",
    }),
    defineField({
      name: "name",
      title: "Name in the library",
      type: "string",
      description: "For finding it, e.g. “Apartment Oradea — kitchen”. Not shown on the site.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "project",
      title: "Project",
      type: "reference",
      to: [{ type: "caseStudy" }],
      description: "Optional: groups the image under its project in the library.",
    }),
  ],
  preview: {
    select: { title: "name", description: "description.ro", media: "image", sketch: "sketch.asset._ref" },
    prepare: ({ title, description, media, sketch }) => ({
      title,
      subtitle: [sketch ? "With drawing" : "No drawing yet", description].filter(Boolean).join(" · "),
      media,
    }),
  },
});
