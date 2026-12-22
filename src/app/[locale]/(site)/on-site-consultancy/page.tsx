import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import PageHero from "@/components/sections/PageHero";
import VisitSteps from "@/components/sections/VisitSteps";
import FaqSplit from "@/components/sections/FaqSplit";
import CtaConversation from "@/components/sections/CtaConversation";
import Photo from "@/components/elements/Photo";
import { Caption } from "@/components/elements/labels";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { ON_SITE_QUERY } from "@/sanity/lib/queries";
import type { OnSiteContent } from "@/sanity/lib/content-types";
import { ctaProps, getSettings, seoMetadata } from "@/sanity/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/on-site-consultancy">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const [page, settings] = await Promise.all([getContent<OnSiteContent>(ON_SITE_QUERY, locale), getSettings(locale)]);
  return seoMetadata("/on-site-consultancy", locale, page?.seo ?? null, { title: page?.hero?.title, description: page?.hero?.intro, defaults: settings?.seo });
}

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
  // Duration and fee are kept in Site settings (also used by the booking page)
  const facts = [
    { label: t("duration"), value: settings?.onSite?.duration },
    { label: t("fee"), value: settings?.onSite?.fee },
  ].filter((f) => f.value);
  return (
    <PageShell>
      {/* 01 Title, with the intro, the booking link and a photo to its right */}
      <PageHero long title={hero?.title} text={hero?.intro} ctaLabel={hero?.ctaLabel} className="pb-space-5xl">
        <figure className="flex flex-col gap-[var(--caption-gap)]">
          <div data-page-intro data-intro-media className="relative aspect-[396/520] max-w-[600px] overflow-clip">
            <Photo image={hero?.image} priority sizes="(min-width: 1024px) 500px, 100vw" />
          </div>
          <Caption data-page-intro data-intro-item number={1} text={hero?.image?.caption} />
        </figure>
      </PageHero>

      {/* 02 How a visit works */}
      <VisitSteps title={page?.visit?.title ?? ""} steps={page?.visit?.steps ?? []} facts={facts} />

      {/* 03 FAQ */}
      <FaqSplit title={page?.faq?.title ?? ""} items={(page?.faq?.items ?? []).filter(Boolean)} />

      {/* 04 CTA (as on Residential) */}
      <CtaConversation {...ctaProps(settings)} />
    </PageShell>
  );
}
