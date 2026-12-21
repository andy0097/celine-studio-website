import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import Image from "next/image";
import PageShell from "@/components/layout/PageShell";
import ProjectShowcase from "@/components/sections/ProjectShowcase";
import GuidedHeadline from "@/components/sections/GuidedHeadline";
import TimelineStrip from "@/components/sections/TimelineStrip";
import QuotePhoto from "@/components/sections/QuotePhoto";
import QuoteCentred from "@/components/sections/QuoteCentred";
import CtaConversation from "@/components/sections/CtaConversation";
import { quoteProps } from "@/components/sections/quote";
import { TextLink } from "@/components/ui/links";
import { ROUTES } from "@/i18n/links";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { HORECA_QUERY } from "@/sanity/lib/queries";
import type { HorecaContent } from "@/sanity/lib/content-types";
import { objectPosition, toImage } from "@/sanity/lib/image";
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
      {/* 01 Hero: title, with the intro and the booking link to its right (as on Residential) */}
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

      {/* 02 Hero image, full bleed (a video later) */}
      <section aria-label={hero?.image?.alt ?? undefined}>
        <div data-wipe className="relative aspect-[1440/523] min-h-[320px] w-full overflow-clip">
          <div data-parallax className="absolute inset-0">
            {hero?.image?.src && (
              <Image src={hero.image.src} alt={hero.image.alt ?? ""} fill sizes="100vw" className="object-cover" style={{ objectPosition: objectPosition(hero.image) }} />
            )}
          </div>
        </div>
      </section>

      {/* 03 Projects: full-height photo left, rows right */}
      <ProjectShowcase title={t("projects")} projects={projects} />

      {/* 04 Numbers */}
      {page?.numbers?.title && <GuidedHeadline title={page.numbers.title} fig="FIG. 02" />}

      {/* 05 From concept to opening */}
      {page?.timeline?.title && <TimelineStrip title={page.timeline.title} steps={page.timeline.steps ?? []} />}

      {/* 06 Testimonial, beside the client's photo when there is one */}
      {quote && (quoteImage ? <QuotePhoto {...quoteProps(quote)} image={quoteImage} fig="FIG. 03" /> : <QuoteCentred {...quoteProps(quote)} />)}

      {/* 07 CTA */}
      <CtaConversation title={page?.cta?.title || cta.title} fig={page?.cta?.fig || cta.fig} cta={page?.cta?.buttonLabel || cta.cta} />
    </PageShell>
  );
}
