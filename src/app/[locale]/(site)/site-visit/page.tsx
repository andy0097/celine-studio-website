import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import Section from "@/components/layout/Section";
import JsonLd from "@/components/elements/JsonLd";
import SiteVisitForm from "@/components/elements/SiteVisitForm";
import BookingSplit from "@/components/sections/BookingSplit";
import FaqSplit from "@/components/sections/FaqSplit";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { schemaMarkup } from "@/sanity/lib/schemaMarkup";
import { VISIT_QUERY } from "@/sanity/lib/queries";
import type { VisitContent } from "@/sanity/lib/content-types";
import { getSettings, pageSeo, shown } from "@/sanity/lib/site";

export const generateMetadata = pageSeo("/site-visit", VISIT_QUERY);

/** Request a site visit: the booking page's split (photo + form) with the visit form, then the visit questions. No closing CTA: this page is the CTA. */
export default async function SiteVisitPage({ params }: PageProps<"/[locale]/site-visit">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const mode = await getFetchMode();
  const [page, settings, t] = await Promise.all([
    getContent<VisitContent>(VISIT_QUERY, locale, mode),
    getSettings(locale, mode),
    getTranslations("Book"),
  ]);
  const hero = page?.hero;
  const contact = settings?.contact;
  const questions = page?.faq?.visible === false ? [] : shown(page?.faq);
  return (
    <PageShell>
      <JsonLd data={schemaMarkup({ href: "/site-visit", locale, title: hero?.headline, seo: page?.seo ?? null, settings, questions })} />

      {/* 01 Split: photo + form */}
      <Section data={hero}>
        <BookingSplit
          title={hero?.headline}
          text={hero?.subheadline}
          image={hero?.image}
          side={hero?.imageSide ?? undefined}
          phone={contact?.phone}
          email={contact?.email}
          label={t("visitForm")}
        >
          <SiteVisitForm email={contact?.email ?? ""} />
        </BookingSplit>
      </Section>

      {/* 02 FAQ */}
      <Section data={page?.faq}>
        <FaqSplit title={page?.faq?.headline ?? ""} text={page?.faq?.subheadline} button={page?.faq?.button} items={questions} />
      </Section>
    </PageShell>
  );
}
