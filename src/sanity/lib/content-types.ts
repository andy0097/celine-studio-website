import type { StaticPathname } from "@/i18n/routing";

/** Result shapes of the queries in queries.ts (what the components receive). */

/** In the live preview, the `data-sanity` value that opens this field when it is clicked (see edit.ts). */
type Editable = { edit?: string };

/** An image of the library. */
export type Img = Editable & {
  src: string | null;
  alt: string | null;
  sketch: string | null;
  hotspot: { x: number; y: number } | null;
  /** Its short description, after the FIG. number. */
  caption: string | null;
  /** Width / height of the file. */
  ratio?: number | null;
};
export type ImgItem = Img & { _key: string };

export type SectionButton = { label: string | null; page: StaticPathname | null; style: "primary" | "secondary" | null };
export type Background = "cream" | "stone" | "dark";
export type Side = "left" | "right";

/** What every section of a page has. */
export type SectionFields = Editable & {
  visible: boolean;
  background: Background | null;
  headline: string | null;
  subheadline: string | null;
  button: SectionButton | null;
};
type Section<T = unknown> = (SectionFields & T) | null;

export type CaseStudyCard = {
  _id: string;
  title: string;
  slug: string;
  category: "residential" | "horeca";
  number: string | null;
  summary: string | null;
  location: string | null;
  year: number | null;
  hasPage: boolean;
  cover: Img | null;
};

/** A project card plus its first list photos (Residential project rows). */
export type CaseStudyRow = CaseStudyCard & { gallery: Img[] | null };

/** A project card as the HORECA page shows it. */
export type CaseStudyVenue = CaseStudyCard & { kind: string | null; tallPhoto: Img | null };

export type Testimonial = {
  _id: string;
  quote: string;
  name: string;
  initials: string;
  project: string | null;
  image: Img | null;
};

export type FaqItem = { _id: string; question: string; answer: string };
export type Titled = { _key: string; title: string; text: string | null };
export type Seo = {
  title: string | null;
  description: string | null;
  image: string | null;
  noIndex: boolean | null;
  schemaMarkup: string | null;
} | null;

type Page = { _id: string; _type: string; seo: Seo };
type FaqSection = Section<{ limit: number | null; items: FaqItem[] | null }>;
type QuotesSection = Section<{ limit: number | null; items: Testimonial[] | null }>;
type HeroSection<T = unknown> = Section<{ image: Img | null } & T>;

export type Settings = {
  contact: { name: string | null; photo: string | null; email: string; phone: string | null; address: string | null } | null;
  cta: Section;
  footer: {
    projects: CaseStudyCard[] | null;
    tagline: string | null;
    newsletterTitle: string | null;
    newsletterText: string | null;
    legalLinks: { label: string; kind: "page" | "caseStudy" | "external"; page: string | null; url: string | null; slug: string | null }[] | null;
  } | null;
  seo: Seo;
};

export type HomeContent = Page & {
  hero: Section<{
    slides:
      | {
          _key: string;
          title: string;
          location: string | null;
          image: Img | null;
          panel: Img | null;
          project: { slug: string; hasPage: boolean } | null;
        }[]
      | null;
  }>;
  customElements: Section<{ items: { _key: string; title: string; image: Img | null }[] | null }>;
  projects: Section<{ residential: CaseStudyCard[] | null; horeca: CaseStudyCard[] | null }>;
  process: Section<{ paragraphs: string[] | null; image: Img | null }>;
  testimonials: QuotesSection;
  cta: Section;
};

export type ResidentialContent = Page & {
  hero: HeroSection;
  projects: Section<{ limit: number | null; items: CaseStudyRow[] | null }>;
  testimonial: Section<{ item: Testimonial | null }>;
  onSite: Section<{ image: Img | null }>;
  cta: Section;
};

export type HorecaContent = Page & {
  hero: HeroSection;
  projects: Section<{ items: CaseStudyVenue[] | null }>;
  numbers: Section;
  timeline: Section<{ steps: Titled[] | null }>;
  testimonial: Section<{ imageSide: Side | null; item: Testimonial | null }>;
  cta: Section;
};

export type ProcessContent = Page & {
  hero: Section;
  steps: Section<{ items: { _key: string; title: string; text: string | null; receive: string[] | null; image: Img | null }[] | null }>;
  services: Section<{ items: string[] | null; photos: ImgItem[] | null }>;
  faq: FaqSection;
  cta: Section;
};

export type StudioContent = Page & {
  hero: HeroSection<{ since: string | null }>;
  philosophy: Section<{ principles: string[] | null }>;
  work: Section<{ images: { _key: string; tall: boolean | null; image: Img | null }[] | null }>;
  team: Section<{ items: { _id: string; name: string; role: string | null; bio: string | null; portrait: Img | null }[] | null }>;
  cta: Section;
};

export type OnSiteContent = Page & {
  hero: HeroSection;
  visit: Section<{ duration: string | null; fee: string | null; steps: Titled[] | null }>;
  faq: FaqSection;
  cta: Section;
};

/** What the booking form offers, from the booking page's Form section. */
export type MeetingPlace = { _key: string; name: string; address: string | null; map: string | null };
export type BookingOptions = {
  places: MeetingPlace[] | null;
  onlineCalendar: string | null;
  inPersonCalendar: string | null;
  hours: string[] | null;
};

export type BookContent = Page & {
  hero: HeroSection<{ imageSide: Side | null } & BookingOptions>;
  testimonials: QuotesSection & { imageSide: Side | null; image: Img | null };
  faq: FaqSection;
};

export type VisitContent = Page & {
  hero: HeroSection<{ imageSide: Side | null }>;
  faq: FaqSection;
};

/** Portable Text, rendered with @portabletext/react (next-sanity re-exports it). */
export type Blocks = { _key: string; _type: string; [k: string]: unknown }[];

export type PrivacyContent = Page & {
  text: {
    headline: string;
    updated: string | null;
    chapters: { _key: string; title: string; anchor: string | null; body: Blocks | null }[] | null;
    note: string | null;
  } | null;
};

/** One stage of a project (Concept, Planning, Renderings, Execution). */
export type CaseStudyStage = { text: string | null; deliverables: string[] | null; images: ImgItem[] | null };

export type CaseStudyContent = CaseStudyCard & {
  slugs: { ro: string; en: string };
  lead: string | null;
  hero: Img | null;
  services: string[] | null;
  stages: Record<"concept" | "planning" | "renderings" | "execution", CaseStudyStage | null> | null;
  testimonial: Testimonial | null;
  next: CaseStudyCard | null;
  seo: Seo;
};
