import { TEXT_GROUPS } from "../texts";

/**
 * GROQ queries for the site. Every translatable field is read in the
 * request's language ($locale) with Romanian as the fallback, so a missing
 * English translation shows Romanian instead of nothing. Result shapes are
 * in content-types.ts.
 */

/** A localized field in the current language, falling back to Romanian. */
const t = (field: string) => `coalesce(select($locale == "en" => ${field}.en), ${field}.ro)`;
/* (GROQ reads `field[$locale]` as a filter, not a key, hence the select.) */

const SLUG = `coalesce(select($locale == "en" => slug.en.current), slug.ro.current)`;

/*
 * Results keep the documents' own field names (`hero.slides[].image`), and
 * documents carry `_id` and `_type`: that is how the live preview knows
 * which field an image or a section comes from (see edit.ts).
 */

/** An image of the library as the site uses it: its short description is the caption, its drawing the hover. */
const PHOTO = `{
  "src": image.asset->url,
  "alt": ${t("alt")},
  "sketch": sketch.asset->url,
  "hotspot": image.hotspot{x, y},
  "caption": ${t("description")},
  "ratio": image.asset->metadata.dimensions.aspectRatio
}`;
const photo = (field = "image") => `"${field}": ${field}->${PHOTO}`;
const photos = (field: string, range = "") => `"${field}": ${field}[defined(@->_id)]${range}{ _key, ...@->${PHOTO} }`;

/** What most sections have: whether they show, their background, headline, sub-headline and button. */
const SECTION = `
  "visible": visible != false,
  background,
  "headline": ${t("headline")},
  "subheadline": ${t("subheadline")},
  "button": button{ "label": ${t("label")}, page, style }
`;

/** A project as lists, cards, the footer and "Next project" show it. */
const CARD_FIELDS = `
  _id,
  _type,
  "title": ${t("title")},
  "slug": ${SLUG},
  category,
  number,
  "summary": ${t("summary")},
  "location": ${t("location")},
  year,
  "hasPage": hasPage != false,
  ${photo("cover")}
`;
const PROJECT_CARD = `{${CARD_FIELDS}}`;

/** A card plus its first list photos, for rows that open into a strip of photos. */
const PROJECT_ROW = `{${CARD_FIELDS}, ${photos("gallery", "[0...3]")}}`;

/** A card plus what the HORECA page shows: the kind of venue and the tall photo. */
const PROJECT_VENUE = `{${CARD_FIELDS}, "kind": ${t("kind")}, ${photo("tallPhoto")}}`;

const TESTIMONIAL = `{
  _id,
  _type,
  "quote": ${t("quote")},
  "name": clientName,
  initials,
  "project": ${t("project")},
  ${photo()}
}`;

/** The linked items of a section, in order, without those deleted or not published yet. */
const linked = (projection: string, field = "items") => `"${field}": ${field}[defined(@->_id)]->${projection}`;

const TITLED = `{ _key, "title": ${t("title")}, "text": ${t("text")} }`;
const LINES = `[]{"text": coalesce(select($locale == "en" => @.en), @.ro)}.text`;
const SEO = `"seo": seo{ "title": ${t("title")}, "description": ${t("description")}, "image": image.asset->url, noIndex, schemaMarkup }`;
const FAQ_SECTION = `"faq": faq{ ${SECTION}, limit, ${linked(`{ _id, _type, "question": ${t("question")}, "answer": ${t("answer")} }`)} }`;
const CTA = `"cta": cta{ ${SECTION} }`;

const page = (type: string, sections: string) => `*[_id == "${type}"][0]{ _id, _type, ${sections}, ${SEO} }`;

/** Shared by every page: contact, closing invitation, footer, default search settings. */
export const SETTINGS_QUERY = `*[_id == "siteSettings"][0]{
  _id,
  _type,
  "contact": contact{ name, "photo": photo.asset->url, email, phone, "address": ${t("address")} },
  ${CTA},
  "footer": footer{
    ${linked(PROJECT_CARD, "projects")},
    "tagline": ${t("tagline")},
    "newsletterTitle": ${t("newsletterTitle")},
    "newsletterText": ${t("newsletterText")},
    "legalLinks": legalLinks[]{
      "label": ${t("label")},
      kind,
      page,
      url,
      "slug": caseStudy->{"s": ${SLUG}}.s
    }
  },
  ${SEO}
}`;

/** The site's own words, where they were edited (../texts.ts puts them over the built-in ones). No fallback to Romanian: an empty one shows the built-in text. */
export const TEXTS_QUERY = `*[_id == "siteSettings"][0]{
  "texts": texts{ ${TEXT_GROUPS.map((g) => `"${g.name}": ${g.name}{ ${g.texts.map((x) => `"${x.name}": select($locale == "en" => ${x.name}.en, ${x.name}.ro)`).join(", ")} }`).join(", ")} }
}.texts`;

/* ---------- Pages ---------- */

export const HOME_QUERY = page("homePage", `
  "hero": hero{
    ${SECTION},
    "slides": slides[]{
      _key,
      "title": ${t("title")},
      "location": ${t("location")},
      ${photo()},
      ${photo("panel")},
      "project": project->{ "slug": ${SLUG}, "hasPage": hasPage != false }
    }
  },
  "customElements": customElements{ ${SECTION}, "items": items[]{ _key, "title": ${t("title")}, ${photo()} } },
  "projects": projects{ ${SECTION}, ${linked(PROJECT_CARD, "residential")}, ${linked(PROJECT_CARD, "horeca")} },
  "process": process{ ${SECTION}, "paragraphs": paragraphs${LINES}, ${photo()} },
  "testimonials": testimonials{ ${SECTION}, limit, ${linked(TESTIMONIAL)} },
  ${CTA}
`);

