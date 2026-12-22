import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import PageHero from "@/components/sections/PageHero";
import PhotoBand from "@/components/sections/PhotoBand";
import ProjectAccordion from "@/components/sections/ProjectAccordion";
import OnSiteBand from "@/components/sections/OnSiteBand";
import QuoteCentred from "@/components/sections/QuoteCentred";
import CtaConversation from "@/components/sections/CtaConversation";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { RESIDENTIAL_QUERY } from "@/sanity/lib/queries";
import type { ResidentialContent } from "@/sanity/lib/content-types";
import { ctaProps, getSettings, seoMetadata } from "@/sanity/lib/site";
import { quoteProps } from "@/components/sections/quote";

export async function generateMetadata({ params }: PageProps<"/[locale]/residential">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const [page, settings] = await Promise.all([getContent<ResidentialContent>(RESIDENTIAL_QUERY, locale), getSettings(locale)]);
  return seoMetadata("/residential", locale, page?.seo ?? null, { title: page?.hero?.title, description: page?.hero?.intro, defaults: settings?.seo });
}

/** Paper "Residential (from code)" with the project rows of Variant B. */
export default async function ResidentialPage({ params }: PageProps<"/[locale]/residential">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const mode = await getFetchMode();
  const [page, settings] = await Promise.all([getContent<ResidentialContent>(RESIDENTIAL_QUERY, locale, mode), getSettings(locale, mode)]);
  const hero = page?.hero;
  const onSite = page?.onSite;
  return (
    <PageShell>
      {/* 01 Title, with the intro and the booking link to its right */}
      <PageHero title={hero?.title} text={hero?.intro} ctaLabel={hero?.ctaLabel} />

      {/* 02 Photo, growing to full width */}
      <PhotoBand image={hero?.image} />

      {/* 03 Completed projects: rows that open into three photos on hover */}
      <ProjectAccordion
        id="projects"
        title={page?.projects?.title ?? ""}
        projects={(page?.projects?.items ?? []).filter(Boolean)}
      />

      {/* 04 Testimonial */}
      {page?.testimonial && <QuoteCentred {...quoteProps(page.testimonial)} />}

      {/* 05 On-site consultancy, full bleed */}
      {onSite && <OnSiteBand title={onSite.title} text={onSite.text} ctaLabel={onSite.ctaLabel} image={onSite.image} />}

      {/* 06 CTA */}
      <CtaConversation {...ctaProps(settings)} />
    </PageShell>
  );
}
