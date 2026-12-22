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
import SketchImage from "@/components/ui/SketchImage";
import { Caption } from "@/components/ui/labels";
import { TextLink } from "@/components/ui/links";
import { ROUTES } from "@/i18n/links";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { STUDIO_QUERY } from "@/sanity/lib/queries";
import type { StudioContent } from "@/sanity/lib/content-types";
import { NO_IMAGE, toImage } from "@/sanity/lib/image";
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
    // FIG. 01 is the photo at the top
    (work?.images ?? []).map((w, i) => ({ key: w._key, tall: !!w.tall, image: toImage(w.image) ?? NO_IMAGE, fig: i + 2, caption: w.image?.caption })),
  );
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
        <section aria-labelledby="work-title" className="container-page">
          <h2 id="work-title" className="sr-only">{work?.title}</h2>
          <div className="grid grid-cols-1 items-start gap-space-lg sm:grid-cols-3">
            {workColumns.map((column, c) => (
              <div key={c} className={`flex flex-col gap-space-lg ${COLUMN_OFFSET[c]}`}>
                {column.map((item) => (
                  <figure key={item.key} tabIndex={item.image.sketch ? 0 : undefined} className="group outline-none">
                    <div data-wipe className={`relative overflow-clip bg-surface-alt ${item.tall ? "aspect-[381/480]" : "aspect-[381/300]"}`}>
                      <SketchImage image={item.image} sizes="(min-width: 640px) 33vw, 100vw" />
                    </div>
                    {/* Cream backing so it reads cleanly over the statement */}
                    <Caption number={item.fig} text={item.caption} className="bg-surface pt-[var(--caption-gap)]" />
                  </figure>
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