export const RESIDENTIAL_QUERY = page("residentialPage", `
  "hero": hero{ ${SECTION}, ${photo()} },
  "projects": projects{
    ${SECTION},
    limit,
    "items": select(
      count(items) > 0 => items[defined(@->_id)]->${PROJECT_ROW},
      *[_type == "caseStudy" && category == "residential"] | order(number asc)${PROJECT_ROW}
    )
  },
  "testimonial": testimonial{ ${SECTION}, "item": item->${TESTIMONIAL} },
  "onSite": onSite{ ${SECTION}, ${photo()} },
  ${CTA}
`);

export const HORECA_QUERY = page("horecaPage", `
  "hero": hero{ ${SECTION}, ${photo()} },
  "projects": projects{ ${SECTION}, ${linked(PROJECT_VENUE)} },
  "numbers": numbers{ ${SECTION} },
  "timeline": timeline{ ${SECTION}, "steps": steps[]${TITLED} },
  "testimonial": testimonial{ ${SECTION}, imageSide, "item": item->${TESTIMONIAL} },
  ${CTA}
`);

export const PROCESS_QUERY = page("processPage", `
  "hero": hero{ ${SECTION} },
  "steps": steps{
    ${SECTION},
    "items": items[]{ _key, "title": ${t("title")}, "text": ${t("text")}, "receive": receive${LINES}, ${photo()} }
  },
  "services": services{ ${SECTION}, "items": items${LINES}, ${photos("photos")} },
  ${FAQ_SECTION},
  ${CTA}
`);

export const STUDIO_QUERY = page("studioPage", `
  "hero": hero{ ${SECTION}, ${photo()}, "since": ${t("since")} },
  "philosophy": philosophy{ ${SECTION}, "principles": principles${LINES} },
  "work": work{ ${SECTION}, "images": images[]{ _key, tall, ${photo()} } },
  "team": team{ ${SECTION}, ${linked(`{ _id, _type, name, "role": ${t("role")}, "bio": ${t("bio")}, ${photo("portrait")} }`)} },
  ${CTA}
`);

export const ON_SITE_QUERY = page("onSitePage", `
  "hero": hero{ ${SECTION}, ${photo()} },
  "visit": visit{ ${SECTION}, "duration": ${t("duration")}, "fee": ${t("fee")}, "steps": steps[]${TITLED} },
  ${FAQ_SECTION},
  ${CTA}
`);

export const BOOK_QUERY = page("bookPage", `
  "hero": hero{ ${SECTION}, imageSide, ${photo()}, "places": places[]{ _key, name, address, map }, onlineCalendar, inPersonCalendar, hours },
  "testimonials": testimonials{ ${SECTION}, imageSide, ${photo()}, ${linked(TESTIMONIAL)} },
  ${FAQ_SECTION}
`);

export const VISIT_QUERY = page("visitPage", `
  "hero": hero{ ${SECTION}, imageSide, ${photo()} },
  ${FAQ_SECTION}
`);

export const PRIVACY_QUERY = page("privacyPage", `
  "text": text{
    "headline": ${t("headline")},
    updated,
    "chapters": chapters[]{ _key, "title": ${t("title")}, "anchor": anchor.current, "body": ${t("body")} },
    "note": ${t("note")}
  }
`);

/** Pages hidden from search engines, left out of the sitemap (page types and project ids). */
export const HIDDEN_FROM_SEARCH_QUERY = `*[seo.noIndex == true]._id`;

/* ---------- Projects ---------- */

/** Every project with its own page, with both slugs (static params, sitemap, language switch). */
export const CASE_STUDY_SLUGS_QUERY = `*[_type == "caseStudy" && hasPage != false && defined(slug.ro.current)]{
  _id,
  "ro": slug.ro.current,
  "en": coalesce(slug.en.current, slug.ro.current)
}`;

/** One stage of a project: text, what was delivered, any number of images. */
const STAGE = `{ "text": ${t("text")}, "deliverables": deliverables${LINES}, ${photos("images")} }`;

/** One project by its slug in the current language. */
export const CASE_STUDY_QUERY = `*[_type == "caseStudy" && hasPage != false && ${SLUG} == $slug][0]{
  ${CARD_FIELDS},
  "slugs": { "ro": slug.ro.current, "en": coalesce(slug.en.current, slug.ro.current) },
  "lead": ${t("lead")},
  ${photo("hero")},
  "services": services${LINES},
  "stages": stages{
    "concept": concept${STAGE},
    "planning": planning${STAGE},
    "renderings": renderings${STAGE},
    "execution": execution${STAGE}
  },
  "testimonial": testimonial->${TESTIMONIAL},
  "next": next->${PROJECT_CARD},
  ${SEO}
}`;

/** Both slugs of the project with this slug in either language (a link in the other language, or redirected by language detection). */
export const CASE_STUDY_ANY_SLUG_QUERY = `*[_type == "caseStudy" && hasPage != false && $slug in [slug.ro.current, slug.en.current]][0]{
  "ro": slug.ro.current,
  "en": coalesce(slug.en.current, slug.ro.current)
}`;
