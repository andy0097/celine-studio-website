import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { getComponent } from "@/design-system/registry";
import type { Locale } from "@/design-system/types";
import { ROUTES } from "@/i18n/links";
import { TextLink, ButtonLink } from "@/components/elements/links";
import { Caption, Fig, Tag } from "@/components/elements/labels";
import { CropMarks, DimensionLine } from "@/components/elements/drawing";
import Button from "@/components/elements/Button";
import Field, { fieldInput } from "@/components/elements/Field";
import FramedImage from "@/components/elements/FramedImage";
import Carousel from "@/components/elements/Carousel";
import MobileMenu from "@/components/layout/MobileMenu";
import MainNav from "@/components/layout/MainNav";
import CardsOverHeadline, { CARD_ITEM, HeadlineCardImage } from "@/components/sections/CardsOverHeadline";
import PageGuides from "@/components/elements/PageGuides";
import Photo from "@/components/elements/Photo";
import SketchImage from "@/components/elements/SketchImage";
import Attribution from "@/components/elements/Attribution";
import Faq, { type FaqItem } from "@/components/elements/Faq";
import { ArrowLeft, ArrowRight, ArrowUpRight, PlusMinus } from "@/components/elements/icons";
import CtaConversation from "@/components/sections/CtaConversation";
import PageHero from "@/components/sections/PageHero";
import PhotoBand from "@/components/sections/PhotoBand";
import ProjectShowcase from "@/components/sections/ProjectShowcase";
import GuidedHeadline from "@/components/sections/GuidedHeadline";
import StatementBehind from "@/components/sections/StatementBehind";
import TeamOverHeadline, { type TeamMember } from "@/components/sections/TeamOverHeadline";
import TimelineStrip from "@/components/sections/TimelineStrip";
import QuotePhoto from "@/components/sections/QuotePhoto";
import BookingSplit from "@/components/sections/BookingSplit";
import LegalText from "@/components/sections/LegalText";
import OnSiteBand from "@/components/sections/OnSiteBand";
import ProcessSteps from "@/components/sections/ProcessSteps";
import ProjectAccordion from "@/components/sections/ProjectAccordion";
import ServicesBand from "@/components/sections/ServicesBand";
import VisitSteps from "@/components/sections/VisitSteps";
import WorkGrid from "@/components/sections/WorkGrid";
import ServicesGrid from "@/components/sections/ServicesGrid";
import ProjectHero from "@/components/sections/ProjectHero";
import ProjectStage from "@/components/sections/ProjectStage";
import NumberedList from "@/components/elements/NumberedList";
import SplitHeading from "@/components/elements/SplitHeading";
import QuoteCentred from "@/components/sections/QuoteCentred";
import NextProject from "@/components/sections/NextProject";
import FaqSplit from "@/components/sections/FaqSplit";
import TestimonialSlider from "@/components/sections/TestimonialSlider";
import ConsultationForm from "@/components/elements/ConsultationForm";
import Contents from "@/components/elements/Contents";
import Hero from "@/components/sections/Hero";
import CustomElements from "@/components/sections/CustomElements";
import Categories from "@/components/sections/Categories";
import Process from "@/components/sections/Process";
import Testimonials from "@/components/sections/Testimonials";
import SiteHeader from "@/components/layout/SiteHeader";
import SectionBorder from "@/components/layout/SectionBorder";
import SectionGap from "@/components/layout/SectionGap";
import Footer from "@/components/layout/Footer";
import type { Img } from "@/sanity/lib/content-types";
import { ProjectsOverlayDemo, NoSubmit } from "./demo-client";
import { CONTACT_EMAIL, FILL, IMAGES } from "./fixtures";

/**
 * How each registry entry is rendered in the admin component library.
 * Text comes from the entry's RO/EN `samples` (src/**\/*.meta.ts); images,
 * and list items a sample doesn't have, come from ./fixtures. The
 * components themselves are imported unchanged: what you see is what the
 * site renders.
 *
 * `frame`: "stage" centres a small component on a padded cream stage;
 * "page" renders a section edge to edge inside PageShell, as on an inner
 * page (guides, scroll motion); "bare" renders it with nothing around it
 * (the home sections, header and footer run their own motion).
 */
export type Demo = { frame: "stage" | "page" | "bare"; render: (locale: Locale) => ReactNode | Promise<ReactNode> };

type Sample = Record<string, unknown>;
const s = (name: string, locale: Locale): Sample => getComponent(name)?.samples[locale] ?? {};
const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback);
const list = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

