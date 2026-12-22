import type { ComponentProps } from "react";
import PageGuides from "@/components/elements/PageGuides";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { caseLink, ROUTES } from "@/i18n/links";
import Hero, { type HeroSlide } from "@/components/sections/Hero";
import CustomElements from "@/components/sections/CustomElements";
import Categories, { type Category } from "@/components/sections/Categories";
import Process from "@/components/sections/Process";
import Testimonials from "@/components/sections/Testimonials";
import CtaConversation from "@/components/sections/CtaConversation";
import JsonLd from "@/components/elements/JsonLd";
import HeaderAfterHero from "@/components/motion/HeaderAfterHero";
import PageMotion from "@/components/motion/PageMotion";
import Footer from "@/components/layout/Footer";
import Section from "@/components/layout/Section";
import SectionGap from "@/components/layout/SectionGap";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { schemaMarkup } from "@/sanity/lib/schemaMarkup";
import { HOME_QUERY } from "@/sanity/lib/queries";
import type { CaseStudyCard, HomeContent } from "@/sanity/lib/content-types";
import { NO_IMAGE, toImage } from "@/sanity/lib/image";
import { cardHref, ctaProps, footerContent, getSettings, pageSeo, shown } from "@/sanity/lib/site";

export const generateMetadata = pageSeo("/", HOME_QUERY);

export default async function Home({ params }: PageProps<"/[locale]">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const mode = await getFetchMode();
  const [page, settings, t] = await Promise.all([
    getContent<HomeContent>(HOME_QUERY, locale, mode),
    getSettings(locale, mode),
    getTranslations("Common"),
  ]);

  const slides: HeroSlide[] = (page?.hero?.slides ?? []).map((s, i) => ({
    key: s._key,
    number: String(i + 1).padStart(2, "0"),
    title: s.title,
    location: s.location ?? "",
    photo: toImage(s.image) ?? NO_IMAGE,
    panel: s.panel?.src ?? s.image?.sketch ?? null,
    href: caseLink(s.project),
  }));

  const cards = (list: CaseStudyCard[] | null | undefined) =>
    (list ?? []).map((c) => ({
      key: c._id,
      title: c.title,
      href: cardHref(c),
      image: toImage(c.cover),
    }));
  const categories: Category[] = [
    { slug: "residential", name: t("residential"), allHref: ROUTES.residential, projects: cards(page?.projects?.residential) },
    { slug: "horeca", name: t("horeca"), allHref: ROUTES.horeca, projects: cards(page?.projects?.horeca) },
  ];

  const { hero, customElements, projects, process, testimonials, cta } = page ?? {};

  return (
    <>
      <JsonLd data={schemaMarkup({ href: "/", locale, title: hero?.headline, seo: page?.seo ?? null, settings })} />
      <main>
        <Section data={hero}>
          <Hero tagline={hero?.headline ?? ""} button={hero?.button} slides={slides} />
        </Section>
        <HeaderAfterHero />
        <HomeSection data={customElements}>
          <CustomElements
            title={customElements?.headline ?? ""}
            text={customElements?.subheadline}
            button={customElements?.button}
            items={(customElements?.items ?? []).map((item) => ({
              key: item._key,
              title: item.title,
              image: toImage(item.image) ?? NO_IMAGE,
            }))}
          />
        </HomeSection>
        <HomeSection data={projects}>
          <Categories categories={categories} />
        </HomeSection>
        <HomeSection data={process}>
          <Process
            title={process?.headline ?? ""}
            paragraphs={process?.paragraphs ?? []}
            button={process?.button}
            image={toImage(process?.image)}
          />
        </HomeSection>
        <HomeSection data={testimonials}>
          <Testimonials
            title={testimonials?.headline ?? ""}
            text={testimonials?.subheadline}
            button={testimonials?.button}
            items={shown(testimonials).map((q) => ({
              key: q._id,
              project: q.project ?? "",
              quote: q.quote,
              client: { name: q.name, initials: q.initials },
              image: toImage(q.image),
            }))}
          />
        </HomeSection>
        <SectionGap />
        {/* The closing invitation, with the page guides and motion PageShell gives it elsewhere */}
        <div data-page className="relative bg-surface">
          <PageGuides />
          <Section data={cta}>
            <CtaConversation {...ctaProps(cta, settings)} />
          </Section>
          <PageMotion />
        </div>
      </main>
      <Footer content={await footerContent(settings)} />
    </>
  );
}

/** A section with the breathing room above it; hiding the section takes both away. */
function HomeSection({ data, children }: ComponentProps<typeof Section>) {
  if (data?.visible === false) return null;
  return (
    <>
      <SectionGap />
      <Section data={data}>{children}</Section>
    </>
  );
}
