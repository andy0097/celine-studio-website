import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import Section from "@/components/layout/Section";
import JsonLd from "@/components/elements/JsonLd";
import PageHero from "@/components/sections/PageHero";
import ProcessSteps from "@/components/sections/ProcessSteps";
import ServicesBand from "@/components/sections/ServicesBand";
import FaqSplit from "@/components/sections/FaqSplit";
import CtaConversation from "@/components/sections/CtaConversation";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { schemaMarkup } from "@/sanity/lib/schemaMarkup";
import { toImage } from "@/sanity/lib/image";
import { PROCESS_QUERY } from "@/sanity/lib/queries";
import type { ProcessContent } from "@/sanity/lib/content-types";
import { ctaProps, getSettings, pageSeo, shown } from "@/sanity/lib/site";

export const generateMetadata = pageSeo("/process", PROCESS_QUERY);

/** Empty cells of the three-column services grid, filled in this order by the section's photos. Cell 5 passes under the fixed menu, so its photo has to be bright. */
const PHOTO_CELLS = [1, 5, 6];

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
  const questions = page?.faq?.visible === false ? [] : shown(page?.faq);
  const photos = Object.fromEntries(
    (page?.services?.photos ?? []).slice(0, PHOTO_CELLS.length).flatMap((photo, i) => {
      const image = toImage(photo);
      // Decorative between the services, so no alt text
      return image ? [[PHOTO_CELLS[i], { ...image, alt: "" }]] : [];
    }),
  );
  return (
    <PageShell>
      <JsonLd data={schemaMarkup({ href: "/process", locale, title: hero?.headline, seo: page?.seo ?? null, settings, questions })} />

      {/* 01 Title, with the short text and the button to its right */}
      <Section data={hero}>
        <PageHero title={hero?.headline} text={hero?.subheadline} button={hero?.button} className="pb-space-5xl" />
      </Section>

      {/* 02 Steps */}
      <Section data={page?.steps}>
        <ProcessSteps steps={page?.steps?.items ?? []} />
      </Section>

      {/* 03 All our services */}
      <Section data={page?.services}>
        <ServicesBand
          title={page?.services?.headline ?? ""}
          text={page?.services?.subheadline}
          button={page?.services?.button}
          items={(page?.services?.items ?? []).map((title) => ({ title, text: null }))}
          photos={photos}
        />
      </Section>

      {/* 04 FAQ */}
      <Section data={page?.faq}>
        <FaqSplit title={page?.faq?.headline ?? ""} text={page?.faq?.subheadline} button={page?.faq?.button} items={questions} />
      </Section>

      {/* 05 CTA (as on Residential) */}
      <Section data={page?.cta}>
        <CtaConversation {...ctaProps(page?.cta, settings)} />
      </Section>
    </PageShell>
  );
}