/** A fixture image in the shape the queries return. */
const asImg = (image: { src: string; alt: string; sketch?: string }, ratio: number): Img => ({
  src: image.src,
  alt: image.alt,
  sketch: image.sketch ?? null,
  hotspot: null,
  caption: null,
  ratio,
});

/** Who said the sample quotes (Attribution's sample). */
const who = (locale: Locale) => {
  const a = s("Attribution", locale);
  return { name: str(a.name), initials: str(a.initials), project: str(a.project) };
};

export const DEMOS: Record<string, Demo> = {
  // --- Components -----------------------------------------------------------
  TextLink: { frame: "stage", render: (l) => <TextLink href={ROUTES.book}>{str(s("TextLink", l).label)}</TextLink> },
  ButtonLink: { frame: "stage", render: (l) => <ButtonLink href={ROUTES.book}>{str(s("ButtonLink", l).label)}</ButtonLink> },
  Tag: { frame: "stage", render: (l) => <Tag>{str(s("Tag", l).label)}</Tag> },
  Fig: { frame: "stage", render: (l) => <Fig>{str(s("Fig", l).label)}</Fig> },
  Caption: { frame: "stage", render: (l) => <Caption number={1} text={str(s("Caption", l).text)} /> },
  DimensionLine: {
    frame: "stage",
    render: (l) => <DimensionLine fig={str(s("DimensionLine", l).fig)} className="relative w-full max-w-[584px]" />,
  },
  ButtonLines: { frame: "stage", render: (l) => <ButtonLink href={ROUTES.book}>{str(s("ButtonLink", l).label)}</ButtonLink> },
  CropMarks: {
    frame: "stage",
    render: (l) => (
      <div className="w-full max-w-[420px] pt-[var(--frame-overshoot-top)] pb-[var(--frame-overshoot-bottom)]">
        <div className="relative aspect-[418/528] bg-surface-alt">
          <SketchImage image={IMAGES.bathroom(l)} sizes="420px" />
          <CropMarks dimension={str(s("CropMarks", l).dimension)} />
        </div>
      </div>
    ),
  },
  SketchImage: {
    frame: "stage",
    render: (l) => (
      <div className="group relative aspect-[418/528] w-full max-w-[420px] overflow-clip bg-surface-alt">
        <SketchImage image={(s("SketchImage", l).image as Parameters<typeof SketchImage>[0]["image"]) ?? IMAGES.bathroom(l)} sizes="420px" />
      </div>
    ),
  },
  Attribution: { frame: "stage", render: (l) => <Attribution {...who(l)} /> },
  Faq: { frame: "stage", render: (l) => <Faq items={list<FaqItem>(s("Faq", l).items)} className="w-full max-w-[800px]" /> },
  Icons: {
    frame: "stage",
    render: () => (
      <ul className="type-label flex flex-wrap items-center gap-space-xl">
        {[
          ["ArrowUpRight", <ArrowUpRight key="a" />],
          ["ArrowRight", <ArrowRight key="b" />],
          ["ArrowLeft", <ArrowLeft key="c" />],
          ["PlusMinus", <PlusMinus key="d" open={false} />],
          ["PlusMinus (open)", <PlusMinus key="e" open />],
        ].map(([label, icon]) => (
          <li key={label as string} className="flex flex-col items-center gap-space-sm">
            {icon}
            <span className="text-ink-muted">{label}</span>
          </li>
        ))}
      </ul>
    ),
  },
  NumberedList: {
    frame: "stage",
    render: (l) => <NumberedList items={list<string>(s("NumberedList", l).items)} className="w-full max-w-[584px]" />,
  },
  SplitHeading: {
    frame: "page",
    render: (l) => {
      const x = s("SplitHeading", l);
      return (
        <div className="container-page py-space-4xl">
          <SplitHeading id="demo-title" title={str(x.title)} text={str(x.text)} />
        </div>
      );
    },
  },
  Button: {
    frame: "stage",
    render: (l) => (
      <div className="flex flex-wrap items-center gap-space-lg">
        <Button>{str(s("Button", l).label)}</Button>
        <Button outline>{str(s("Button", l).label)}</Button>
      </div>
    ),
  },
  Field: {
    frame: "stage",
    render: (l) => (
      <div className="w-full max-w-[400px]">
        <Field label={str(s("Field", l).label)} id="demo-field">
          <input id="demo-field" placeholder={str(s("Field", l).placeholder)} className={fieldInput} />
        </Field>
      </div>
    ),
  },
  Photo: {
    frame: "stage",
    render: (l) => (
      <div className="relative aspect-[3/2] w-full max-w-[584px] overflow-clip bg-surface-alt">
        <Photo image={asImg(IMAGES.living(l), 3 / 2)} sizes="584px" />
      </div>
    ),
  },
  FramedImage: {
    frame: "stage",
    render: (l) => (
      <div className="w-full max-w-[320px]">
        <FramedImage aspect="aspect-[320/420]" dimension="FIG. 01">
          <SketchImage image={IMAGES.living(l)} sizes="320px" />
        </FramedImage>
      </div>
    ),
  },
  CardsOverHeadline: {
    frame: "page",
    render: (l) => (
      <CardsOverHeadline id="cards" title={str(s("CardsOverHeadline", l).title)} listClassName="grid grid-cols-1 lg:grid-cols-2">
        {[IMAGES.living, IMAGES.dining].map((image, i) => (
          <li key={i} data-frame className={CARD_ITEM}>
            <HeadlineCardImage index={i}>
              <SketchImage image={image(l)} sizes="440px" />
            </HeadlineCardImage>
          </li>
        ))}
      </CardsOverHeadline>
    ),
  },
  Carousel: {
    frame: "page",
    render: (l) => (
      <div className="container-page py-space-4xl">
        <Carousel label={str(s("Carousel", l).label)} className="desktop:grid desktop:grid-cols-3 desktop:gap-space-md">
          {[IMAGES.living, IMAGES.dining, IMAGES.bathroom].map((image, i) => (
            <figure key={i} data-carousel-item className="group flex flex-col gap-[var(--caption-gap)] compact:carousel-item">
              <div className="relative aspect-[4/5] overflow-clip bg-surface-alt">
                <SketchImage image={image(l)} sizes="(min-width: 640px) 44vw, 78vw" />
              </div>
              <Caption number={i + 1} />
            </figure>
          ))}
        </Carousel>
      </div>
    ),
  },
  MobileMenu: {
    frame: "bare",
    render: () => (
      <div className="relative min-h-[800px]">
        <div className="absolute top-space-lg right-space-lg">
          <MobileMenu />
        </div>
      </div>
    ),
  },
  MainNav: {
    frame: "bare",
    render: () => (
      <div className="relative min-h-[400px]">
        <MainNav />
      </div>
    ),
  },
  PageGuides: {
    frame: "bare",
    render: () => (
      <div className="relative min-h-[400px]">
        <PageGuides border />
      </div>
    ),
  },
  ConsultationForm: {
    frame: "stage",
    render: () => (
      <NoSubmit className="w-full max-w-[584px]">
        <ConsultationForm email={CONTACT_EMAIL} />
      </NoSubmit>
    ),
  },
  Contents: {
    frame: "stage",
    render: async (l) => {
      const t = await getTranslations({ locale: l, namespace: "Privacy" });
      return (
        <div className="w-full max-w-[280px]">
          <Contents label={t("contents")} items={list<{ id: string; title: string }>(s("Contents", l).items)} />
        </div>
      );
    },
  },
  ProjectsOverlay: {
    frame: "bare",
    render: (l) => <ProjectsOverlayDemo slides={FILL.slides(l, str(list<{ title: string }>(s("ProjectsOverlay", l).projects)[0]?.title))} />,
  },

  // --- Sections -------------------------------------------------------------
  CtaConversation: {
    frame: "page",
    render: (l) => {
      const x = s("CtaConversation", l);
      return <CtaConversation title={str(x.title)} cta={str(x.cta)} />;
    },
  },
  PageHero: {
    frame: "page",
    render: (l) => {
      const x = s("PageHero", l);
      return <PageHero title={str(x.title)} text={str(x.text)} ctaLabel={str(x.ctaLabel)} />;
    },
  },
  PhotoBand: { frame: "page", render: (l) => <PhotoBand image={{ ...asImg(IMAGES.living(l), 3 / 2), caption: str(s("PhotoBand", l).caption) }} /> },
  ProjectShowcase: {
    frame: "page",
    render: (l) => (
      <ProjectShowcase
        title={str(s("ProjectShowcase", l).title, "Projects")}
        projects={list<{ title: string; kind: string; summary: string; location?: string }>(s("ProjectShowcase", l).projects).map((p, i) => {
          const image = (i % 2 ? IMAGES.kitchen : IMAGES.dining)(l);
          return {
            key: `demo-${i}`,
            image: { src: image.src, alt: image.alt, sketch: null, hotspot: null, caption: null },
            project: { title: p.title, slug: "demo", hasPage: false, summary: p.summary, location: p.location ?? null, year: null, kind: p.kind },
          };
        })}
      />
    ),
  },
  ProjectAccordion: {
    frame: "page",
    render: (l) => (
      <ProjectAccordion
        title={str(s("ProjectAccordion", l).title)}
        projects={list<{ title: string; location: string }>(s("ProjectAccordion", l).projects).map((p, i) => ({
          _id: `demo-${i}`,
          title: p.title,
          slug: "demo",
          category: "residential",
          number: null,
          summary: null,
          location: p.location,
          year: null,
          hasPage: false,
          image: asImg(IMAGES.bathroom(l), 3 / 4),
          gallery: [asImg(IMAGES.living(l), 3 / 2), asImg(IMAGES.dining(l), 3 / 4)],
        }))}
      />
    ),
  },
  OnSiteBand: {
    frame: "page",
    render: (l) => {
      const x = s("OnSiteBand", l);
      return <OnSiteBand title={str(x.title)} text={str(x.text)} ctaLabel={str(x.ctaLabel)} image={asImg(IMAGES.living(l), 3 / 2)} />;
    },
  },
  ProcessSteps: {
    frame: "page",
    render: (l) => (
      <ProcessSteps
        steps={list<{ title: string; text: string; receive: string[] }>(s("ProcessSteps", l).steps).map((step, i) => ({
          ...step,
          _key: String(i),
          image: IMAGES.living(l),
        }))}
      />
    ),
  },
  ServicesBand: {
    frame: "page",
    render: (l) => (
      <ServicesBand title={str(s("ServicesBand", l).title)} items={list<{ title: string; text: string }>(s("ServicesGrid", l).items)} photos={{ 1: IMAGES.dining(l) }} />
    ),
  },
  VisitSteps: {
    frame: "page",
    render: (l) => {
      const x = s("VisitSteps", l);
      return (
        <VisitSteps
          title={str(x.title)}
          facts={list<{ label: string; value: string }>(x.facts)}
          steps={list<{ title: string; text: string }>(s("ServicesGrid", l).items)}
        />
      );
    },
  },
  WorkGrid: {
    frame: "page",
    render: (l) => (
      <WorkGrid
        title={str(s("WorkGrid", l).title)}
        images={[IMAGES.bathroom, IMAGES.dining, IMAGES.kitchen].map((image, i) => ({ _key: String(i), tall: i !== 1, image: asImg(image(l), 3 / 4) }))}
      />
    ),
  },
  BookingSplit: {
    frame: "page",
    render: (l) => (
      <NoSubmit>
        <BookingSplit title={str(s("BookingSplit", l).title)} text={str(s("BookingSplit", l).text)} image={asImg(IMAGES.living(l), 3 / 2)} email={CONTACT_EMAIL} />
      </NoSubmit>
    ),
  },
  LegalText: {
    frame: "page",
    render: (l) => {
      const x = s("LegalText", l);
      return (
        <LegalText
          title={str(x.title)}
          sections={[
            {
              _key: "a",
              title: str(x.section),
              anchor: null,
              body: [{ _key: "b", _type: "block", style: "normal", markDefs: [], children: [{ _key: "c", _type: "span", text: str(x.body), marks: [] }] }],
            },
          ]}
        />
      );
    },
  },
  GuidedHeadline: {
    frame: "page",
    render: (l) => <GuidedHeadline title={str(s("GuidedHeadline", l).title)} fig={str(s("GuidedHeadline", l).fig)} />,
  },
  StatementBehind: {
    frame: "page",
    render: (l) => (
      <StatementBehind id="statement" title={str(s("StatementBehind", l).title)} text={str(s("StatementBehind", l).text)} points={list<string>(s("StatementBehind", l).points)}>
        <div className="container-page">
          <div className="relative aspect-[1192/640] overflow-clip">
            <SketchImage image={IMAGES.dining(l)} sizes="100vw" />
          </div>
        </div>
      </StatementBehind>
    ),
  },
  TeamOverHeadline: {
    frame: "page",
    render: (l) => (
      <TeamOverHeadline
        id="team"
        title={str(s("TeamOverHeadline", l).title)}
        members={list<Omit<TeamMember, "_id" | "portrait">>(s("TeamOverHeadline", l).members).map((m, i) => ({ ...m, _id: String(i), portrait: null }))}
      />
    ),
  },
  TimelineStrip: {
    frame: "page",
    render: (l) => (
      <TimelineStrip title={str(s("TimelineStrip", l).title)} steps={list<{ title: string; text: string }>(s("TimelineStrip", l).steps)} />
    ),
  },
  QuotePhoto: {
    frame: "page",
    render: (l) => (
      <QuotePhoto quote={str(s("QuotePhoto", l).quote)} {...who(l)} image={IMAGES.dining(l)} fig={str(s("QuotePhoto", l).fig)} />
    ),
  },
  ServicesGrid: {
    frame: "page",
    render: (l) => (
      <div className="container-page py-space-4xl">
        <ServicesGrid items={list<{ title: string; text: string }>(s("ServicesGrid", l).items)} />
      </div>
    ),
  },
  ProjectHero: {
    frame: "page",
    render: (l) => {
      const x = s("ProjectHero", l);
      return <ProjectHero title={str(x.title)} location={str(x.location)} services={list<string>(x.services)} image={asImg(IMAGES.dining(l), 3 / 4)} />;
    },
  },
  ProjectStage: {
    frame: "page",
    render: (l) => {
      const x = s("ProjectStage", l);
      const images = [asImg(IMAGES.dining(l), 3 / 4), asImg(IMAGES.bathroom(l), 4 / 3), asImg(IMAGES.dining(l), 3 / 4)];
      return (
        <ProjectStage
          id="stage"
          number="01"
          name={str(x.name)}
          text={str(x.text)}
          deliverablesLabel={str(x.deliverablesLabel)}
          deliverables={list<string>(x.deliverables)}
          images={images}
          firstFig={1}
        />
      );
    },
  },
  QuoteCentred: { frame: "page", render: (l) => <QuoteCentred quote={str(s("QuoteCentred", l).quote)} {...who(l)} /> },
  NextProject: { frame: "page", render: (l) => <NextProject label={str(s("NextProject", l).label)} href={ROUTES.horeca} /> },
  FaqSplit: {
    frame: "page",
    render: (l) => <FaqSplit title={str(s("FaqSplit", l).title)} items={list<FaqItem>(s("Faq", l).items)} />,
  },
  TestimonialSlider: {
    frame: "page",
    render: (l) => {
      // Its own sample plus the other quote samples, so the arrows have somewhere to go.
      const quotes = [
        ...list<{ quote: string }>(s("TestimonialSlider", l).quotes).map((q) => q.quote),
        str(s("QuoteCentred", l).quote),
        str(s("QuotePhoto", l).quote),
      ].filter(Boolean);
      return <TestimonialSlider quotes={quotes.map((quote) => ({ quote, ...who(l) }))} />;
    },
  },
  Hero: {
    frame: "bare",
    render: (l) => {
      const x = s("Hero", l);
      return <Hero tagline={str(x.tagline)} ctaLabel={str(x.cta)} slides={FILL.slides(l, str(list<{ title: string }>(s("ProjectsOverlay", l).projects)[0]?.title))} />;
    },
  },
  CustomElements: {
    frame: "bare",
    render: (l) => <CustomElements title={str(s("CustomElements", l).title)} items={FILL.customElements(l)} />,
  },
  Categories: {
    frame: "bare",
    render: (l) => {
      const [res, horeca] = list<string>(s("Categories", l).categories);
      return (
        <Categories
          categories={[
            { slug: "residential", name: res ?? "", allHref: ROUTES.residential, projects: FILL.categoryProjects(l, "residential") },
            { slug: "horeca", name: horeca ?? "", allHref: ROUTES.horeca, projects: FILL.categoryProjects(l, "horeca") },
          ]}
        />
      );
    },
  },
  Process: {
    frame: "bare",
    render: (l) => (
      <Process
        title={FILL.processTitle[l]}
        paragraphs={FILL.processParagraphs[l]}
        cta={{ label: str(s("Process", l).cta), href: ROUTES.process }}
        image={IMAGES.living(l)}
      />
    ),
  },
  Testimonials: {
    frame: "bare",
    render: (l) => <Testimonials title={str(s("Testimonials", l).title)} items={FILL.testimonials(l)} />,
  },

  // --- Page chrome ----------------------------------------------------------
  SiteHeader: {
    frame: "bare",
    render: () => (
      <div className="relative min-h-[400px]">
        <SiteHeader />
      </div>
    ),
  },
  PageShell: {
    frame: "page",
    render: () => <div className="min-h-[600px]" />,
  },
  SectionBorder: {
    frame: "page",
    render: () => (
      <section className="relative min-h-[240px]">
        <SectionBorder />
      </section>
    ),
  },
  SectionGap: {
    frame: "bare",
    render: () => (
      <div className="relative">
        <SectionGap />
      </div>
    ),
  },
  Footer: { frame: "bare", render: (l) => <Footer content={FILL.footer(l, str(s("Footer", l).newsletter))} /> },
};
