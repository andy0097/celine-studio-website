import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import Section from "@/components/layout/Section";
import JsonLd from "@/components/elements/JsonLd";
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
import { schemaMarkup } from "@/sanity/lib/schemaMarkup";
import { HORECA_QUERY } from "@/sanity/lib/queries";
import type { HorecaContent } from "@/sanity/lib/content-types";
import { toImage } from "@/sanity/lib/image";
import { ctaProps, getSettings, pageSeo } from "@/sanity/lib/site";

export const generateMetadata = pageSeo("/horeca", HORECA_QUERY);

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
  const projects = (page?.projects?.items ?? []).map((project) => ({
    key: project._id,
    image: project.tallPhoto?.src ? project.tallPhoto : project.cover,
    project,
  }));
  const quote = page?.testimonial?.item;
  const quoteImage = toImage(quote?.image);
  return (
    <PageShell>
      <JsonLd data={schemaMarkup({ href: "/horeca", locale, title: hero?.headline, seo: page?.seo ?? null, settings })} />

      <Section data={hero}>
        {/* 01 Title, with the intro and the button to its right */}
        <PageHero title={hero?.headline} text={hero?.subheadline} button={hero?.button} />

        {/* 02 Photo, growing to full width (a video later); bright, so the menu stays black */}
        <PhotoBand dark={false} image={hero?.image} />
      </Section>

      {/* 03 Projects: full-height photo left, rows right */}
      <Section data={page?.projects}>
        <ProjectShowcase title={page?.projects?.headline || t("projects")} projects={projects} fig={2} />
      </Section>

      {/* 04 Numbers */}
      {page?.numbers?.headline && (
        <Section data={page.numbers}>
          <GuidedHeadline title={page.numbers.headline} text={page.numbers.subheadline} fig="FIG. 03" />
        </Section>
      )}

      {/* 05 From concept to opening */}
      {page?.timeline?.headline && (
        <Section data={page.timeline}>
          <TimelineStrip title={page.timeline.headline} text={page.timeline.subheadline} button={page.timeline.button} steps={page.timeline.steps ?? []} />
        </Section>
      )}

      {/* 06 Testimonial, beside the client's photo when there is one */}
      {quote && (
        <Section data={page?.testimonial}>
          {quoteImage ? (
            <QuotePhoto {...quoteProps(quote)} image={quoteImage} side={page?.testimonial?.imageSide ?? undefined} fig="FIG. 04" />
          ) : (
            <QuoteCentred {...quoteProps(quote)} />
          )}
        </Section>
      )}

      {/* 07 CTA */}
      <Section data={page?.cta}>
        <CtaConversation {...ctaProps(page?.cta, settings)} />
      </Section>
    </PageShell>
  );
}
