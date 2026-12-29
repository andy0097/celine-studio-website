import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import Section from "@/components/layout/Section";
import JsonLd from "@/components/elements/JsonLd";
import SiteVisitForm from "@/components/elements/SiteVisitForm";
import BookingSplit from "@/components/sections/BookingSplit";
import VisitSteps from "@/components/sections/VisitSteps";
import FaqSplit from "@/components/sections/FaqSplit";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { schemaMarkup } from "@/sanity/lib/schemaMarkup";
import { ON_SITE_QUERY } from "@/sanity/lib/queries";
import type { OnSiteContent } from "@/sanity/lib/content-types";
import { getSettings, pageSeo, shown } from "@/sanity/lib/site";

export const generateMetadata = pageSeo("/on-site-consultancy", ON_SITE_QUERY);

/**
 * On-site consultancy: the site-visit request form opens the page (the
 * booking page's split, photo + form), then how a visit works and the
 * questions. Every "book a site visit" button on the site leads here. No
 * closing invitation and no way to the consultation form: this page is the CTA.
 */
export default async function OnSitePage({ params }: PageProps<"/[locale]/on-site-consultancy">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const mode = await getFetchMode();
  const [page, settings, t, book] = await Promise.all([
    getContent<OnSiteContent>(ON_SITE_QUERY, locale, mode),
    getSettings(locale, mode),
    getTranslations("OnSite"),
    getTranslations("Book"),
  ]);
  const hero = page?.hero;
  const contact = settings?.contact;
  const questions = page?.faq?.visible === false ? [] : shown(page?.faq);
  const facts = [
    { label: t("duration"), value: page?.visit?.duration },
    { label: t("fee"), value: page?.visit?.fee },
  ].filter((f) => f.value);
  return (
    <PageShell>
      <JsonLd data={schemaMarkup({ href: "/on-site-consultancy", locale, title: hero?.headline, seo: page?.seo ?? null, settings, questions })} />

      {/* 01 Split: photo + the site-visit form */}
      <Section data={hero}>
        <BookingSplit
          title={hero?.headline}
          text={hero?.subheadline}
          image={hero?.image}
          side={hero?.imageSide ?? undefined}
          phone={contact?.phone}
          email={contact?.email}
          label={book("visitForm")}
        >
          <SiteVisitForm email={contact?.email ?? ""} />
        </BookingSplit>
      </Section>

      {/* 02 How a visit works */}
      <Section data={page?.visit}>
        <VisitSteps
          title={page?.visit?.headline ?? ""}
          text={page?.visit?.subheadline}
          button={page?.visit?.button}
          steps={page?.visit?.steps ?? []}
          facts={facts}
        />
      </Section>

      {/* 03 FAQ */}
      <Section data={page?.faq}>
        <FaqSplit title={page?.faq?.headline ?? ""} text={page?.faq?.subheadline} button={page?.faq?.button} items={questions} />
      </Section>
    </PageShell>
  );
}
