import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import Image from "next/image";
import PageShell from "@/components/layout/PageShell";
import SectionBorder from "@/components/layout/SectionBorder";
import CtaConversation from "@/components/sections/CtaConversation";
import StatementBehind from "@/components/sections/StatementBehind";
import TeamOverHeadline from "@/components/sections/TeamOverHeadline";
import SketchImage from "@/components/ui/SketchImage";
import { TextLink } from "@/components/ui/links";
import { ROUTES } from "@/i18n/links";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { STUDIO_QUERY } from "@/sanity/lib/queries";
import type { StudioContent } from "@/sanity/lib/content-types";
import { NO_IMAGE, objectPosition, toImage } from "@/sanity/lib/image";
import { ctaProps, getSettings, seoMetadata } from "@/sanity/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/studio">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const [page, settings] = await Promise.all([getContent<StudioContent>(STUDIO_QUERY, locale), getSettings(locale)]);
  return seoMetadata("/studio", locale, page?.seo ?? null, { title: page?.hero?.title, description: page?.hero?.intro, defaults: settings?.seo });
}

/* Work grid: each column starts a little lower than the last one. */
const COLUMN_OFFSET = ["", "sm:pt-[80px]", "sm:pt-space-lg"];

/** Splits the images, in order, into three columns. */
function columns<T>(items: T[]): T[][] {
  const size = Math.ceil(items.length / 3);
  return size ? [0, 1, 2].map((c) => items.slice(c * size, (c + 1) * size)) : [];
}

/** Paper "Studio — A Editorial". */
export default async function StudioPage({ params }: PageProps<"/[locale]/studio">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const mode = await getFetchMode();
  const [page, settings] = await Promise.all([getContent<StudioContent>(STUDIO_QUERY, locale, mode), getSettings(locale, mode)]);
  const { hero, philosophy, work, team } = page ?? {};
  const workColumns = columns(
    (work?.images ?? []).map((w) => ({ key: w._key, tall: !!w.tall, image: toImage(w.image) ?? NO_IMAGE })),
  );
  return (
    <PageShell>
      {/* 01 Hero, centred */}
      <section className="container-page flex flex-col items-center gap-space-xl pt-[calc(var(--header-h)+var(--spacing-space-5xl))] pb-space-4xl text-center">
        <h1 data-page-intro data-intro-lines className="type-display max-w-[1192px] text-[length:clamp(56px,9.72vw,140px)]">
          {hero?.title}
        </h1>
        <p data-page-intro data-intro-item className="type-body max-w-[520px]">
          {hero?.intro}
        </p>
      </section>

      {/* 02 Image: starts at the content width and grows to the full screen
          width on scroll. Laid out full width; it grows upwards, into the
          space above, so nothing below moves (hence the smaller gap). */}
      <section aria-label={hero?.image?.alt ?? undefined} className="-mt-space-2xl pb-space-5xl">
        <figure className="flex flex-col gap-space-md">
          <div>
            <div data-grow className="origin-bottom">
              <div data-page-intro data-intro-media className="relative aspect-square overflow-clip sm:aspect-[1192/640]">
                <div data-parallax className="absolute inset-0">
                  {hero?.image?.src && (
                    <Image
                      src={hero.image.src}
                      alt={hero.image.alt ?? ""}
                      fill
                      priority
                      sizes="100vw"
                      className="object-cover"
                      style={{ objectPosition: objectPosition(hero.image) }}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
          <figcaption data-page-intro data-intro-item className="container-page flex flex-wrap justify-between gap-space-md">
            <span className="type-label">{hero?.image?.caption}</span>
            <span className="type-label text-ink-muted">{hero?.since}</span>
          </figcaption>
        </figure>
      </section>

      {/* 03 Philosophy, with 04 Our work scrolling up over it */}
      <StatementBehind
        id="philosophy"
        title={philosophy?.title ?? ""}
        text={philosophy?.intro}
        points={(philosophy?.principles ?? []).map((p) => p.title)}
        border={<SectionBorder />}
      >
        <section aria-labelledby="work-title" className="container-page">
          <h2 id="work-title" className="sr-only">{work?.title}</h2>
          <div className="grid grid-cols-1 items-start gap-space-lg sm:grid-cols-3">
            {workColumns.map((column, c) => (
              <div key={c} className={`flex flex-col gap-space-lg ${COLUMN_OFFSET[c]}`}>
                {column.map((item) => (
                  <div
                    key={item.key}
                    tabIndex={item.image.sketch ? 0 : undefined}
                    data-wipe
                    className={`group relative overflow-clip bg-surface-alt outline-none ${item.tall ? "aspect-[381/480]" : "aspect-[381/300]"}`}
                  >
                    <SketchImage image={item.image} sizes="(min-width: 640px) 33vw, 100vw" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>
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
