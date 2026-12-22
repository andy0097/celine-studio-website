import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import SectionBorder from "@/components/layout/SectionBorder";
import PageHero from "@/components/sections/PageHero";
import NumberedList from "@/components/sections/NumberedList";
import SplitHeading from "@/components/sections/SplitHeading";
import ServicesGrid from "@/components/sections/ServicesGrid";
import FaqSplit from "@/components/sections/FaqSplit";
import CtaConversation from "@/components/sections/CtaConversation";
import { Caption } from "@/components/ui/labels";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { PROCESS_QUERY } from "@/sanity/lib/queries";
import type { ProcessContent } from "@/sanity/lib/content-types";
import { ctaProps, getSettings, seoMetadata } from "@/sanity/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/process">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const [page, settings] = await Promise.all([getContent<ProcessContent>(PROCESS_QUERY, locale), getSettings(locale)]);
  return seoMetadata("/process", locale, page?.seo ?? null, { title: page?.hero?.title, description: page?.hero?.intro, defaults: settings?.seo });
}

/**
 * One image per stage, in order. Placeholders from existing projects until
 * each stage has its own image in Sanity; decorative, so no alt text.
 */
const STEP_IMAGES = [
  "/images/custom-elements/staircase.png",
  "/images/hero/living-room_sketch.png",
  "/images/hero/living-room.png",
  "/images/projects/kitchen.png",
];

/**
 * Photos among the services, by position in the 3-column grid: one from each
 * project, none used elsewhere on this page. Cell 5 passes under the fixed
 * menu, so its photo has to be bright. Decorative, so no alt text.
 */
const SERVICE_PHOTOS = {
  1: { src: "/images/projects/horeca/pizza-lab-seating.jpg", alt: "" },
  5: { src: "/images/projects/horeca/street-coffee-bench.jpg", alt: "" },
  6: { src: "/images/projects/residential/living-dining.jpg", alt: "" },
};

/** Paper "Process — A Editorial". */
export default async function ProcessPage({ params }: PageProps<"/[locale]/process">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const mode = await getFetchMode();
  const [page, settings, t] = await Promise.all([
    getContent<ProcessContent>(PROCESS_QUERY, locale, mode),
    getSettings(locale, mode),
    getTranslations("Process"),
  ]);
  const hero = page?.hero;
  return (
    <PageShell>
      {/* 01 Title, with the note and the booking link to its right */}
      <PageHero title={hero?.title} text={hero?.note} ctaLabel={hero?.ctaLabel} className="pb-space-5xl" />

      {/* 02 Steps */}
      <section aria-label={t("stages")} className="container-page pb-space-5xl">
        <ol className="border-b border-dashed border-ink/20">
          {(page?.steps ?? []).map((step, i) => (
            <li key={step._key} className="relative grid-12 items-start gap-y-space-lg py-space-2xl">
              <span
                aria-hidden
                data-line-x
                className={`absolute inset-x-0 top-0 h-[var(--stroke-hairline)] origin-left border-t border-dashed ${i === 0 ? "border-ink/50" : "border-ink/20"}`}
              />
              <span data-lines aria-hidden className="type-display col-span-12 leading-[0.79] sm:col-span-3">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div data-stagger className="col-span-12 flex flex-col gap-space-md sm:col-span-9 lg:col-span-5">
                <h2 className="type-lead">
                  <span className="sr-only">{t("stage", { number: i + 1 })}</span>
                  {step.title}
                </h2>
                {STEP_IMAGES[i] && (
                  <figure className="flex flex-col gap-[var(--caption-gap)]">
                    <div data-wipe className="relative aspect-[3/2] w-full overflow-clip">
                      <Image src={STEP_IMAGES[i]} alt="" fill sizes="(min-width: 1024px) 40vw, (min-width: 640px) 75vw, 100vw" className="object-cover" />
                    </div>
                    <Caption number={i + 1} />
                  </figure>
                )}
                <p className="type-link-list text-ink-muted">{step.text}</p>
              </div>
              <div className="col-span-12 flex flex-col gap-space-sm sm:col-span-9 sm:col-start-4 lg:col-span-4 lg:col-start-9 lg:pl-space-2xl">
                <h3 data-fade className="type-link-list">{t("youReceive")}</h3>
                <NumberedList items={step.receive ?? []} rowPadding="py-space-sm" />
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 03 All our services */}
      <section aria-labelledby="services-title" className="relative pt-[calc(var(--section-border-offset)+var(--spacing-space-4xl))] pb-space-5xl">
        <SectionBorder />
        <div className="container-page">
          <SplitHeading
            id="services-title"
            title={page?.services?.title ?? ""}
            titleWidth="max-w-none"
          />
          <ServicesGrid items={(settings?.services ?? []).map((s) => ({ title: s.title, text: null }))} photos={SERVICE_PHOTOS} />
        </div>
      </section>

      {/* 04 FAQ */}
      <FaqSplit title={page?.faq?.title ?? ""} items={(page?.faq?.items ?? []).filter(Boolean)} />

      {/* 05 CTA (as on Residential) */}
      <CtaConversation {...ctaProps(settings)} />
    </PageShell>
  );
}
