import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import Section from "@/components/layout/Section";
import JsonLd from "@/components/elements/JsonLd";
import Photo from "@/components/elements/Photo";
import SiteVisitForm from "@/components/elements/SiteVisitForm";
import { Caption } from "@/components/elements/labels";
import PageHero from "@/components/sections/PageHero";
import VisitSteps from "@/components/sections/VisitSteps";
import FaqSplit from "@/components/sections/FaqSplit";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { schemaMarkup } from "@/sanity/lib/schemaMarkup";
import { ON_SITE_QUERY } from "@/sanity/lib/queries";
import type { OnSiteContent } from "@/sanity/lib/content-types";
import { getSettings, pageSeo, shown } from "@/sanity/lib/site";

export const generateMetadata = pageSeo("/on-site-consultancy", ON_SITE_QUERY);

/**
 * On-site consultancy: the title, then the photo, how a visit works and the
 * questions in a left column, with the site-visit request form beside them,
 * staying in view on wide screens. Every "book a site visit" button on the
 * site leads here. No closing invitation and no way to the consultation form:
 * this page is the CTA.
 */
export default async function OnSitePage({ params }: PageProps<"/[locale]/on-site-consultancy">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const mode = await getFetchMode();
  const [page, settings, t, form] = await Promise.all([
    getContent<OnSiteContent>(ON_SITE_QUERY, locale, mode),
    getSettings(locale, mode),
    getTranslations("OnSite"),
    getTranslations("Book"),
  ]);
  const hero = page?.hero;
  const questions = page?.faq?.visible === false ? [] : shown(page?.faq);
  const facts = [
    { label: t("duration"), value: page?.visit?.duration },
    { label: t("fee"), value: page?.visit?.fee },
  ].filter((f) => f.value);
  return (
    <PageShell>
      <JsonLd data={schemaMarkup({ href: "/on-site-consultancy", locale, title: hero?.headline, seo: page?.seo ?? null, settings, questions })} />

      {/* 01 Title, with the intro to its right */}
      <Section data={hero}>
        <PageHero long column title={hero?.headline} text={hero?.subheadline} className="pb-space-4xl" />
      </Section>

      {/* Phones and tablets read photo, form, then the visit; wide screens set the form beside both */}
      <div className="container-page grid-12 grid-rows-[auto_auto_auto] content-start gap-y-space-3xl lg:grid-rows-[auto_1fr] lg:gap-y-0">
        {/* 02 Photo */}
        <figure className="col-span-12 flex flex-col gap-[var(--caption-gap)] lg:col-span-7 lg:row-start-1">
          <div data-page-intro data-intro-media className="relative aspect-[4/3] overflow-clip">
            <Photo image={hero?.image} priority sizes="(min-width: 1024px) 58vw, 100vw" />
          </div>
          <Caption data-page-intro data-intro-item number={1} text={hero?.image?.caption} />
        </figure>

        {/* 03 The request form. Its column spans the rows beside it, so it can stay in view until they end. */}
        <aside aria-label={form("visitForm")} className="col-span-12 lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1">
          {/* Sticks below the header's stacked menu, which stands over this column. On a short screen the form scrolls inside itself rather than out of reach */}
          <div className="max-w-[524px] lg:sticky lg:top-[calc(var(--header-h)+var(--spacing-space-3xl))] lg:-mx-space-2xs lg:max-h-[calc(100svh-var(--header-h)-var(--spacing-space-3xl))] lg:overflow-y-auto lg:px-space-2xs lg:pb-space-xl">
            <SiteVisitForm email={settings?.contact?.email ?? ""} />
          </div>
        </aside>

        {/* 04 How a visit works, and the questions */}
        <div className="col-span-12 min-w-0 lg:col-span-7 lg:row-start-2">
          <Section data={page?.visit}>
            <VisitSteps
              title={page?.visit?.headline ?? ""}
              text={page?.visit?.subheadline}
              button={page?.visit?.button}
              steps={page?.visit?.steps ?? []}
              facts={facts}
            />
          </Section>
          <Section data={page?.faq}>
            <FaqSplit column title={page?.faq?.headline ?? ""} text={page?.faq?.subheadline} button={page?.faq?.button} items={questions} />
          </Section>
        </div>
      </div>
    </PageShell>
  );
}
