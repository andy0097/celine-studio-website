import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import Section from "@/components/layout/Section";
import JsonLd from "@/components/elements/JsonLd";
import SectionBorder from "@/components/layout/SectionBorder";
import PageHero from "@/components/sections/PageHero";
import PhotoBand from "@/components/sections/PhotoBand";
import CtaConversation from "@/components/sections/CtaConversation";
import StatementBehind from "@/components/sections/StatementBehind";
import TeamOverHeadline from "@/components/sections/TeamOverHeadline";
import WorkGrid from "@/components/sections/WorkGrid";
import ActionLink from "@/components/elements/ActionLink";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { schemaMarkup } from "@/sanity/lib/schemaMarkup";
import { STUDIO_QUERY } from "@/sanity/lib/queries";
import type { StudioContent } from "@/sanity/lib/content-types";
import { ctaProps, getSettings, pageSeo } from "@/sanity/lib/site";

export const generateMetadata = pageSeo("/studio", STUDIO_QUERY);

/** Paper "Studio — A Editorial". */
export default async function StudioPage({ params }: PageProps<"/[locale]/studio">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const mode = await getFetchMode();
  const [page, settings] = await Promise.all([getContent<StudioContent>(STUDIO_QUERY, locale, mode), getSettings(locale, mode)]);
  const { hero, philosophy, work, team } = page ?? {};
  const showsWork = work?.visible !== false;
  const workGrid = (
    <Section data={work}>
      {/* FIG. 01 is the photo at the top */}
      <WorkGrid title={work?.headline ?? ""} images={work?.images ?? []} firstFig={2} />
    </Section>
  );
  const workLink = (
    <div className="container-page flex justify-end pt-space-xl pb-space-5xl">
      <div data-fade>
        <ActionLink button={work?.button} />
      </div>
    </div>
  );
  return (
    <PageShell>
      <JsonLd data={schemaMarkup({ href: "/studio", locale, title: hero?.headline, seo: page?.seo ?? null, settings })} />

      <Section data={hero}>
        {/* 01 Title, with the intro to its right (as on Residential) */}
        <PageHero title={hero?.headline} text={hero?.subheadline} />

        {/* 02 Photo, growing to full width */}
        <div className="pb-space-5xl">
          <PhotoBand dark={hero?.background !== "dark"} image={hero?.image} ratio="aspect-square sm:aspect-[1192/640]" aside={hero?.since} />
        </div>
      </Section>

      {/* 03 Philosophy, with 04 Our work scrolling up over it. Hiding one leaves the other on its own. */}
      <Section data={philosophy}>
        <StatementBehind
          id="philosophy"
          title={philosophy?.headline ?? ""}
          text={philosophy?.subheadline}
          points={philosophy?.principles ?? []}
          border={<SectionBorder />}
        >
          {showsWork && workGrid}
        </StatementBehind>
        {showsWork && workLink}
      </Section>
      {showsWork && philosophy?.visible === false && (
        <div className="relative pt-space-5xl">
          <SectionBorder />
          {workGrid}
          {workLink}
        </div>
      )}

      {/* 05 Team, as the home page's Testimonials */}
      <Section data={team}>
        <TeamOverHeadline id="team" title={team?.headline ?? ""} text={team?.subheadline} button={team?.button} members={team?.items ?? []}>
          <SectionBorder />
        </TeamOverHeadline>
      </Section>

      {/* 06 CTA (as on Residential) */}
      <Section data={page?.cta}>
        <CtaConversation {...ctaProps(page?.cta, settings)} />
      </Section>
    </PageShell>
  );
}
