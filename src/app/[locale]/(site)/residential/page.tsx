import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import Section from "@/components/layout/Section";
import JsonLd from "@/components/elements/JsonLd";
import PageHero from "@/components/sections/PageHero";
import PhotoBand from "@/components/sections/PhotoBand";
import ProjectAccordion from "@/components/sections/ProjectAccordion";
import OnSiteBand from "@/components/sections/OnSiteBand";
import QuoteCentred from "@/components/sections/QuoteCentred";
import CtaConversation from "@/components/sections/CtaConversation";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { schemaMarkup } from "@/sanity/lib/schemaMarkup";
import { RESIDENTIAL_QUERY } from "@/sanity/lib/queries";
import type { ResidentialContent } from "@/sanity/lib/content-types";
import { ctaProps, getSettings, pageSeo, shown } from "@/sanity/lib/site";
import { quoteProps } from "@/components/sections/quote";

export const generateMetadata = pageSeo("/residential", RESIDENTIAL_QUERY);

/** Paper "Residential (from code)" with the project rows of Variant B. */
export default async function ResidentialPage({ params }: PageProps<"/[locale]/residential">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const mode = await getFetchMode();
  const [page, settings] = await Promise.all([getContent<ResidentialContent>(RESIDENTIAL_QUERY, locale, mode), getSettings(locale, mode)]);
  const hero = page?.hero;
  const onSite = page?.onSite;
  const quote = page?.testimonial?.item;
  return (
    <PageShell>
      <JsonLd data={schemaMarkup({ href: "/residential", locale, title: hero?.headline, seo: page?.seo ?? null, settings })} />

      <Section data={hero}>
        {/* 01 Title, with the intro and the button to its right */}
        <PageHero title={hero?.headline} text={hero?.subheadline} button={hero?.button} />

        {/* 02 Photo, growing to full width */}
        <PhotoBand dark={hero?.background !== "dark"} image={hero?.image} />
      </Section>

      {/* 03 Completed projects: rows that open into three photos on hover */}
      <Section data={page?.projects}>
        <ProjectAccordion id="projects" title={page?.projects?.headline ?? ""} projects={shown(page?.projects)} />
      </Section>

      {/* 04 Testimonial */}
      {quote && (
        <Section data={page?.testimonial}>
          <QuoteCentred {...quoteProps(quote)} />
        </Section>
      )}

      {/* 05 On-site consultancy, full bleed */}
      {onSite && (
        <Section data={onSite}>
          <OnSiteBand title={onSite.headline ?? ""} text={onSite.subheadline} button={onSite.button} image={onSite.image} />
        </Section>
      )}

      {/* 06 CTA */}
      <Section data={page?.cta}>
        <CtaConversation {...ctaProps(page?.cta, settings)} />
      </Section>
    </PageShell>
  );
}
