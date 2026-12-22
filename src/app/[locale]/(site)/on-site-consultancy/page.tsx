import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import Image from "next/image";
import PageShell from "@/components/layout/PageShell";
import SectionBorder from "@/components/layout/SectionBorder";
import PageHero from "@/components/sections/PageHero";
import ServicesGrid from "@/components/sections/ServicesGrid";
import FaqSplit from "@/components/sections/FaqSplit";
import CtaConversation from "@/components/sections/CtaConversation";
import { Caption } from "@/components/ui/labels";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { ON_SITE_QUERY } from "@/sanity/lib/queries";
import type { OnSiteContent } from "@/sanity/lib/content-types";
import { objectPosition } from "@/sanity/lib/image";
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
            {hero?.image?.src && (
              <Image
                src={hero.image.src}
                alt={hero.image.alt ?? ""}
                fill
                priority
                sizes="(min-width: 1024px) 500px, 100vw"
                className="object-cover"
                style={{ objectPosition: objectPosition(hero.image) }}
              />
            )}
          </div>
          <Caption data-page-intro data-intro-item number={1} text={hero?.image?.caption} />
        </figure>
      </PageHero>

      {/* 02 How a visit works */}
      <section aria-labelledby="visit-title" className="relative pt-[calc(var(--section-border-offset)+var(--spacing-space-4xl))] pb-space-5xl">
        <SectionBorder />
        <div className="container-page flex flex-col gap-[56px]">
          <div className="flex flex-wrap items-end justify-between gap-space-xl">
            <h2 id="visit-title" data-lines className="type-heading">{page?.visit?.title}</h2>
            <dl data-stagger className="flex gap-space-2xl pb-space-xs">
              {facts.map((f) => (
                <div key={f.label} className="flex flex-col gap-[6px]">
                  <dt className="type-label text-ink-muted">{f.label}</dt>
                  <dd className="type-link-list">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <ServicesGrid items={page?.visit?.steps ?? []} />
        </div>
      </section>

      {/* 03 FAQ */}
      <FaqSplit title={page?.faq?.title ?? ""} items={(page?.faq?.items ?? []).filter(Boolean)} />

      {/* 04 CTA (as on Residential) */}
      <CtaConversation {...ctaProps(settings)} />
    </PageShell>
  );
}
