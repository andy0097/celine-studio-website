import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import SectionBorder from "@/components/layout/SectionBorder";
import PageHero from "@/components/sections/PageHero";
import PhotoBand from "@/components/sections/PhotoBand";
import CtaConversation from "@/components/sections/CtaConversation";
import StatementBehind from "@/components/sections/StatementBehind";
import TeamOverHeadline from "@/components/sections/TeamOverHeadline";
import WorkGrid from "@/components/sections/WorkGrid";
import { TextLink } from "@/components/elements/links";
import { ROUTES } from "@/i18n/links";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { STUDIO_QUERY } from "@/sanity/lib/queries";
import type { StudioContent } from "@/sanity/lib/content-types";
import { ctaProps, getSettings, seoMetadata } from "@/sanity/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/studio">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const [page, settings] = await Promise.all([getContent<StudioContent>(STUDIO_QUERY, locale), getSettings(locale)]);
  return seoMetadata("/studio", locale, page?.seo ?? null, { title: page?.hero?.title, description: page?.hero?.intro, defaults: settings?.seo });
}

/** Paper "Studio — A Editorial". */
export default async function StudioPage({ params }: PageProps<"/[locale]/studio">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const mode = await getFetchMode();
  const [page, settings] = await Promise.all([getContent<StudioContent>(STUDIO_QUERY, locale, mode), getSettings(locale, mode)]);
  const { hero, philosophy, work, team } = page ?? {};
  return (
    <PageShell>
      {/* 01 Title, with the intro to its right (as on Residential) */}
      <PageHero title={hero?.title} text={hero?.intro} />

      {/* 02 Photo, growing to full width */}
      <div className="pb-space-5xl">
        <PhotoBand image={hero?.image} ratio="aspect-square sm:aspect-[1192/640]" aside={hero?.since} />
      </div>

      {/* 03 Philosophy, with 04 Our work scrolling up over it */}
      <StatementBehind
        id="philosophy"
        title={philosophy?.title ?? ""}
        text={philosophy?.intro}
        points={(philosophy?.principles ?? []).map((p) => p.title)}
        border={<SectionBorder />}
      >
        {/* FIG. 01 is the photo at the top */}
        <WorkGrid title={work?.title ?? ""} images={work?.images ?? []} firstFig={2} />
      </StatementBehind>
      <div className="container-page flex justify-end pt-space-xl pb-space-5xl">
        <div data-fade>
          <TextLink href={ROUTES.residential}>{work?.ctaLabel}</TextLink>
        </div>
      </div>

      {/* 05 Team, as the home page's Testimonials */}
      <TeamOverHeadline id="team" title={team?.title ?? ""} members={(team?.members ?? []).filter(Boolean)}>
        <SectionBorder />
      </TeamOverHeadline>

      {/* 06 CTA (as on Residential) */}
      <CtaConversation {...ctaProps(settings)} />
    </PageShell>
  );
}
