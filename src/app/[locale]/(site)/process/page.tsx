import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import PageHero from "@/components/sections/PageHero";
import ProcessSteps from "@/components/sections/ProcessSteps";
import ServicesBand from "@/components/sections/ServicesBand";
import FaqSplit from "@/components/sections/FaqSplit";
import CtaConversation from "@/components/sections/CtaConversation";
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
  const [page, settings] = await Promise.all([
    getContent<ProcessContent>(PROCESS_QUERY, locale, mode),
    getSettings(locale, mode),
  ]);
  const hero = page?.hero;
  return (
    <PageShell>
      {/* 01 Title, with the note and the booking link to its right */}
      <PageHero title={hero?.title} text={hero?.note} ctaLabel={hero?.ctaLabel} className="pb-space-5xl" />

      {/* 02 Steps */}
      <ProcessSteps steps={(page?.steps ?? []).map((step, i) => ({ ...step, image: STEP_IMAGES[i] }))} />

      {/* 03 All our services */}
      <ServicesBand
        title={page?.services?.title ?? ""}
        items={(settings?.services ?? []).map((s) => ({ title: s.title, text: null }))}
        photos={SERVICE_PHOTOS}
      />

      {/* 04 FAQ */}
      <FaqSplit title={page?.faq?.title ?? ""} items={(page?.faq?.items ?? []).filter(Boolean)} />

      {/* 05 CTA (as on Residential) */}
      <CtaConversation {...ctaProps(settings)} />
    </PageShell>
  );
}
