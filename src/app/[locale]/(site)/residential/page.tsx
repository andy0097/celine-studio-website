import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import Image from "next/image";
import PageShell from "@/components/layout/PageShell";
import ProjectAccordion from "@/components/sections/ProjectAccordion";
import QuoteCentred from "@/components/sections/QuoteCentred";
import CtaConversation from "@/components/sections/CtaConversation";
import { TextLink } from "@/components/ui/links";
import { ROUTES } from "@/i18n/links";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { RESIDENTIAL_QUERY } from "@/sanity/lib/queries";
import type { ResidentialContent } from "@/sanity/lib/content-types";
import { objectPosition } from "@/sanity/lib/image";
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
      {/* 01 Hero: title, with the intro and the booking link to its right */}
      <section className="container-page flex flex-wrap items-end justify-between gap-x-space-2xl gap-y-space-xl pt-[calc(var(--header-h)+var(--spacing-space-4xl)+var(--spacing-space-xl))] pb-space-xl">
        <h1 data-page-intro data-intro-lines className="type-display">
          {hero?.title}
        </h1>
        {(hero?.intro || hero?.ctaLabel) && (
          <div data-page-intro data-intro-item className="flex max-w-[18rem] flex-col items-start gap-space-xl pb-space-xs lg:mr-space-2xl">
            {hero?.intro && <p className="type-link-list max-w-[15rem] tracking-[0.14em]">{hero.intro}</p>}
            {hero?.ctaLabel && <TextLink href={ROUTES.book}>{hero.ctaLabel}</TextLink>}
          </div>
        )}
      </section>

      {/* 02 Hero image, full bleed */}
      <section aria-label={hero?.image?.alt ?? undefined}>
        <div data-wipe className="relative aspect-[1440/523] min-h-[320px] w-full overflow-clip">
          <div data-parallax className="absolute inset-0">
            {hero?.image?.src && (
              <Image src={hero.image.src} alt={hero.image.alt ?? ""} fill sizes="100vw" className="object-cover" style={{ objectPosition: objectPosition(hero.image) }} />
            )}
          </div>
        </div>
      </section>

      {/* 03 Completed projects: rows that open into three photos on hover */}
      <ProjectAccordion
        id="projects"
        title={page?.projects?.title ?? ""}
        projects={(page?.projects?.items ?? []).filter(Boolean)}
      />

      {/* 04 Testimonial */}
      {page?.testimonial && <QuoteCentred {...quoteProps(page.testimonial)} />}

      {/* 05 On-site consultancy, full bleed */}
      <section
        data-tone="dark"
        aria-labelledby="onsite-title"
        className="relative flex min-h-[640px] items-end overflow-clip py-space-4xl text-surface lg:h-[820px]"
      >
        <div data-parallax className="absolute inset-0">
          {onSite?.image?.src && (
            <Image src={onSite.image.src} alt={onSite.image.alt ?? ""} fill sizes="100vw" className="object-cover" style={{ objectPosition: objectPosition(onSite.image) }} />
          )}
        </div>
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,#1916189e_0%,#1916184d_55%,#19161861_100%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 [--guide-color:var(--color-line-on-dark)]">
          <span data-line-y className="guide-v absolute top-0 bottom-0 left-[var(--page-guide)] origin-top" />
          <span data-line-y className="guide-v absolute top-0 bottom-0 right-[var(--page-guide)] origin-top" />
        </div>
        <div className="container-page relative grid-12 items-end gap-y-space-2xl">
          <h2 id="onsite-title" data-lines className="type-display col-span-12 lg:col-span-9 lg:leading-[0.872]">
            {onSite?.title}
          </h2>
          <div data-stagger className="col-span-12 flex max-w-[320px] flex-col gap-space-lg text-on-dark lg:col-span-3 lg:col-start-10">
            <p className="type-body">{onSite?.text}</p>
            <TextLink href={ROUTES.onSite}>{onSite?.ctaLabel}</TextLink>
          </div>
        </div>
      </section>

      {/* 06 CTA */}
      <CtaConversation {...ctaProps(settings)} />
    </PageShell>
  );
}
