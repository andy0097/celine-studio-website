import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import Section from "@/components/layout/Section";
import JsonLd from "@/components/elements/JsonLd";
import PageHero from "@/components/sections/PageHero";
import VisitSteps from "@/components/sections/VisitSteps";
import FaqSplit from "@/components/sections/FaqSplit";
import CtaConversation from "@/components/sections/CtaConversation";
import Photo from "@/components/elements/Photo";
import { Caption } from "@/components/elements/labels";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { schemaMarkup } from "@/sanity/lib/schemaMarkup";
import { ON_SITE_QUERY } from "@/sanity/lib/queries";
import type { OnSiteContent } from "@/sanity/lib/content-types";
import { ctaProps, getSettings, pageSeo, shown } from "@/sanity/lib/site";

export const generateMetadata = pageSeo("/on-site-consultancy", ON_SITE_QUERY);

/** Paper "On-Site Consultancy — A Editorial". */
export default async function OnSitePage({ params }: PageProps<"/[locale]/on-site-consultancy">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const mode = await getFetchMode();
  const [page, settings, t] = await Promise.all([
    getContent<OnSiteContent>(ON_SITE_QUERY, locale, mode),
    getSettings(locale, mode),
    getTranslations("OnSite"),
  ]);
  const hero = page?.hero;
  const questions = page?.faq?.visible === false ? [] : shown(page?.faq);
  const facts = [
    { label: t("duration"), value: page?.visit?.duration },
    { label: t("fee"), value: page?.visit?.fee },
  ].filter((f) => f.value);
  return (
    <PageShell>
      <JsonLd data={schemaMarkup({ href: "/on-site-consultancy", locale, title: hero?.headline, seo: page?.seo ?? null, settings, questions })} />

      {/* 01 Title, with the intro, the button and a photo to its right */}
      <Section data={hero}>
        <PageHero long title={hero?.headline} text={hero?.subheadline} button={hero?.button} className="pb-space-5xl">
          <figure className="flex flex-col gap-[var(--caption-gap)]">
            <div data-page-intro data-intro-media className="relative aspect-[396/520] max-w-[600px] overflow-clip">
              <Photo image={hero?.image} priority sizes="(min-width: 1024px) 500px, 100vw" />
            </div>
            <Caption data-page-intro data-intro-item number={1} text={hero?.image?.caption} />
          </figure>
        </PageHero>
      </Section>

      {/* 02 How a visit works */}
      <Section data={page?.visit}>
        <VisitSteps
          title={page?.visit?.headline ?? ""}
          text={page?.visit?.subheadline}
          button={page?.visit?.button}
          steps={page?.visit?.steps ?? []}
          facts={facts}
        />
      </Section>

      {/* 03 FAQ */}
      <Section data={page?.faq}>
        <FaqSplit title={page?.faq?.headline ?? ""} text={page?.faq?.subheadline} button={page?.faq?.button} items={questions} />
      </Section>

      {/* 04 CTA (as on Residential) */}
      <Section data={page?.cta}>
        <CtaConversation {...ctaProps(page?.cta, settings)} />
      </Section>
    </PageShell>
  );
}
