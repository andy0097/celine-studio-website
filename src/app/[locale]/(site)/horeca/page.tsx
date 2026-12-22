import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import PageHero from "@/components/sections/PageHero";
import PhotoBand from "@/components/sections/PhotoBand";
import ProjectShowcase from "@/components/sections/ProjectShowcase";
import GuidedHeadline from "@/components/sections/GuidedHeadline";
import TimelineStrip from "@/components/sections/TimelineStrip";
import QuotePhoto from "@/components/sections/QuotePhoto";
import QuoteCentred from "@/components/sections/QuoteCentred";
import CtaConversation from "@/components/sections/CtaConversation";
import { quoteProps } from "@/components/sections/quote";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { HORECA_QUERY } from "@/sanity/lib/queries";
import type { HorecaContent } from "@/sanity/lib/content-types";
import { toImage } from "@/sanity/lib/image";
import { ctaProps, getSettings, seoMetadata } from "@/sanity/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/horeca">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const [page, settings] = await Promise.all([getContent<HorecaContent>(HORECA_QUERY, locale), getSettings(locale)]);
  return seoMetadata("/horeca", locale, page?.seo ?? null, { title: page?.hero?.title, description: page?.hero?.intro, defaults: settings?.seo });
}

/** Paper "HORECA — image left, project rows right". */
export default async function HorecaPage({ params }: PageProps<"/[locale]/horeca">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const mode = await getFetchMode();
  const [page, settings, t] = await Promise.all([
    getContent<HorecaContent>(HORECA_QUERY, locale, mode),
    getSettings(locale, mode),
    getTranslations({ locale, namespace: "Common" }),
  ]);
  const hero = page?.hero;
  const projects = (page?.projects ?? []).map(({ _key, image, project }) => ({ key: _key, image: image?.src ? image : project.image, project }));
  const quote = page?.testimonial;
  const quoteImage = toImage(quote?.image);
  // The page's own closing invitation; anything left empty comes from Site settings
  const cta = ctaProps(settings);
  return (
    <PageShell>
      {/* 01 Title, with the intro and the booking link to its right */}
      <PageHero title={hero?.title} text={hero?.intro} ctaLabel={hero?.ctaLabel} />

      {/* 02 Photo, growing to full width (a video later); bright, so the menu stays black */}
      <PhotoBand dark={false} image={hero?.image} />

      {/* 03 Projects: full-height photo left, rows right */}
      <ProjectShowcase title={t("projects")} projects={projects} />

      {/* 04 Numbers */}
      {page?.numbers?.title && <GuidedHeadline title={page.numbers.title} fig="FIG. 02" />}

      {/* 05 From concept to opening */}
      {page?.timeline?.title && <TimelineStrip title={page.timeline.title} steps={page.timeline.steps ?? []} />}

      {/* 06 Testimonial, beside the client's photo when there is one */}
      {quote && (quoteImage ? <QuotePhoto {...quoteProps(quote)} image={quoteImage} fig="FIG. 03" /> : <QuoteCentred {...quoteProps(quote)} />)}

      {/* 07 CTA */}
      <CtaConversation title={page?.cta?.title || cta.title} cta={page?.cta?.buttonLabel || cta.cta} />
    </PageShell>
  );
}
